-- Seed Admin User
-- Password is 'admin123'
INSERT INTO users (name, email, password_hash, role, is_verified) 
VALUES ('Admin User', 'admin@library.com', '$2b$10$4Uz9.VoEpppy0/YJ1c8mnSn9jxOspG3fqndcbHfz9c', 'admin', 1);
