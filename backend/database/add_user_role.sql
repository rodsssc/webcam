-- Run once on an existing webcam database to add roles to existing accounts.
-- Existing accounts become regular users automatically through the DEFAULT.
ALTER TABLE users
  ADD COLUMN role ENUM('user', 'admin') NOT NULL DEFAULT 'user' AFTER password;
