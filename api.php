<?php
/* ============================================================
   api.php — Secure Gemini proxy for SHANU'S GPT
   ------------------------------------------------------------
   The browser talks ONLY to this endpoint. This script injects
   the secret API key (from config.php) server-side and streams
   Gemini's Server-Sent Events response straight back to the
   client, so the key is never exposed to the browser.
   ============================================================ */

require __DIR__ . '/config.php';
require __DIR__ . '/auth_guard.php';

/* ---- Small JSON error helper ---- */
function send_error($status, $message)
{
    if (!headers_sent()) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode(['error' => ['status' => $status, 'message' => $message]]);
    exit;
}

/* ---- Only accept POST ---- */
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    send_error(405, 'Method not allowed. Use POST.');
}

/* ---- Security headers ---- */
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');

/* ---- Ensure the key is configured ---- */
if (!defined('GEMINI_API_KEY') || GEMINI_API_KEY === '' || GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
    send_error(500, 'The server is missing a Gemini API key. Set GEMINI_API_KEY in config.php.');
}

/* ---- Read and validate the request body ---- */
$contentLength = isset($_SERVER['CONTENT_LENGTH']) ? (int) $_SERVER['CONTENT_LENGTH'] : 0;
if ($contentLength > 20 * 1024 * 1024) {
    send_error(413, 'Request too large. Maximum payload size is 20MB.');
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data) || empty($data['contents']) || !is_array($data['contents'])) {
    send_error(400, 'Invalid request. Expected a JSON body with a non-empty "contents" array.');
}

/* ---- Build the payload for Gemini ---- */
$payload = json_encode([
    'contents' => $data['contents'],
    'generationConfig' => [
        'temperature'     => GEMINI_TEMPERATURE,
        'topP'            => GEMINI_TOP_P,
        'maxOutputTokens' => GEMINI_MAX_OUTPUT_TOKENS,
    ],
]);
$url = 'https://generativelanguage.googleapis.com/v1beta/models/'
    . rawurlencode(GEMINI_MODEL)
    . ':streamGenerateContent?alt=sse&key=' . rawurlencode(GEMINI_API_KEY);



/* ---- Disable PHP output buffering so we can stream ---- */
while (ob_get_level() > 0) {
    ob_end_flush();
}
ob_implicit_flush(true);

/* ---- Stream via cURL ---- */
$httpStatus   = 0;
$headersSent  = false;
$errorBuffer  = '';

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => $payload,
    CURLOPT_HTTPHEADER     => ['Content-Type: application/json', 'Accept: text/event-stream'],
    CURLOPT_RETURNTRANSFER => false,
    CURLOPT_TIMEOUT        => 300,
    CURLOPT_HEADERFUNCTION => function ($ch, $header) use (&$httpStatus) {
        if (preg_match('#^HTTP/\S+\s+(\d+)#', $header, $m)) {
            $httpStatus = (int) $m[1];
        }
        return strlen($header);
    },
    CURLOPT_WRITEFUNCTION  => function ($ch, $chunk) use (&$httpStatus, &$headersSent, &$errorBuffer) {
        // If Gemini returned an error status, buffer the body instead of streaming.
        if ($httpStatus !== 0 && $httpStatus !== 200) {
            $errorBuffer .= $chunk;
            return strlen($chunk);
        }
        // First successful chunk: send streaming headers once.
        if (!$headersSent) {
            header('Content-Type: text/event-stream; charset=utf-8');
            header('Cache-Control: no-cache');
            header('X-Accel-Buffering: no'); // disable proxy buffering (nginx)
            $headersSent = true;
        }
        echo $chunk;
        @flush();
        return strlen($chunk);
    },
]);

$ok       = curl_exec($ch);
$curlErr  = curl_error($ch);
curl_close($ch);

/* ---- Handle upstream / transport errors ---- */
if ($httpStatus !== 0 && $httpStatus !== 200) {
    $detail = '';
    $j = json_decode($errorBuffer, true);
    if (isset($j['error']['message'])) {
        $detail = $j['error']['message'];
    }
    send_error($httpStatus, $detail !== '' ? $detail : 'Gemini request failed.');
}

if ($ok === false && !$headersSent) {
    send_error(502, $curlErr !== '' ? $curlErr : 'Could not reach the Gemini API.');
}
