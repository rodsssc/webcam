<?php
declare(strict_types=1);

require __DIR__ . '/guard.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['success' => false, 'message' => 'Use POST to register.']);
}

$input = read_request_data();
$nameInput = $input['name'] ?? null;
$emailInput = $input['email'] ?? null;
$passwordInput = $input['password'] ?? null;
if (!is_string($nameInput) || !is_string($emailInput) || !is_string($passwordInput)) {
    respond(422, ['success' => false, 'message' => 'Name, email, and password are required.']);
}

$name = trim($nameInput);
$email = strtolower(trim($emailInput));
$password = $passwordInput;

$nameLength = function_exists('mb_strlen') ? mb_strlen($name, 'UTF-8') : strlen($name);
$passwordLength = function_exists('mb_strlen') ? mb_strlen($password, 'UTF-8') : strlen($password);

if ($nameLength < 2 || $nameLength > 100 || preg_match('/[\x00-\x1F\x7F]/', $name)) {
    respond(422, ['success' => false, 'message' => 'Enter a name between 2 and 100 characters.']);
}

if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(422, ['success' => false, 'message' => 'Enter a valid email address.']);
}

// Limit password bytes as well as characters so password_hash() behaves consistently.
if ($passwordLength < 8 || $passwordLength > 72 || strlen($password) > 72) {
    respond(422, ['success' => false, 'message' => 'Password must be 8–72 characters.']);
}

try {
    require __DIR__ . '/../config/conn.php';
    $stmt = $pdo->prepare(
        "INSERT INTO users (name, email, password, role) VALUES (:name, :email, :password, 'user')"
    );
    $stmt->execute([
        ':name' => $name,
        ':email' => $email,
        ':password' => password_hash($password, PASSWORD_DEFAULT),
    ]);

    respond(201, [
        'success' => true,
        'message' => 'Your account has been created.',
        'user' => [
            'id' => (int)$pdo->lastInsertId(),
            'name' => $name,
            'email' => $email,
            'role' => 'user',
        ],
    ]);
} catch (PDOException $exception) {
    if ($exception->getCode() === '23000') {
        respond(409, ['success' => false, 'message' => 'That email is already registered.']);
    }

    error_log('Registration database error: ' . $exception->getMessage());
    respond(500, ['success' => false, 'message' => 'Registration is temporarily unavailable.']);
} catch (Throwable $exception) {
    error_log('Registration error: ' . $exception->getMessage());
    respond(500, ['success' => false, 'message' => 'Registration is temporarily unavailable.']);
}
