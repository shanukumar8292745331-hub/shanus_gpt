<?php
/* ============================================================
   db.php — PDO database connection for SHANU'S GPT
   ============================================================ */

$DB_HOST = 'sql302.ezyro.com';
$DB_NAME = 'ezyro_42305132_shanus_gpt';
$DB_USER = 'ezyro_42305132';
$DB_PASS = 'f5eb436774e8401';   // ← Yahan apna FreeProHost/vPanel password likho

try {
    $pdo = new PDO(
        "mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4",
        $DB_USER,
        $DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    exit("Database connection failed: " . $e->getMessage());
}