-- Migration: Add book submission approval workflow
-- Run this on existing databases to add the status column

USE book_library;

ALTER TABLE books ADD COLUMN status ENUM('pending', 'approved', 'rejected') DEFAULT 'approved' AFTER review_count;
ALTER TABLE books ADD INDEX idx_books_status (status);

-- All existing books are already 'approved' by default
