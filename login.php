<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

/* ============================================================
   login.php — Authenticate an existing user
   ============================================================ */

require __DIR__ . '/db.php';

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Already logged in? Go to chatbot
if (isset($_SESSION['user_id'])) {
    header('Location: index.php');
    exit;
}

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: login.html');
    exit;
}

/* ---- Read inputs ---- */
$identity = trim($_POST['identity'] ?? '');
$password = $_POST['password'] ?? '';

if ($identity === '' || $password === '') {
    header('Location: login.html?error=' . urlencode('Please fill in all fields.'));
    exit;
}

/* ---- Look up user by username OR email ---- */
$stmt = $pdo->prepare("
    SELECT id, username, password
    FROM users
    WHERE username = :username
       OR email = :email
    LIMIT 1
");

$stmt->execute([
    ':username' => $identity,
    ':email'    => $identity
]);

$user = $stmt->fetch();

/* ---- Verify password ---- */
if (!$user || !password_verify($password, $user['password'])) {
    header('Location: login.html?error=' . urlencode('Invalid username/email or password.'));
    exit;
}

/* ---- Start session ---- */
session_regenerate_id(true);
$_SESSION['user_id'] = $user['id'];
$_SESSION['username'] = $user['username'];

/* ---- Redirect to chatbot ---- */
header('Location: index.php');
exit;