<?php
declare(strict_types=1);

function create_store_notification(
    PDO $pdo,
    string $role,
    ?int $userId,
    string $title,
    string $message,
    ?int $orderId = null
): void {
    $statement = $pdo->prepare(
        'INSERT INTO notifications (user_id, recipient_role, title, message, related_order_id)
         VALUES (:user_id, :role, :title, :message, :order_id)'
    );
    $statement->bindValue(':user_id', $userId, $userId === null ? PDO::PARAM_NULL : PDO::PARAM_INT);
    $statement->bindValue(':role', $role);
    $statement->bindValue(':title', $title);
    $statement->bindValue(':message', $message);
    $statement->bindValue(':order_id', $orderId, $orderId === null ? PDO::PARAM_NULL : PDO::PARAM_INT);
    $statement->execute();
}
