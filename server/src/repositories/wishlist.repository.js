const pool = require('../config/db');

class WishlistRepository {
    async add(userId, bookId) {
        await pool.query(
            'INSERT IGNORE INTO wishlists (user_id, book_id) VALUES (?, ?)',
            [userId, bookId]
        );
        const [rows] = await pool.query('SELECT * FROM wishlists WHERE user_id = ? AND book_id = ?', [userId, bookId]);
        return rows[0];
    }

    async remove(userId, bookId) {
        await pool.query('DELETE FROM wishlists WHERE user_id = ? AND book_id = ?', [userId, bookId]);
    }

    async findByUser(userId) {
        const [rows] = await pool.query(
            `SELECT w.*, b.title, b.cover_image_url, b.genre, b.average_rating, b.author_id, u.name as author_name
       FROM wishlists w
       JOIN books b ON w.book_id = b.id
       LEFT JOIN users u ON b.author_id = u.id
       WHERE w.user_id = ? ORDER BY w.created_at DESC`,
            [userId]
        );
        return rows;
    }

    async isInWishlist(userId, bookId) {
        const [rows] = await pool.query(
            'SELECT id FROM wishlists WHERE user_id = ? AND book_id = ?',
            [userId, bookId]
        );
        return rows.length > 0;
    }
}

module.exports = new WishlistRepository();
