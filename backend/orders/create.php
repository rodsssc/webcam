<?php
declare(strict_types=1);

require __DIR__ . '/../auth/guard.php';
require __DIR__ . '/../auth/session.php';
require __DIR__ . '/../notifications/helpers.php';

function order_error(PDO $pdo, int $status, string $message): void
{
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    respond($status, ['success' => false, 'message' => $message]);
}

function order_text(array $data, string $key, int $max, bool $required = true): ?string
{
    $value = $data[$key] ?? '';
    if (!is_string($value)) {
        return null;
    }
    $value = trim($value);
    $length = function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
    if (($required && $value === '') || $length > $max || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $value)) {
        return null;
    }
    return $value;
}

function money_from_cents(int $cents): string
{
    return number_format($cents / 100, 2, '.', '');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['success' => false, 'message' => 'Use POST to place an order.']);
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$expectedOrigin = ((!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https://' : 'http://') . ($_SERVER['HTTP_HOST'] ?? '');
if ($origin !== '' && !hash_equals($expectedOrigin, $origin)) {
    respond(403, ['success' => false, 'message' => 'Request origin was not accepted.']);
}

$input = read_request_data();
$customer = $input['customer'] ?? null;
$items = $input['items'] ?? null;
if (!is_array($customer) || !is_array($items) || count($items) < 1 || count($items) > 50) {
    respond(422, ['success' => false, 'message' => 'Add at least one product and complete delivery details.']);
}
if (($input['paymentMethod'] ?? '') !== 'cod') {
    respond(422, ['success' => false, 'message' => 'Cash on delivery is the only available payment method.']);
}

$firstName = order_text($customer, 'firstName', 60);
$lastName = order_text($customer, 'lastName', 60);
$email = order_text($customer, 'email', 254);
$phone = order_text($customer, 'phone', 24);
$address = order_text($customer, 'address', 240);
$city = order_text($customer, 'city', 100);
$region = order_text($customer, 'region', 100);
$postal = order_text($customer, 'postal', 12);
$landmark = order_text($customer, 'landmark', 160, false);
$notes = order_text($customer, 'notes', 500, false);

if (!$firstName || !$lastName || !$email || !filter_var($email, FILTER_VALIDATE_EMAIL) || !$phone ||
    !preg_match('/^[0-9+() -]{7,24}$/', $phone) || !$address || !$city || !$region ||
    !$postal || !preg_match('/^[0-9]{4,12}$/', $postal) || $landmark === null || $notes === null) {
    respond(422, ['success' => false, 'message' => 'Check the delivery details and try again.']);
}

$quantities = [];
foreach ($items as $item) {
    if (!is_array($item) || !isset($item['id'], $item['qty']) || !is_int($item['id']) || !is_int($item['qty']) || $item['id'] < 1 || $item['qty'] < 1 || $item['qty'] > 20) {
        respond(422, ['success' => false, 'message' => 'The cart contains an invalid product quantity.']);
    }
    $quantities[$item['id']] = ($quantities[$item['id']] ?? 0) + $item['qty'];
    if ($quantities[$item['id']] > 20) {
        respond(422, ['success' => false, 'message' => 'A maximum of 20 units per product can be ordered.']);
    }
}

try {
    require __DIR__ . '/../config/conn.php';
    start_webcam_session();
    $userId = isset($_SESSION['user']['id']) ? (int)$_SESSION['user']['id'] : null;
    $pdo->beginTransaction();

    $productQuery = $pdo->prepare('SELECT id, name, price, stock FROM products WHERE id = :id AND active = 1 FOR UPDATE');
    $orderLines = [];
    $subtotalCents = 0;
    foreach ($quantities as $productId => $quantity) {
        $productQuery->execute([':id' => $productId]);
        $product = $productQuery->fetch();
        if (!$product) {
            order_error($pdo, 422, 'A product in your cart is no longer available.');
        }
        if ((int)$product['stock'] < $quantity) {
            order_error($pdo, 409, $product['name'] . ' does not have enough stock for that quantity.');
        }
        $unitCents = (int)round((float)$product['price'] * 100);
        $subtotalCents += $unitCents * $quantity;
        $orderLines[] = [
            'id' => (int)$product['id'],
            'name' => (string)$product['name'],
            'price' => money_from_cents($unitCents),
            'qty' => $quantity,
        ];
    }

    $shippingCents = $subtotalCents === 0 || $subtotalCents >= 99900 ? 0 : 7900;
    $orderNumber = 'WC-' . date('ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
    $insertOrder = $pdo->prepare(
        'INSERT INTO orders (order_number, user_id, customer_name, email, phone, address, city, region, postal_code, landmark, notes, payment_method, subtotal, shipping, total)
         VALUES (:number, :user_id, :customer, :email, :phone, :address, :city, :region, :postal, :landmark, :notes, \'cod\', :subtotal, :shipping, :total)'
    );
    $insertOrder->bindValue(':number', $orderNumber);
    $insertOrder->bindValue(':user_id', $userId, $userId === null ? PDO::PARAM_NULL : PDO::PARAM_INT);
    $insertOrder->bindValue(':customer', $firstName . ' ' . $lastName);
    $insertOrder->bindValue(':email', $email);
    $insertOrder->bindValue(':phone', $phone);
    $insertOrder->bindValue(':address', $address);
    $insertOrder->bindValue(':city', $city);
    $insertOrder->bindValue(':region', $region);
    $insertOrder->bindValue(':postal', $postal);
    $insertOrder->bindValue(':landmark', $landmark);
    $insertOrder->bindValue(':notes', $notes);
    $insertOrder->bindValue(':subtotal', money_from_cents($subtotalCents));
    $insertOrder->bindValue(':shipping', money_from_cents($shippingCents));
    $insertOrder->bindValue(':total', money_from_cents($subtotalCents + $shippingCents));
    $insertOrder->execute();
    $orderId = (int)$pdo->lastInsertId();

    $insertLine = $pdo->prepare('INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity) VALUES (:order_id, :product_id, :name, :price, :quantity)');
    $reduceStock = $pdo->prepare('UPDATE products SET stock = stock - :take WHERE id = :id AND stock >= :minimum');
    foreach ($orderLines as $line) {
        $insertLine->execute([
            ':order_id' => $orderId,
            ':product_id' => $line['id'],
            ':name' => $line['name'],
            ':price' => $line['price'],
            ':quantity' => $line['qty'],
        ]);
        $reduceStock->execute([':take' => $line['qty'], ':id' => $line['id'], ':minimum' => $line['qty']]);
        if ($reduceStock->rowCount() !== 1) {
            order_error($pdo, 409, 'Stock changed while your order was being placed. Please try again.');
        }
    }

    create_store_notification(
        $pdo,
        'admin',
        null,
        'New order received',
        $orderNumber . ' was placed by ' . $firstName . ' ' . $lastName . '.',
        $orderId
    );
    if ($userId !== null) {
        create_store_notification(
            $pdo,
            'user',
            $userId,
            'Order received',
            'Your order ' . $orderNumber . ' was placed successfully.',
            $orderId
        );
    }

    $pdo->commit();
    respond(201, [
        'success' => true,
        'message' => 'Your order has been placed.',
        'order' => [
            'number' => $orderNumber,
            'customerName' => $firstName . ' ' . $lastName,
            'email' => $email,
            'paymentMethod' => 'Cash on delivery',
            'subtotal' => money_from_cents($subtotalCents),
            'shipping' => money_from_cents($shippingCents),
            'total' => money_from_cents($subtotalCents + $shippingCents),
        ],
    ]);
} catch (Throwable $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Order creation error: ' . $exception->getMessage());
    respond(500, ['success' => false, 'message' => 'Could not place your order. Please try again.']);
}
