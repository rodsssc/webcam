<?php
declare(strict_types=1);

require __DIR__ . '/../auth/guard.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    respond(405, ['success' => false, 'message' => 'Use GET to view products.']);
}

try {
    require __DIR__ . '/../config/conn.php';
    $products = $pdo->query(
        'SELECT id, name, category, price, old_price, rating, reviews, sold, badge, image, stock
         FROM products WHERE active = 1 ORDER BY id'
    )->fetchAll();

    $products = array_map(static function (array $product): array {
        return [
            'id' => (int)$product['id'],
            'name' => (string)$product['name'],
            'category' => (string)$product['category'],
            'price' => (float)$product['price'],
            'oldPrice' => (float)$product['old_price'],
            'rating' => (float)$product['rating'],
            'reviews' => (int)$product['reviews'],
            'sold' => (int)$product['sold'],
            'badge' => (string)$product['badge'],
            'image' => (string)$product['image'],
            'stock' => (int)$product['stock'],
        ];
    }, $products);

    respond(200, ['success' => true, 'products' => $products]);
} catch (Throwable $exception) {
    error_log('Product catalog error: ' . $exception->getMessage());
    respond(500, ['success' => false, 'message' => 'Could not load products.']);
}
