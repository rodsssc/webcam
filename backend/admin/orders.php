<?php
declare(strict_types=1);

require __DIR__ . '/../auth/require_admin.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    respond(405, ['success' => false, 'message' => 'Use GET to view orders.']);
}

try {
    $orders = $pdo->query(
        'SELECT o.id, o.order_number, o.customer_name, o.email, o.phone, o.address, o.city, o.region, o.postal_code, o.landmark, o.notes, o.payment_method, o.payment_status, o.status, o.total, o.created_at,
                (SELECT GROUP_CONCAT(CONCAT(product_name, \' × \', quantity) ORDER BY id SEPARATOR \', \') FROM order_items WHERE order_id = o.id) AS items_summary
         FROM orders o ORDER BY o.created_at DESC, o.id DESC LIMIT 20'
    )->fetchAll();
    $orders = array_map(static function (array $order): array {
        return [
            'id' => (int)$order['id'],
            'number' => (string)$order['order_number'],
            'customer' => (string)$order['customer_name'],
            'email' => (string)$order['email'],
            'phone' => (string)$order['phone'],
            'deliveryAddress' => implode(', ', array_filter([
                (string)$order['address'],
                (string)$order['city'],
                (string)$order['region'],
                (string)$order['postal_code'],
            ])),
            'landmark' => (string)$order['landmark'],
            'notes' => (string)$order['notes'],
            'itemsSummary' => (string)($order['items_summary'] ?? ''),
            'paymentMethod' => (string)$order['payment_method'],
            'paymentStatus' => (string)$order['payment_status'],
            'status' => (string)$order['status'],
            'total' => (float)$order['total'],
            'createdAt' => (string)$order['created_at'],
        ];
    }, $orders);
    respond(200, ['success' => true, 'orders' => $orders]);
} catch (Throwable $exception) {
    error_log('Admin orders error: ' . $exception->getMessage());
    respond(500, ['success' => false, 'message' => 'Could not load orders.']);
}
