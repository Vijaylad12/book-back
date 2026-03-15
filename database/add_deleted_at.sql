-- Migration: Add soft delete support to books table
-- Run this on existing databases to add the deleted_at column

USE book_library;

ALTER TABLE books ADD COLUMN deleted_at TIMESTAMP DEFAULT NULL;
ALTER TABLE books ADD INDEX idx_books_deleted (deleted_at);
