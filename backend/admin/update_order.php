<?php
declare(strict_types=1);

require __DIR__ . '/../auth/require_admin.php';
require __DIR__ . '/../notifications/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['success' => false, 'message' => 'Use POST to update an order.']);
}

$input = read_request_data();
$orderId = $input['orderId'] ?? null;
$newStatus = $input['status'] ?? null;
$allowedStatuses = ['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
if (!is_int($orderId) || $orderId < 1 || !is_string($newStatus) || !in_array($newStatus, $allowedStatuses, true)) {
    respond(422, ['success' => false, 'message' => 'Choose a valid order and status.']);
}

try {
    $pdo->beginTransaction();
    $findOrder = $pdo->prepare('SELECT status, user_id, order_number FROM orders WHERE id = :id FOR UPDATE');
    $findOrder->execute([':id' => $orderId]);
    $order = $findOrder->fetch();
    if (!$order) {
        $pdo->rollBack();
        respond(404, ['success' => false, 'message' => 'Order not found.']);
    }

    $transitions = [
        'pending' => ['confirmed', 'cancelled'],
        'confirmed' => ['packed', 'cancelled'],
        'packed' => ['shipped', 'cancelled'],
        'shipped' => ['delivered'],
        'delivered' => [],
        'cancelled' => [],
    ];
    if (!in_array($newStatus, $transitions[$order['status']] ?? [], true)) {
        $pdo->rollBack();
        respond(409, ['success' => false, 'message' => 'That order status change is not allowed.']);
    }

    if ($newStatus === 'cancelled') {
        $restoreStock = $pdo->prepare(
            'UPDATE products p JOIN order_items i ON i.product_id = p.id
             SET p.stock = p.stock + i.quantity WHERE i.order_id = :order_id'
        );
        $restoreStock->execute([':order_id' => $orderId]);
    }

    if ($newStatus === 'delivered') {
        $update = $pdo->prepare("UPDATE orders SET status = :status, payment_status = 'paid' WHERE id = :id");
    } else {
        $update = $pdo->prepare('UPDATE orders SET status = :status WHERE id = :id');
    }
    $update->execute([':status' => $newStatus, ':id' => $orderId]);
    if ($order['user_id'] !== null) {
        create_store_notification(
            $pdo,
            'user',
            (int)$order['user_id'],
            'Order status updated',
            'Your order ' . $order['order_number'] . ' is now ' . $newStatus . '.',
            $orderId
        );
    }
    $pdo->commit();
    respond(200, ['success' => true, 'message' => 'Order status updated.']);
} catch (Throwable $exception) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    error_log('Order status update error: ' . $exception->getMessage());
    respond(500, ['success' => false, 'message' => 'Could not update order status.']);
}
