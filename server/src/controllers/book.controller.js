const bookService = require('../services/book.service');
const res = require('../utils/response');
const path = require('path');

class BookController {
    async getBooks(req, resp, next) {
        try {
            const result = await bookService.getBooks(req.query);
            return res.paginated(resp, result.books, result.total, req.query.page || 1, req.query.limit || 12);
        } catch (err) { next(err); }
    }

    async getBookById(req, resp, next) {
        try {
            const book = await bookService.getBookById(req.params.id, req.user);
            return res.success(resp, book);
        } catch (err) { next(err); }
    }

    async streamPDF(req, resp, next) {
        try {
            const hasRange = !!req.headers.range;
            const pdfPath = await bookService.streamPDF(req.params.id, req.user, !hasRange);
            resp.setHeader('Content-Type', 'application/pdf');
            resp.setHeader('Content-Disposition', 'inline');
            resp.setHeader('X-Content-Type-Options', 'nosniff');
            resp.sendFile(path.resolve(pdfPath));
        } catch (err) { next(err); }
    }

    async createBook(req, resp, next) {
        try {
            const book = await bookService.createBook(req.body, req.files, req.user);
            const message = book.status === 'pending' ? 'Book submitted for review.' : 'Book created.';
            return res.success(resp, book, message, 201);
        } catch (err) { next(err); }
    }

    async updateBook(req, resp, next) {
        try {
            const book = await bookService.updateBook(req.params.id, req.body, req.files, req.user);
            return res.success(resp, book, 'Book updated.');
        } catch (err) { next(err); }
    }

    async deleteBook(req, resp, next) {
        try {
            await bookService.deleteBook(req.params.id);
            return res.success(resp, null, 'Book deleted.');
        } catch (err) { next(err); }
    }

    async getGenres(req, resp, next) {
        try {
            const genres = await bookService.getGenres();
            return res.success(resp, genres);
        } catch (err) { next(err); }
    }

    async getMyBooks(req, resp, next) {
        try {
            const books = await bookService.getMyBooks(req.user.id);
            return res.success(resp, books);
        } catch (err) { next(err); }
    }
}

module.exports = new BookController();
