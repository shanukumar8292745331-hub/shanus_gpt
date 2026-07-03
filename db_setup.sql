-- ============================================================
--  db_setup.sql — Create the users table for SHANU'S GPT
-- ============================================================
--  Run this once in your MySQL / MariaDB instance:
--    mysql -u root -p < db_setup.sql
--  Or import via phpMyAdmin.
-- ============================================================

CREATE DATABASE IF NOT EXISTS `shanus_gpt`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `shanus_gpt`;

CREATE TABLE IF NOT EXISTS `users` (
  `id`         INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `username`   VARCHAR(50)   NOT NULL,
  `email`      VARCHAR(255)  NOT NULL,
  `password`   VARCHAR(255)  NOT NULL,  -- bcrypt hash from password_hash()
  `created_at` DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_username` (`username`),
  UNIQUE KEY `uq_email`    (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
