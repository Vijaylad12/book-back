const pool = require('../config/db');

class AdminRepository {
    async getAnalytics() {
        const stats = {};

        // System overview
        const [[users], [authors], [books], [activeRentals], [overdueRentals]] = await Promise.all([
            pool.query('SELECT COUNT(*) as count FROM users'),
            pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'author'"),
            pool.query('SELECT COUNT(*) as count FROM books WHERE deleted_at IS NULL'),
            pool.query("SELECT COUNT(*) as count FROM rentals WHERE status != 'completed'"),
            pool.query("SELECT COUNT(*) as count FROM rentals WHERE status = 'dispatched' AND due_date < CURDATE()"),
        ]);

        stats.overview = {
            totalUsers: parseInt(users[0].count),
            totalAuthors: parseInt(authors[0].count),
            totalBooks: parseInt(books[0].count),
            activeRentals: parseInt(activeRentals[0].count),
            overdueRentals: parseInt(overdueRentals[0].count),
        };

        // Book analytics
        const [[mostRead], [mostRented], [mostWishlisted], [highestRated]] = await Promise.all([
            pool.query('SELECT id, title, read_count, cover_image_url FROM books WHERE deleted_at IS NULL ORDER BY read_count DESC LIMIT 5'),
            pool.query('SELECT id, title, rental_count, cover_image_url FROM books WHERE deleted_at IS NULL ORDER BY rental_count DESC LIMIT 5'),
            pool.query('SELECT id, title, wishlist_count, cover_image_url FROM books WHERE deleted_at IS NULL ORDER BY wishlist_count DESC LIMIT 5'),
            pool.query('SELECT id, title, average_rating, review_count, cover_image_url FROM books WHERE deleted_at IS NULL ORDER BY average_rating DESC, review_count DESC LIMIT 5'),
        ]);

        stats.bookAnalytics = {
            mostRead,
            mostRented,
            mostWishlisted,
            highestRated,
        };

        // Author insights
        const [authorInsights] = await pool.query(
            `SELECT u.id, u.name,
        COUNT(DISTINCT b.id) as book_count,
        COALESCE(SUM(b.read_count), 0) as total_reads,
        COALESCE(SUM(b.rental_count), 0) as total_rentals,
        ROUND(COALESCE(AVG(b.average_rating), 0), 2) as avg_rating
       FROM users u
       LEFT JOIN books b ON u.id = b.author_id AND b.deleted_at IS NULL
       WHERE u.role = 'author'
       GROUP BY u.id, u.name
       ORDER BY total_reads DESC LIMIT 10`
        );

        stats.authorInsights = authorInsights;

        return stats;
    }

    async getPendingAuthors() {
        const [rows] = await pool.query(
            `SELECT ap.*, u.name, u.email FROM author_profiles ap
       JOIN users u ON ap.user_id = u.id WHERE ap.status = 'pending'
       ORDER BY ap.created_at DESC`
        );
        return rows;
    }

    async getAuthorProfile(authorId) {
        const [rows] = await pool.query(
            `SELECT ap.*, u.name, u.email FROM author_profiles ap
       JOIN users u ON ap.user_id = u.id WHERE ap.id = ?`,
            [authorId]
        );
        return rows[0] || null;
    }

    async updateAuthorStatus(authorId, status) {
        await pool.query(
            'UPDATE author_profiles SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [status, authorId]
        );
        const [rows] = await pool.query('SELECT * FROM author_profiles WHERE id = ?', [authorId]);
        return rows[0];
    }

    async createAuthorProfile(userId, data) {
        const [result] = await pool.query(
            `INSERT INTO author_profiles (user_id, bio, qualifications, experience, photo_url, manuscript_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
            [userId, data.bio, data.qualifications, data.experience, data.photoUrl || null, data.manuscriptUrl || null]
        );
        const [rows] = await pool.query('SELECT * FROM author_profiles WHERE id = ?', [result.insertId]);
        return rows[0];
    }

    async getAuthorProfileByUserId(userId) {
        const [rows] = await pool.query('SELECT * FROM author_profiles WHERE user_id = ?', [userId]);
        return rows[0] || null;
    }
}

module.exports = new AdminRepository();
