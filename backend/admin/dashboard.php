<?php
declare(strict_types=1);

require __DIR__ . '/../auth/require_admin.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    respond(405, ['success' => false, 'message' => 'Use GET to load the dashboard.']);
}

try {
    $totalUsers = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
    $adminCount = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'admin'")->fetchColumn();
    $productCount = (int)$pdo->query('SELECT COUNT(*) FROM products WHERE active = 1')->fetchColumn();
    $orderCount = (int)$pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn();
    $pendingOrderCount = (int)$pdo->query("SELECT COUNT(*) FROM orders WHERE status = 'pending'")->fetchColumn();
    $salesTotal = (float)$pdo->query(
        "SELECT COALESCE(SUM(total), 0) FROM orders
         WHERE payment_method = 'cod' AND status = 'delivered' AND payment_status = 'paid'"
    )->fetchColumn();
    $deliveredOrderCount = (int)$pdo->query(
        "SELECT COUNT(*) FROM orders
         WHERE payment_method = 'cod' AND status = 'delivered' AND payment_status = 'paid'"
    )->fetchColumn();
    $recentUsers = $pdo->query(
        'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC, id DESC LIMIT 10'
    )->fetchAll();
    $firstMonth = new DateTimeImmutable('first day of this month');
    $chartMonths = [];
    for ($offset = 5; $offset >= 0; $offset--) {
        $month = $firstMonth->modify('-' . $offset . ' months');
        $chartMonths[$month->format('Y-m')] = [
            'label' => $month->format('M'),
            'orders' => 0,
            'sales' => 0.0,
        ];
    }
    $chartQuery = $pdo->prepare(
        'SELECT DATE_FORMAT(created_at, \'%Y-%m\') AS month_key, COUNT(*) AS order_count
         FROM orders WHERE created_at >= :start_date GROUP BY month_key'
    );
    $chartQuery->execute([':start_date' => $firstMonth->modify('-5 months')->format('Y-m-d 00:00:00')]);
    foreach ($chartQuery->fetchAll() as $monthData) {
        if (isset($chartMonths[$monthData['month_key']])) {
            $chartMonths[$monthData['month_key']]['orders'] = (int)$monthData['order_count'];
        }
    }
    $salesQuery = $pdo->prepare(
        "SELECT DATE_FORMAT(created_at, '%Y-%m') AS month_key, COALESCE(SUM(total), 0) AS sales_total
         FROM orders
         WHERE payment_method = 'cod' AND status = 'delivered' AND payment_status = 'paid'
           AND created_at >= :start_date
         GROUP BY month_key"
    );
    $salesQuery->execute([':start_date' => $firstMonth->modify('-5 months')->format('Y-m-d 00:00:00')]);
    foreach ($salesQuery->fetchAll() as $monthData) {
        if (isset($chartMonths[$monthData['month_key']])) {
            $chartMonths[$monthData['month_key']]['sales'] = (float)$monthData['sales_total'];
        }
    }
    $monthKeys = array_keys($chartMonths);
    $userAdds = array_fill_keys($monthKeys, ['user' => 0, 'admin' => 0]);
    $userQuery = $pdo->prepare(
        'SELECT DATE_FORMAT(created_at, \'%Y-%m\') AS month_key, role, COUNT(*) AS new_users
         FROM users WHERE created_at >= :start_date GROUP BY month_key, role'
    );
    $userQuery->execute([':start_date' => $firstMonth->modify('-5 months')->format('Y-m-d 00:00:00')]);
    foreach ($userQuery->fetchAll() as $userData) {
        if (isset($userAdds[$userData['month_key']][$userData['role']])) {
            $userAdds[$userData['month_key']][$userData['role']] = (int)$userData['new_users'];
        }
    }

    $pendingByMonth = array_fill_keys($monthKeys, 0);
    $pendingQuery = $pdo->prepare(
        "SELECT DATE_FORMAT(created_at, '%Y-%m') AS month_key, COUNT(*) AS pending_count
         FROM orders WHERE status = 'pending' AND created_at >= :start_date GROUP BY month_key"
    );
    $pendingQuery->execute([':start_date' => $firstMonth->modify('-5 months')->format('Y-m-d 00:00:00')]);
    foreach ($pendingQuery->fetchAll() as $pendingData) {
        if (isset($pendingByMonth[$pendingData['month_key']])) {
            $pendingByMonth[$pendingData['month_key']] = (int)$pendingData['pending_count'];
        }
    }

    $recentUserTotal = array_sum(array_map(static fn(array $roles): int => $roles['user'] + $roles['admin'], $userAdds));
    $recentAdminTotal = array_sum(array_column($userAdds, 'admin'));
    $usersSoFar = max(0, $totalUsers - $recentUserTotal);
    $adminsSoFar = max(0, $adminCount - $recentAdminTotal);
    $userTrend = $adminTrend = $customerTrend = $orderTrend = $salesTrend = [];
    $ordersSoFar = max(0, $orderCount - array_sum(array_column($chartMonths, 'orders')));
    foreach ($monthKeys as $monthKey) {
        $usersSoFar += $userAdds[$monthKey]['user'] + $userAdds[$monthKey]['admin'];
        $adminsSoFar += $userAdds[$monthKey]['admin'];
        $ordersSoFar += $chartMonths[$monthKey]['orders'];
        $userTrend[] = $usersSoFar;
        $adminTrend[] = $adminsSoFar;
        $customerTrend[] = $usersSoFar - $adminsSoFar;
        $orderTrend[] = $ordersSoFar;
        $salesTrend[] = $chartMonths[$monthKey]['sales'];
    }
    $stockTrend = array_map('intval', $pdo->query('SELECT stock FROM products WHERE active = 1 ORDER BY id')->fetchAll(PDO::FETCH_COLUMN));

    respond(200, [
        'success' => true,
        'admin' => [
            'id' => (int)$adminUser['id'],
            'name' => (string)$adminUser['name'],
            'email' => (string)$adminUser['email'],
        ],
        'stats' => [
            'users' => $totalUsers,
            'admins' => $adminCount,
            'regularUsers' => $totalUsers - $adminCount,
            'products' => $productCount,
            'orders' => $orderCount,
            'pendingOrders' => $pendingOrderCount,
            'sales' => $salesTotal,
            'deliveredOrders' => $deliveredOrderCount,
        ],
        'charts' => [
            'ordersByMonth' => array_values($chartMonths),
            'salesByMonth' => array_values($chartMonths),
            'accountsByRole' => [
                ['name' => 'Customers', 'value' => $totalUsers - $adminCount],
                ['name' => 'Admins', 'value' => $adminCount],
            ],
        ],
        'summaryTrends' => [
            'users' => $userTrend,
            'admins' => $adminTrend,
            'customers' => $customerTrend,
            'products' => $stockTrend,
            'orders' => $orderTrend,
            'pending' => array_values($pendingByMonth),
            'sales' => $salesTrend,
        ],
        'recentUsers' => array_map(static function (array $user): array {
            return [
                'id' => (int)$user['id'],
                'name' => (string)$user['name'],
                'email' => (string)$user['email'],
                'role' => (string)$user['role'],
                'createdAt' => (string)$user['created_at'],
            ];
        }, $recentUsers),
    ]);
} catch (Throwable $exception) {
    error_log('Admin dashboard error: ' . $exception->getMessage());
    respond(500, ['success' => false, 'message' => 'Could not load dashboard data.']);
}
