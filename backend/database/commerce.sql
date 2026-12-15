USE webcam;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'Webcams',
  price DECIMAL(10,2) NOT NULL,
  old_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  rating DECIMAL(2,1) NOT NULL DEFAULT 5.0,
  reviews INT UNSIGNED NOT NULL DEFAULT 0,
  sold INT UNSIGNED NOT NULL DEFAULT 0,
  badge VARCHAR(60) NOT NULL DEFAULT '',
  image VARCHAR(1000) NOT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 20,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY products_active_stock (active, stock)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_number VARCHAR(40) NOT NULL,
  user_id BIGINT UNSIGNED NULL,
  customer_name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(24) NOT NULL,
  address VARCHAR(240) NOT NULL,
  city VARCHAR(100) NOT NULL,
  region VARCHAR(100) NOT NULL,
  postal_code VARCHAR(12) NOT NULL,
  landmark VARCHAR(160) NOT NULL DEFAULT '',
  notes VARCHAR(500) NOT NULL DEFAULT '',
  payment_method ENUM('cod') NOT NULL DEFAULT 'cod',
  payment_status ENUM('unpaid', 'paid', 'refunded') NOT NULL DEFAULT 'unpaid',
  status ENUM('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
  subtotal DECIMAL(10,2) NOT NULL,
  shipping DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY orders_number_unique (order_number),
  KEY orders_created_at (created_at),
  KEY orders_status (status),
  CONSTRAINT orders_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NULL,
  product_name VARCHAR(160) NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  KEY order_items_order_id (order_id),
  CONSTRAINT order_items_order_fk FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT order_items_product_fk FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NULL,
  recipient_role ENUM('user', 'admin') NOT NULL,
  title VARCHAR(120) NOT NULL,
  message VARCHAR(500) NOT NULL,
  related_order_id BIGINT UNSIGNED NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY notifications_inbox (recipient_role, user_id, is_read, created_at),
  CONSTRAINT notifications_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT notifications_order_fk FOREIGN KEY (related_order_id) REFERENCES orders(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO products (id, name, category, price, old_price, rating, reviews, sold, badge, image, stock) VALUES
(1, 'Full HD USB Webcam', 'Webcams', 1299, 1699, 4.9, 128, 840, 'BEST SELLER', 'https://images.unsplash.com/photo-1762681290673-ba1ad4ea0875?auto=format&fit=crop&w=700&q=82', 20),
(2, '4K Webcam with Autofocus', 'Webcams', 389, 499, 4.8, 76, 520, 'LITTLE FAVORITE', 'https://images.unsplash.com/photo-1626581806599-d12b0bbd4225?auto=format&fit=crop&w=700&q=82', 20),
(3, 'Wide Angle Conference Webcam', 'Webcams', 549, 699, 4.9, 203, 1100, 'WIDE ANGLE', 'https://images.unsplash.com/photo-1763905180930-892ee8d37ea6?auto=format&fit=crop&w=700&q=82', 20),
(4, 'Compact HD Webcam with Privacy Cover', 'Webcams', 459, 599, 4.7, 92, 610, 'PRIVACY COVER', 'https://images.unsplash.com/photo-1715869618915-a7bf6608d4c3?auto=format&fit=crop&w=700&q=82', 20),
(5, '4K Webcam with Auto Framing', 'Webcams', 3299, 3899, 4.8, 64, 310, 'PRO STREAMING', 'https://images.unsplash.com/photo-1650017067760-f115df08b271?auto=format&fit=crop&w=700&q=82', 20),
(6, '1080p Webcam for Online Classes', 'Webcams', 420, 520, 4.9, 155, 940, 'CLASSROOM PICK', 'https://images.unsplash.com/photo-1724343025504-3afb6d67566b?auto=format&fit=crop&w=700&q=82', 20),
(7, 'PTZ Conference Webcam with Remote', 'Webcams', 1190, 1490, 4.8, 48, 280, 'CONFERENCE READY', 'https://images.unsplash.com/photo-1650017069174-341a368606a0?auto=format&fit=crop&w=700&q=82', 20),
(8, '4K HDR Webcam', 'Webcams', 299, 399, 4.7, 311, 1700, 'SHARP 4K', 'https://images.unsplash.com/photo-1650017069118-2ebf45880fbf?auto=format&fit=crop&w=700&q=82', 20),
(9, 'Webcam with Adjustable Tripod', 'Webcams', 1590, 1990, 4.8, 105, 730, 'TRIPOD INCLUDED', 'https://images.unsplash.com/photo-1694660857079-4f78ab126a59?auto=format&fit=crop&w=700&q=82', 20),
(10, 'Logitech StreamCam Webcam', 'Webcams', 350, 420, 4.9, 83, 490, 'SMOOTH STREAMING', 'https://images.unsplash.com/photo-1658266907957-fd3015db6f0c?auto=format&fit=crop&w=700&q=82', 20),
(11, 'Webcam with Built-in Ring Light', 'Webcams', 990, 1290, 4.6, 57, 390, 'STREAMER FAVORITE', 'https://images.unsplash.com/photo-1764664035187-e89b27d54c7b?auto=format&fit=crop&w=700&q=82', 20),
(12, 'Autofocus Webcam for Live Streaming', 'Webcams', 680, 850, 4.9, 119, 660, 'EASY SETUP', 'https://images.unsplash.com/photo-1673679516875-ed7567de8186?auto=format&fit=crop&w=700&q=82', 20);
