-- Rehome marketplace schema for MySQL 8.4+ and MySQL 26.x.
-- Run this file once in MySQL Workbench (or with the mysql CLI) as an admin user.
-- The Spring Boot app reads DB_URL, DB_USERNAME and DB_PASSWORD.

CREATE DATABASE IF NOT EXISTS rehome
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

CREATE USER IF NOT EXISTS 'rehome'@'localhost' IDENTIFIED BY 'rehome_dev';
CREATE USER IF NOT EXISTS 'rehome'@'127.0.0.1' IDENTIFIED BY 'rehome_dev';
GRANT ALL PRIVILEGES ON rehome.* TO 'rehome'@'localhost';
GRANT ALL PRIVILEGES ON rehome.* TO 'rehome'@'127.0.0.1';
FLUSH PRIVILEGES;

USE rehome;

CREATE TABLE IF NOT EXISTS listings (
  id BIGINT NOT NULL AUTO_INCREMENT,
  title VARCHAR(140) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  original_price DECIMAL(10, 2) NULL,
  category VARCHAR(40) NOT NULL,
  item_condition VARCHAR(40) NOT NULL,
  location VARCHAR(100) NOT NULL,
  image_url VARCHAR(1000) NOT NULL,
  seller_name VARCHAR(80) NOT NULL,
  seller_email VARCHAR(160) NOT NULL,
  featured BIT(1) NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  views INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  INDEX idx_listings_category (category),
  INDEX idx_listings_created_at (created_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS inquiries (
  id BIGINT NOT NULL AUTO_INCREMENT,
  listing_id BIGINT NOT NULL,
  buyer_name VARCHAR(80) NOT NULL,
  buyer_email VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  INDEX idx_inquiries_listing (listing_id),
  CONSTRAINT fk_inquiries_listing FOREIGN KEY (listing_id) REFERENCES listings (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
