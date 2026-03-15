const pool = require('../config/db');

class AuthRepository {
    async findUserByEmail(email) {
        const [rows] = await pool.query(
            'SELECT u.*, ap.photo_url FROM users u LEFT JOIN author_profiles ap ON u.id = ap.user_id AND u.role = "author" WHERE u.email = ?',
            [email]
        );
        return rows[0] || null;
    }

    async findUserByMobile(mobile) {
        const [rows] = await pool.query(
            'SELECT u.*, ap.photo_url FROM users u LEFT JOIN author_profiles ap ON u.id = ap.user_id AND u.role = "author" WHERE u.mobile = ?',
            [mobile]
        );
        return rows[0] || null;
    }

    async findUserById(id) {
        const [rows] = await pool.query(
            'SELECT u.id, u.name, u.email, u.mobile, u.role, u.is_verified, u.avatar_url, u.created_at, ap.photo_url FROM users u LEFT JOIN author_profiles ap ON u.id = ap.user_id AND u.role = "author" WHERE u.id = ?',
            [id]
        );
        return rows[0] || null;
    }

    async createUser({ name, email, mobile, passwordHash }) {
        const [result] = await pool.query(
            'INSERT INTO users (name, email, mobile, password_hash) VALUES (?, ?, ?, ?)',
            [name, email, mobile, passwordHash]
        );
        const [rows] = await pool.query('SELECT id, name, email, mobile, role, is_verified FROM users WHERE id = ?', [result.insertId]);
        return rows[0];
    }

    async verifyUser(userId) {
        await pool.query('UPDATE users SET is_verified = TRUE WHERE id = ?', [userId]);
    }

    async saveOTP(userId, otpCode, expiresAt) {
        await pool.query(
            'INSERT INTO otp_verifications (user_id, otp_code, expires_at) VALUES (?, ?, ?)',
            [userId, otpCode, expiresAt]
        );
    }

    async getLatestOTP(userId) {
        const [rows] = await pool.query(
            'SELECT * FROM otp_verifications WHERE user_id = ? AND is_used = FALSE ORDER BY created_at DESC LIMIT 1',
            [userId]
        );
        return rows[0] || null;
    }

    async markOTPUsed(otpId) {
        await pool.query('UPDATE otp_verifications SET is_used = TRUE WHERE id = ?', [otpId]);
    }

    async saveRefreshToken(userId, token, expiresAt) {
        await pool.query(
            'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
            [userId, token, expiresAt]
        );
    }

    async findRefreshToken(token) {
        const [rows] = await pool.query('SELECT * FROM refresh_tokens WHERE token = ?', [token]);
        return rows[0] || null;
    }

    async deleteRefreshToken(token) {
        await pool.query('DELETE FROM refresh_tokens WHERE token = ?', [token]);
    }

    async updateUserRole(userId, role) {
        await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, userId]);
    }

    async updateUserProfile(userId, { name, photoUrl }) {
        let query = 'UPDATE users SET name = COALESCE(?, name)';
        let params = [name];

        if (photoUrl !== undefined) {
            query += ', avatar_url = ?';
            params.push(photoUrl);
        }

        query += ' WHERE id = ?';
        params.push(userId);

        // Update basic user profile
        await pool.query(query, params);

        // Also sync photo to author_profiles if it exists
        if (photoUrl !== undefined) {
            await pool.query('UPDATE author_profiles SET photo_url = ? WHERE user_id = ?', [photoUrl, userId]);
        }
    }
}

module.exports = new AuthRepository();
