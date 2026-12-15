<?php
declare(strict_types=1);

require __DIR__ . '/../auth/require_admin.php';

function product_error(int $status, string $message): void
{
    respond($status, ['success' => false, 'message' => $message]);
}

function product_text(array $input, string $key, string $default = ''): string
{
    $value = $input[$key] ?? $default;
    if (!is_string($value)) {
        product_error(422, 'Product text fields must be plain text.');
    }
    return trim($value);
}

function product_fields(array $input): array
{
    $name = product_text($input, 'name');
    $category = product_text($input, 'category', 'Webcams');
    $badge = product_text($input, 'badge');
    $image = product_text($input, 'image');
    $price = $input['price'] ?? null;
    $oldPrice = $input['oldPrice'] ?? 0;
    $stock = $input['stock'] ?? null;

    if (strlen($name) < 2 || strlen($name) > 160 || preg_match('/[\x00-\x1F\x7F]/', $name)) {
        product_error(422, 'Product name must be 2–160 characters.');
    }
    if ($category === '' || strlen($category) > 80 || strlen($badge) > 60) {
        product_error(422, 'Check the category and badge length.');
    }
    if (!is_numeric($price) || (float)$price <= 0 || (float)$price > 10000000 ||
        !is_numeric($oldPrice) || (float)$oldPrice < 0 || (float)$oldPrice > 10000000) {
        product_error(422, 'Enter a valid current price and previous price.');
    }
    if (!is_int($stock) || $stock < 0 || $stock > 100000) {
        product_error(422, 'Stock must be a whole number from 0 to 100,000.');
    }
    $isHttpsImage = filter_var($image, FILTER_VALIDATE_URL) && parse_url($image, PHP_URL_SCHEME) === 'https';
    if (!$isHttpsImage || strlen($image) > 1000) {
        product_error(422, 'Use a valid HTTPS image URL.');
    }

    return [
        'name' => $name,
        'category' => $category,
        'price' => number_format((float)$price, 2, '.', ''),
        'oldPrice' => number_format((float)$oldPrice, 2, '.', ''),
        'badge' => $badge,
        'image' => $image,
        'stock' => $stock,
    ];
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $products = $pdo->query(
            'SELECT id, name, category, price, old_price, badge, image, stock
             FROM products WHERE active = 1 ORDER BY id DESC'
        )->fetchAll();
        $products = array_map(static function (array $product): array {
            return [
                'id' => (int)$product['id'],
                'name' => (string)$product['name'],
                'category' => (string)$product['category'],
                'price' => (float)$product['price'],
                'oldPrice' => (float)$product['old_price'],
                'badge' => (string)$product['badge'],
                'image' => (string)$product['image'],
                'stock' => (int)$product['stock'],
            ];
        }, $products);
        respond(200, ['success' => true, 'products' => $products]);
    } catch (Throwable $exception) {
        error_log('Admin product list error: ' . $exception->getMessage());
        respond(500, ['success' => false, 'message' => 'Could not load products.']);
    }
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: GET, POST');
    product_error(405, 'Use GET or POST for products.');
}

$input = read_request_data();
$action = $input['action'] ?? '';
$productId = $input['id'] ?? null;

try {
    if ($action === 'remove') {
        if (!is_int($productId) || $productId < 1) product_error(422, 'Choose a valid product.');
        $remove = $pdo->prepare('UPDATE products SET active = 0 WHERE id = :id AND active = 1');
        $remove->execute([':id' => $productId]);
        if (!$remove->rowCount()) product_error(404, 'Product not found.');
        respond(200, ['success' => true, 'message' => 'Product removed from the storefront.']);
    }

    if (!in_array($action, ['create', 'update'], true)) {
        product_error(422, 'Choose a product action.');
    }
    if ($action === 'update' && (!is_int($productId) || $productId < 1)) {
        product_error(422, 'Choose a valid product to update.');
    }

    $product = product_fields($input);
    if ($action === 'create') {
        $insert = $pdo->prepare(
            'INSERT INTO products (name, category, price, old_price, badge, image, stock)
             VALUES (:name, :category, :price, :old_price, :badge, :image, :stock)'
        );
        $insert->execute([
            ':name' => $product['name'], ':category' => $product['category'],
            ':price' => $product['price'], ':old_price' => $product['oldPrice'],
            ':badge' => $product['badge'], ':image' => $product['image'], ':stock' => $product['stock'],
        ]);
        respond(201, ['success' => true, 'message' => 'Product added.']);
    }

    $update = $pdo->prepare(
        'UPDATE products SET name = :name, category = :category, price = :price, old_price = :old_price,
         badge = :badge, image = :image, stock = :stock WHERE id = :id AND active = 1'
    );
    $update->execute([
        ':name' => $product['name'], ':category' => $product['category'],
        ':price' => $product['price'], ':old_price' => $product['oldPrice'],
        ':badge' => $product['badge'], ':image' => $product['image'],
        ':stock' => $product['stock'], ':id' => $productId,
    ]);
    if (!$update->rowCount()) {
        $check = $pdo->prepare('SELECT id FROM products WHERE id = :id AND active = 1');
        $check->execute([':id' => $productId]);
        if (!$check->fetch()) product_error(404, 'Product not found.');
    }
    respond(200, ['success' => true, 'message' => 'Product updated.']);
} catch (Throwable $exception) {
    error_log('Admin product save error: ' . $exception->getMessage());
    respond(500, ['success' => false, 'message' => 'Could not save the product.']);
}
