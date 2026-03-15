const pool = require('../config/db');

class RentalRepository {
    async create(userId, bookId) {
        const [result] = await pool.query(
            "INSERT INTO rentals (user_id, book_id, status) VALUES (?, ?, 'requested')",
            [userId, bookId]
        );
        return this.findById(result.insertId);
    }

    async createPending(userId, bookId) {
        const [result] = await pool.query(
            "INSERT INTO rentals (user_id, book_id, status, payment_status) VALUES (?, ?, 'pending_payment', 'pending')",
            [userId, bookId]
        );
        return this.findById(result.insertId);
    }

    async updateStripeSession(id, sessionId) {
        await pool.query(
            "UPDATE rentals SET stripe_session_id = ? WHERE id = ?",
            [sessionId, id]
        );
    }

    async updatePaymentSuccess(id, sessionId) {
        await pool.query(
            "UPDATE rentals SET status = 'requested', payment_status = 'paid' WHERE id = ? AND stripe_session_id = ?",
            [id, sessionId]
        );
    }

    async findById(id) {
        const [rows] = await pool.query(
            `SELECT r.*, b.title as book_title, b.cover_image_url, u.name as user_name, u.email as user_email
       FROM rentals r
       JOIN books b ON r.book_id = b.id
       JOIN users u ON r.user_id = u.id
       WHERE r.id = ?`,
            [id]
        );
        return rows[0] || null;
    }

    async findByUser(userId) {
        const [rows] = await pool.query(
            `SELECT r.*, b.title as book_title, b.cover_image_url, b.author_id
       FROM rentals r JOIN books b ON r.book_id = b.id
       WHERE r.user_id = ? ORDER BY r.requested_at DESC`,
            [userId]
        );
        return rows;
    }

    async findAll() {
        const [rows] = await pool.query(
            `SELECT r.*, b.title as book_title, u.name as user_name, u.email as user_email
       FROM rentals r
       JOIN books b ON r.book_id = b.id
       JOIN users u ON r.user_id = u.id
       ORDER BY r.requested_at DESC`
        );
        return rows;
    }

    async updateStatus(id, status, extraFields = {}) {
        const setClauses = ['status = ?'];
        const params = [status];

        for (const [key, val] of Object.entries(extraFields)) {
            setClauses.push(`${key} = ?`);
            params.push(val);
        }

        params.push(id);
        await pool.query(
            `UPDATE rentals SET ${setClauses.join(', ')} WHERE id = ?`,
            params
        );
        return this.findById(id);
    }

    async hasActiveRental(userId, bookId) {
        const [rows] = await pool.query(
            "SELECT id FROM rentals WHERE user_id = ? AND book_id = ? AND status != 'completed' LIMIT 1",
            [userId, bookId]
        );
        return rows.length > 0;
    }

    async findActiveByBookId(bookId) {
        const [rows] = await pool.query(
            "SELECT id FROM rentals WHERE book_id = ? AND status != 'completed'",
            [bookId]
        );
        return rows;
    }

    async getOverdueCount() {
        const [rows] = await pool.query(
            "SELECT COUNT(*) as count FROM rentals WHERE status = 'dispatched' AND due_date < CURDATE()"
        );
        return parseInt(rows[0].count);
    }

    async getActiveCount() {
        const [rows] = await pool.query(
            "SELECT COUNT(*) as count FROM rentals WHERE status != 'completed'"
        );
        return parseInt(rows[0].count);
    }
}

module.exports = new RentalRepository();
