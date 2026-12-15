<?php
declare(strict_types=1);

require __DIR__ . '/../auth/guard.php';
require __DIR__ . '/../auth/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    respond(405, ['success' => false, 'message' => 'Use GET to load notifications.']);
}

start_webcam_session();
$sessionUser = public_session_user();
if (!$sessionUser) {
    respond(401, ['success' => false, 'message' => 'Please log in to view notifications.']);
}

try {
    require __DIR__ . '/../config/conn.php';
    if ($sessionUser['role'] === 'admin') {
        $statement = $pdo->query(
            'SELECT id, title, message, is_read, created_at FROM notifications
             WHERE recipient_role = \'admin\' ORDER BY created_at DESC, id DESC LIMIT 30'
        );
        $unread = (int)$pdo->query("SELECT COUNT(*) FROM notifications WHERE recipient_role = 'admin' AND is_read = 0")->fetchColumn();
    } else {
        $statement = $pdo->prepare(
            'SELECT id, title, message, is_read, created_at FROM notifications
             WHERE recipient_role = \'user\' AND user_id = :user_id
             ORDER BY created_at DESC, id DESC LIMIT 30'
        );
        $statement->execute([':user_id' => $sessionUser['id']]);
        $count = $pdo->prepare("SELECT COUNT(*) FROM notifications WHERE recipient_role = 'user' AND user_id = :user_id AND is_read = 0");
        $count->execute([':user_id' => $sessionUser['id']]);
        $unread = (int)$count->fetchColumn();
    }
    $notifications = array_map(static fn(array $row): array => [
        'id' => (int)$row['id'],
        'title' => (string)$row['title'],
        'message' => (string)$row['message'],
        'isRead' => (bool)$row['is_read'],
        'createdAt' => (string)$row['created_at'],
    ], $statement->fetchAll());
    respond(200, ['success' => true, 'unreadCount' => $unread, 'notifications' => $notifications]);
} catch (Throwable $exception) {
    error_log('Notification list error: ' . $exception->getMessage());
    respond(500, ['success' => false, 'message' => 'Could not load notifications.']);
}
