const pool = require('../config/db');

class BookRepository {
    async findAll({ genre, search, sortBy, order, page, limit }) {
        let query = 'SELECT b.*, u.name as author_name FROM books b LEFT JOIN users u ON b.author_id = u.id WHERE b.deleted_at IS NULL AND b.status = \'approved\'';
        const params = [];

        if (genre) {
            query += ' AND b.genre LIKE ?';
            params.push(`%${genre}%`);
        }
        if (search) {
            query += ' AND (b.title LIKE ? OR b.description LIKE ? OR u.name LIKE ?)';
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        // Count
        const countQuery = query.replace('SELECT b.*, u.name as author_name', 'SELECT COUNT(*) as total');
        const [countRows] = await pool.query(countQuery, params);
        const total = parseInt(countRows[0].total);

        // Sort
        const validSorts = { title: 'b.title', rating: 'b.average_rating', popularity: 'b.read_count', date: 'b.created_at', rentals: 'b.rental_count' };
        const sortCol = validSorts[sortBy] || 'b.created_at';
        const sortOrder = order === 'asc' ? 'ASC' : 'DESC';
        query += ` ORDER BY ${sortCol} ${sortOrder}`;

        // Pagination
        const offset = (page - 1) * limit;
        query += ' LIMIT ? OFFSET ?';
        params.push(parseInt(limit), offset);

        const [rows] = await pool.query(query, params);
        return { books: rows, total };
    }

    async findById(id) {
        const [rows] = await pool.query(
            'SELECT b.*, u.name as author_name FROM books b LEFT JOIN users u ON b.author_id = u.id WHERE b.id = ? AND b.deleted_at IS NULL AND b.status = \'approved\'',
            [id]
        );
        return rows[0] || null;
    }

    async findRawById(id) {
        const [rows] = await pool.query(
            'SELECT b.*, u.name as author_name, u.email as author_email FROM books b LEFT JOIN users u ON b.author_id = u.id WHERE b.id = ?',
            [id]
        );
        return rows[0] || null;
    }

    async create(data) {
        const [result] = await pool.query(
            `INSERT INTO books (title, author_id, genre, description, isbn, publication_date, cover_image_url, pdf_url, total_copies, available_copies, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [data.title, data.authorId, data.genre, data.description, data.isbn, data.publicationDate, data.coverImageUrl, data.pdfUrl, data.totalCopies, data.totalCopies, data.status || 'approved']
        );
        return this.findRawById(result.insertId);
    }

    async update(id, data) {
        const fields = [];
        const params = [];

        const fieldMap = {
            title: 'title', genre: 'genre', description: 'description',
            isbn: 'isbn', publicationDate: 'publication_date',
            coverImageUrl: 'cover_image_url', pdfUrl: 'pdf_url',
            totalCopies: 'total_copies', availableCopies: 'available_copies',
        };

        for (const [key, col] of Object.entries(fieldMap)) {
            if (data[key] !== undefined) {
                fields.push(`${col} = ?`);
                params.push(data[key]);
            }
        }

        if (fields.length === 0) return this.findById(id);

        params.push(id);

        await pool.query(
            `UPDATE books SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            params
        );
        return this.findById(id);
    }

    async softDelete(id) {
        await pool.query('UPDATE books SET deleted_at = CURRENT_TIMESTAMP, isbn = NULL WHERE id = ?', [id]);
    }

    async incrementReadCount(id) {
        await pool.query('UPDATE books SET read_count = read_count + 1 WHERE id = ?', [id]);
    }

    async updateRatingStats(bookId) {
        await pool.query(
            `UPDATE books SET
        average_rating = COALESCE((SELECT AVG(stars) FROM ratings WHERE book_id = ? AND is_approved = true), 0),
        review_count = (SELECT COUNT(*) FROM ratings WHERE book_id = ? AND is_approved = true)
       WHERE id = ?`,
            [bookId, bookId, bookId]
        );
    }

    async updateWishlistCount(bookId) {
        await pool.query(
            'UPDATE books SET wishlist_count = (SELECT COUNT(*) FROM wishlists WHERE book_id = ?) WHERE id = ?',
            [bookId, bookId]
        );
    }

    async getGenres() {
        const [rows] = await pool.query('SELECT DISTINCT genre FROM books WHERE genre IS NOT NULL AND deleted_at IS NULL AND status = \'approved\' ORDER BY genre');
        return rows.map(r => r.genre);
    }

    async findPendingBooks() {
        const [rows] = await pool.query(
            `SELECT b.*, u.name as author_name, u.email as author_email
       FROM books b LEFT JOIN users u ON b.author_id = u.id
       WHERE b.status = 'pending' AND b.deleted_at IS NULL
       ORDER BY b.created_at DESC`
        );
        return rows;
    }

    async updateStatus(id, status) {
        await pool.query('UPDATE books SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [status, id]);
        return this.findRawById(id);
    }

    async findByAuthor(authorId) {
        const [rows] = await pool.query(
            `SELECT b.*, u.name as author_name FROM books b
       LEFT JOIN users u ON b.author_id = u.id
       WHERE b.author_id = ? AND b.deleted_at IS NULL
       ORDER BY b.created_at DESC`,
            [authorId]
        );
        return rows;
    }
}

module.exports = new BookRepository();
