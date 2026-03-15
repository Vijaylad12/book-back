const pool = require('../config/db');

class RatingRepository {
    async create(userId, bookId, stars, reviewText) {
        const [result] = await pool.query(
            'INSERT INTO ratings (user_id, book_id, stars, review_text) VALUES (?, ?, ?, ?)',
            [userId, bookId, stars, reviewText]
        );
        const [rows] = await pool.query('SELECT * FROM ratings WHERE id = ?', [result.insertId]);
        return rows[0];
    }

    async update(id, stars, reviewText) {
        await pool.query(
            'UPDATE ratings SET stars = ?, review_text = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [stars, reviewText, id]
        );
        const [rows] = await pool.query('SELECT * FROM ratings WHERE id = ?', [id]);
        return rows[0];
    }

    async findByBookId(bookId) {
        const [rows] = await pool.query(
            `SELECT r.*, u.name as user_name, u.avatar_url FROM ratings r
       JOIN users u ON r.user_id = u.id WHERE r.book_id = ? AND r.is_approved = true
       ORDER BY r.created_at DESC`,
            [bookId]
        );
        return rows;
    }

    async findByUserId(userId) {
        const [rows] = await pool.query(
            `SELECT r.*, b.title as book_title, b.cover_image_url FROM ratings r
       JOIN books b ON r.book_id = b.id WHERE r.user_id = ? ORDER BY r.created_at DESC`,
            [userId]
        );
        return rows;
    }

    async findByUserAndBook(userId, bookId) {
        const [rows] = await pool.query(
            'SELECT * FROM ratings WHERE user_id = ? AND book_id = ?',
            [userId, bookId]
        );
        return rows[0] || null;
    }

    async findAll() {
        const [rows] = await pool.query(
            `SELECT r.*, u.name as user_name, b.title as book_title FROM ratings r
       JOIN users u ON r.user_id = u.id JOIN books b ON r.book_id = b.id
       ORDER BY r.created_at DESC`
        );
        return rows;
    }

    async delete(id) {
        const [rows] = await pool.query('SELECT book_id FROM ratings WHERE id = ?', [id]);
        if (rows.length === 0) return null;
        await pool.query('DELETE FROM ratings WHERE id = ?', [id]);
        return rows[0];
    }

    async updateApproval(id, isApproved) {
        await pool.query(
            'UPDATE ratings SET is_approved = ? WHERE id = ?',
            [isApproved, id]
        );
        const [rows] = await pool.query('SELECT * FROM ratings WHERE id = ?', [id]);
        return rows[0];
    }
}

module.exports = new RatingRepository();
