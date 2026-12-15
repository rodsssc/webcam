<?php
declare(strict_types=1);

require __DIR__ . '/guard.php';
require __DIR__ . '/session.php';

start_webcam_session();
$sessionUser = public_session_user();
if (!$sessionUser) {
    respond(401, ['success' => false, 'message' => 'Please log in to continue.']);
}

try {
    require __DIR__ . '/../config/conn.php';
    $stmt = $pdo->prepare('SELECT id, name, email, role FROM users WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $sessionUser['id']]);
    $adminUser = $stmt->fetch();

    if (!$adminUser || $adminUser['role'] !== 'admin') {
        respond(403, ['success' => false, 'message' => 'Admin access is required.']);
    }
} catch (Throwable $exception) {
    error_log('Admin authorization error: ' . $exception->getMessage());
    respond(500, ['success' => false, 'message' => 'Could not verify admin access.']);
}
