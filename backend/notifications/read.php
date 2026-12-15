<?php
declare(strict_types=1);

require __DIR__ . '/../auth/guard.php';
require __DIR__ . '/../auth/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['success' => false, 'message' => 'Use POST to update notifications.']);
}

start_webcam_session();
$sessionUser = public_session_user();
if (!$sessionUser) {
    respond(401, ['success' => false, 'message' => 'Please log in to update notifications.']);
}
$input = read_request_data();
$markAll = ($input['markAll'] ?? false) === true;
$notificationId = $input['notificationId'] ?? null;
if (!$markAll && (!is_int($notificationId) || $notificationId < 1)) {
    respond(422, ['success' => false, 'message' => 'Choose a valid notification.']);
}

try {
    require __DIR__ . '/../config/conn.php';
    if ($sessionUser['role'] === 'admin') {
        $filter = "recipient_role = 'admin'";
        $values = [];
    } else {
        $filter = "recipient_role = 'user' AND user_id = :user_id";
        $values = [':user_id' => $sessionUser['id']];
    }
    if ($markAll) {
        $statement = $pdo->prepare("UPDATE notifications SET is_read = 1 WHERE $filter AND is_read = 0");
    } else {
        $statement = $pdo->prepare("UPDATE notifications SET is_read = 1 WHERE $filter AND id = :notification_id");
        $values[':notification_id'] = $notificationId;
    }
    $statement->execute($values);
    respond(200, ['success' => true, 'message' => 'Notifications updated.']);
} catch (Throwable $exception) {
    error_log('Notification update error: ' . $exception->getMessage());
    respond(500, ['success' => false, 'message' => 'Could not update notifications.']);
}
