<?php
declare(strict_types=1);

require __DIR__ . '/guard.php';
require __DIR__ . '/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['success' => false, 'message' => 'Use POST to log in.']);
}

$input = read_request_data();
$email = $input['email'] ?? null;
$password = $input['password'] ?? null;
if (!is_string($email) || !is_string($password) || trim($email) === '' || $password === '') {
    respond(422, ['success' => false, 'message' => 'Enter your email and password.']);
}

$email = strtolower(trim($email));
if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(422, ['success' => false, 'message' => 'Enter a valid email address.']);
}

try {
    require __DIR__ . '/../config/conn.php';
    $stmt = $pdo->prepare('SELECT id, name, email, password, role FROM users WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        respond(401, ['success' => false, 'message' => 'Email or password is incorrect.']);
    }

    start_webcam_session();
    session_regenerate_id(true);
    $_SESSION['user'] = [
        'id' => (int)$user['id'],
        'name' => (string)$user['name'],
        'email' => (string)$user['email'],
        'role' => (string)$user['role'],
    ];

    respond(200, ['success' => true, 'message' => 'You are now signed in.', 'user' => public_session_user()]);
} catch (Throwable $exception) {
    error_log('Login error: ' . $exception->getMessage());
    respond(500, ['success' => false, 'message' => 'Login is temporarily unavailable.']);
}
