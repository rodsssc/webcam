# Webcam Store

A small school project with a static HTML, CSS, and JavaScript storefront and a PHP/MySQL backend. Checkout currently uses cash on delivery only.

## Setup

1. Start MySQL and run these files in MySQL Workbench, in order:
   - `backend/database/schema.sql` — creates the database and users table.
   - `backend/database/commerce.sql` — creates the product and order tables and adds sample webcams.
   - `backend/database/notifications.sql` — creates the notification inbox table.

   If the database already exists, run `notifications.sql` to enable notifications. If an older database is missing product auto-increment, run `backend/database/product_module.sql`. If an existing users table is missing the role field, run `backend/database/add_user_role.sql` once.

2. Enable PHP's `pdo_mysql` extension and set the database connection in PowerShell:

   ```powershell
   $env:WEBCAM_DB_HOST = "127.0.0.1"
   $env:WEBCAM_DB_PORT = "3306"
   $env:WEBCAM_DB_NAME = "webcam"
   $env:WEBCAM_DB_USER = "root"
   $env:WEBCAM_DB_PASS = "your-mysql-password"
   ```

   Use an empty string for `WEBCAM_DB_PASS` if your MySQL account has no password. Start the server from the project root so the `backend` and `frontend` folders are both available:

   ```powershell
   php -S 127.0.0.1:8000 -t .
   ```

3. Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Use the **Create account** link to register. Serve the pages through PHP; opening HTML directly as a `file://` URL will not connect to the backend.

## Pages

- Storefront: `/frontend/index.html`
- Register: `/frontend/pages/register.html`
- Login: `/frontend/pages/login.html`
- Checkout: `/frontend/pages/checkout.html`
- Admin overview: `/frontend/pages/admin.html`
- Admin products: `/frontend/pages/admin-products.html`

To make an account an admin, register it, then change its role in MySQL Workbench:

```sql
UPDATE webcam.users
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

Log out and back in for the updated role to take effect.

## Features

- Product catalog, cart, and server-validated cash-on-delivery checkout with stock tracking.
- Admin product management, order status updates, dashboard summaries, and charts.
- In-app notifications: admins receive new-order alerts; signed-in customers receive order and status updates. Guest orders cannot receive account notifications.
- Role-protected admin APIs and password hashing.

## API reference

- `POST /backend/auth/register.php` — create a regular user account.
- `POST /backend/auth/login.php` — start a session.
- `GET /backend/auth/current_user.php` — check the signed-in session.
- `POST /backend/auth/logout.php` — end the session.
- `GET /backend/catalog/list.php` — list active products and stock.
- `POST /backend/orders/create.php` — place a cash-on-delivery order.
- `GET /backend/notifications/list.php` and `POST /backend/notifications/read.php` — list and mark notifications read.
- `/backend/admin/` — admin-only dashboard, product, and order APIs.

Admin access is verified against the database on protected requests. The admin dashboard uses ECharts from a CDN, so its charts need an internet connection.
