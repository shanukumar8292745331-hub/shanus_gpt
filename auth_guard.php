<?php
/* ============================================================
   auth_guard.php — Session authentication gate
   ------------------------------------------------------------
   Include this at the top of any page or endpoint that
   requires a logged-in user.
   ============================================================ */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

if (!isset($_SESSION['user_id'])) {
    // If this is an AJAX / API request, return 401 JSON
    $isApi = (
        (isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false) ||
        (isset($_SERVER['CONTENT_TYPE']) && strpos($_SERVER['CONTENT_TYPE'], 'application/json') !== false) ||
        (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest')
    );

    if ($isApi) {
        http_response_code(401);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['error' => ['status' => 401, 'message' => 'Not authenticated. Please log in.']]);
        exit;
    }

    // Otherwise redirect to login page
    header('Location: login.html');
    exit;
}
