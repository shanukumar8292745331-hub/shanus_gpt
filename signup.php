<?php
/* ============================================================
   signup.php — Handle new user registration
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
    header('Location: signup.html');
    exit;
}

/* ---- Read & validate inputs ---- */
$username = trim($_POST['username'] ?? '');
$email    = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if ($username === '' || $email === '' || $password === '') {
    header('Location: signup.html?error=' . urlencode('All fields are required.'));
    exit;
}

if (strlen($username) < 3 || strlen($username) > 50) {
    header('Location: signup.html?error=' . urlencode('Username must be 3–50 characters.'));
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    header('Location: signup.html?error=' . urlencode('Please enter a valid email address.'));
    exit;
}

if (strlen($password) < 6) {
    header('Location: signup.html?error=' . urlencode('Password must be at least 6 characters.'));
    exit;
}

/* ---- Check for duplicates ---- */
$stmt = $pdo->prepare('SELECT id FROM users WHERE username = :u OR email = :e LIMIT 1');
$stmt->execute([':u' => $username, ':e' => $email]);

if ($stmt->fetch()) {
    header('Location: signup.html?error=' . urlencode('Username or email already exists.'));
    exit;
}

/* ---- Create the user ---- */
$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare('INSERT INTO users (username, email, password) VALUES (:u, :e, :p)');
$stmt->execute([':u' => $username, ':e' => $email, ':p' => $hash]);

/* ---- Start session & redirect ---- */
$_SESSION['user_id']   = $pdo->lastInsertId();
$_SESSION['username']  = $username;

header('Location: index.php');
exit;
