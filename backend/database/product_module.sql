USE webcam;

ALTER TABLE order_items DROP FOREIGN KEY order_items_product_fk;
ALTER TABLE products MODIFY COLUMN id INT UNSIGNED NOT NULL AUTO_INCREMENT;
ALTER TABLE order_items
  ADD CONSTRAINT order_items_product_fk
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL;
