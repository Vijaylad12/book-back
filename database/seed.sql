-- Book Library Management System — Seed Data (MySQL)
-- Password for all seed users: "password123" (bcrypt hash)

USE book_library;

-- Admin User
INSERT INTO users (name, email, mobile, password_hash, role, is_verified) VALUES
('Admin User', 'admin@booklibrary.com', '9999999999', '$2b$10$DlrRIhqluSvAV2ghpZrJRullEJakGpi1Jmnaz5JFha40ZSV.G5Q0e', 'admin', true);

-- Regular Users
INSERT INTO users (name, email, mobile, password_hash, role, is_verified) VALUES
('John Reader', 'john@example.com', '9876543210', '$2b$10$DlrRIhqluSvAV2ghpZrJRullEJakGpi1Jmnaz5JFha40ZSV.G5Q0e', 'user', true),
('Jane Smith', 'jane@example.com', '9876543211', '$2b$10$DlrRIhqluSvAV2ghpZrJRullEJakGpi1Jmnaz5JFha40ZSV.G5Q0e', 'user', true),
('Bob Wilson', 'bob@example.com', '9876543212', '$2b$10$DlrRIhqluSvAV2ghpZrJRullEJakGpi1Jmnaz5JFha40ZSV.G5Q0e', 'user', true);

-- Author Users
INSERT INTO users (name, email, mobile, password_hash, role, is_verified) VALUES
('Emily Author', 'emily@example.com', '9876543213', '$2b$10$DlrRIhqluSvAV2ghpZrJRullEJakGpi1Jmnaz5JFha40ZSV.G5Q0e', 'author', true),
('Michael Writer', 'michael@example.com', '9876543214', '$2b$10$DlrRIhqluSvAV2ghpZrJRullEJakGpi1Jmnaz5JFha40ZSV.G5Q0e', 'author', true);

-- Author Profiles
INSERT INTO author_profiles (user_id, bio, qualifications, experience, photo_url, status) VALUES
(5, 'Award-winning fiction writer specializing in contemporary novels.', 'MFA in Creative Writing', '10 years of professional writing', NULL, 'approved'),
(6, 'Technical writer and educator with a passion for programming books.', 'PhD in Computer Science', '15 years in tech publishing', NULL, 'approved');

-- Books
INSERT INTO books (title, author_id, genre, description, isbn, publication_date, cover_image_url, pdf_url, total_copies, available_copies, read_count, rental_count, wishlist_count, average_rating, review_count) VALUES
('The Silent Echo', 5, 'Fiction', 'A gripping tale of mystery and redemption set in a small coastal town. When a series of unexplained events shake the community, one woman must uncover the truth before it is too late.', '978-0-13-110362-7', '2024-01-15', NULL, NULL, 10, 8, 245, 42, 18, 4.50, 12),
('Code Mastery', 6, 'Technology', 'A comprehensive guide to modern software development practices. From clean code to system design, this book covers everything a developer needs to know.', '978-0-13-110363-4', '2023-06-20', NULL, NULL, 15, 12, 520, 65, 32, 4.80, 25),
('Midnight Garden', 5, 'Fantasy', 'Enter a world where gardens come alive at midnight and flowers whisper ancient secrets. A young botanist discovers she holds the key to an age-old prophecy.', '978-0-13-110364-1', '2024-03-10', NULL, NULL, 8, 6, 180, 28, 15, 4.20, 8),
('Data Structures Unleashed', 6, 'Technology', 'Master data structures and algorithms with practical examples in multiple programming languages. Perfect for interview prep and competitive programming.', '978-0-13-110365-8', '2023-09-05', NULL, NULL, 20, 17, 890, 95, 45, 4.90, 40),
('Whispers of Time', 5, 'Romance', 'Two souls separated by centuries find each other through a mysterious pocket watch. A love story that transcends time itself.', '978-0-13-110366-5', '2024-05-22', NULL, NULL, 12, 10, 310, 38, 22, 4.30, 15),
('The Algorithm of Life', 6, 'Science', 'Exploring the fascinating connections between biological systems and computational algorithms. How nature solved complex problems millions of years ago.', '978-0-13-110367-2', '2023-11-30', NULL, NULL, 7, 5, 150, 20, 12, 4.60, 10),
('Forgotten Kingdoms', 5, 'History', 'A deep dive into civilizations lost to time. From the ancient Indus Valley to the mysterious Minoans, discover kingdoms that shaped our world.', '978-0-13-110368-9', '2024-02-14', NULL, NULL, 6, 4, 95, 15, 8, 4.10, 5),
('Cloud Architecture Patterns', 6, 'Technology', 'Design scalable, resilient cloud applications. Covers microservices, serverless, event-driven architectures, and multi-cloud strategies.', '978-0-13-110369-6', '2024-04-18', NULL, NULL, 18, 15, 420, 55, 28, 4.70, 20),
('The Last Lighthouse', 5, 'Thriller', 'A lighthouse keeper receives mysterious signals from across the sea. As he investigates, he uncovers a conspiracy that threatens national security.', '978-0-13-110370-2', '2024-06-01', NULL, NULL, 9, 7, 200, 30, 14, 4.40, 11),
('Machine Learning Fundamentals', 6, 'Technology', 'From linear regression to deep neural networks, this book provides an intuitive understanding of machine learning with hands-on Python examples.', '978-0-13-110371-9', '2023-08-25', NULL, NULL, 25, 20, 750, 85, 50, 4.85, 35);

-- Sample Rentals
INSERT INTO rentals (user_id, book_id, status, requested_at, due_date) VALUES
(2, 1, 'dispatched', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_ADD(NOW(), INTERVAL 9 DAY)),
(2, 3, 'completed', DATE_SUB(NOW(), INTERVAL 30 DAY), DATE_SUB(NOW(), INTERVAL 16 DAY)),
(3, 2, 'requested', DATE_SUB(NOW(), INTERVAL 1 DAY), NULL),
(3, 5, 'confirmed', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_ADD(NOW(), INTERVAL 12 DAY)),
(4, 4, 'return_initiated', DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_ADD(NOW(), INTERVAL 4 DAY));

-- Sample Wishlists
INSERT INTO wishlists (user_id, book_id) VALUES
(2, 4), (2, 6), (2, 8),
(3, 1), (3, 7), (3, 9),
(4, 2), (4, 5), (4, 10);

-- Sample Ratings
INSERT INTO ratings (user_id, book_id, stars, review_text, is_approved) VALUES
(2, 1, 5, 'Absolutely captivating! Could not put it down. The plot twists were incredible.', true),
(2, 3, 4, 'Beautiful world-building. The magic system is unique and well thought out.', true),
(3, 2, 5, 'Best programming book I have ever read. Clear explanations with practical examples.', true),
(3, 5, 4, 'A beautiful love story that kept me engaged throughout. Highly recommended!', true),
(4, 4, 5, 'Perfect for interview preparation. The explanations are concise and the problems are well-chosen.', true),
(4, 1, 4, 'Great mystery novel. The pacing could be slightly better in the middle section.', true);
