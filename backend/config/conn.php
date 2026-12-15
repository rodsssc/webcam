<?php
declare(strict_types=1);

$host = getenv('WEBCAM_DB_HOST') ?: '127.0.0.1';
$port = getenv('WEBCAM_DB_PORT') ?: '3306';
$db   = getenv('WEBCAM_DB_NAME') ?: 'webcam';
$user = getenv('WEBCAM_DB_USER') ?: 'root';
$pass = getenv('WEBCAM_DB_PASS');
if ($pass === false) {
    $pass = '#Oliveculob123';
}

try {
    $pdo = new PDO(
        "mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $e) {
    error_log($e->getMessage());
    throw new RuntimeException('Could not connect to the Webcam Store database.', 0, $e);
}
