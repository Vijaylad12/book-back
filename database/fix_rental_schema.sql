-- Migration: Fix rentals table schema
-- Adds missing status values and payment integration columns

USE book_library;

ALTER TABLE rentals 
MODIFY COLUMN status ENUM('pending_payment', 'requested', 'confirmed', 'dispatched', 'return_initiated', 'completed', 'cancelled') DEFAULT 'requested',
ADD COLUMN payment_status ENUM('pending', 'paid', 'failed') DEFAULT 'pending' AFTER status,
ADD COLUMN stripe_session_id VARCHAR(255) AFTER payment_status;
