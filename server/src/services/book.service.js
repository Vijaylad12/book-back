const bookRepository = require('../repositories/book.repository');
const rentalRepository = require('../repositories/rental.repository');
const path = require('path');
const fs = require('fs');

class BookService {
    async getBooks(query) {
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 12;
        const { genre, search, sortBy, order } = query;
        return bookRepository.findAll({ genre, search, sortBy, order, page, limit });
    }

    async getBookById(id, user) {
        // Admins & authors can view any book (for preview); regular users only see approved
        const book = (user?.role === 'admin' || user?.role === 'author')
            ? await bookRepository.findRawById(id)
            : await bookRepository.findById(id);
        if (!book) throw Object.assign(new Error('Book not found.'), { statusCode: 404 });
        return book;
    }

    async streamPDF(bookId, user, shouldIncrement = true) {
        // Admins can read pending books for review
        const book = (user?.role === 'admin' || user?.role === 'author')
            ? await bookRepository.findRawById(bookId)
            : await bookRepository.findById(bookId);
        if (!book) throw Object.assign(new Error('Book not found.'), { statusCode: 404 });
        if (!book.pdf_url) throw Object.assign(new Error('PDF not available for this book.'), { statusCode: 404 });

        const pdfPath = path.join(__dirname, '../../', book.pdf_url);
        if (!fs.existsSync(pdfPath)) throw Object.assign(new Error('PDF file not found.'), { statusCode: 404 });

        if (shouldIncrement) {
            await bookRepository.incrementReadCount(bookId);
        }
        return pdfPath;
    }

    async createBook(data, files, user) {
        // If the user is an author, use their own ID as the author
        // If the user is an admin, use the authorId from the request body
        const authorId = user?.role === 'author' ? user.id : (data.authorId || null);

        // Authors submit books as pending; admins create approved books directly
        const status = user?.role === 'author' ? 'pending' : 'approved';

        const bookData = {
            title: data.title,
            authorId,
            genre: data.genre,
            description: data.description,
            isbn: data.isbn,
            publicationDate: data.publicationDate,
            totalCopies: parseInt(data.totalCopies) || 0,
            status,
        };

        if (files?.coverImage) {
            bookData.coverImageUrl = `uploads/images/${files.coverImage[0].filename}`;
        }
        if (files?.pdf) {
            bookData.pdfUrl = `uploads/pdfs/${files.pdf[0].filename}`;
        }

        return bookRepository.create(bookData);
    }

    async updateBook(id, data, files, user) {
        const book = await bookRepository.findRawById(id);
        if (!book) throw Object.assign(new Error('Book not found.'), { statusCode: 404 });

        // Author restrictions: must own the book and it must be pending
        if (user?.role === 'author') {
            if (book.author_id !== user.id) {
                throw Object.assign(new Error('Unauthorized to edit this book.'), { statusCode: 403 });
            }
            if (book.status !== 'pending') {
                throw Object.assign(new Error('You can only edit books that are pending approval.'), { statusCode: 400 });
            }
        }

        if (files?.coverImage) {
            data.coverImageUrl = `uploads/images/${files.coverImage[0].filename}`;
        }
        if (files?.pdf) {
            data.pdfUrl = `uploads/pdfs/${files.pdf[0].filename}`;
        }

        return bookRepository.update(id, data);
    }

    async deleteBook(id) {
        const book = await bookRepository.findById(id);
        if (!book) throw Object.assign(new Error('Book not found.'), { statusCode: 404 });

        // Check for active rentals before allowing deletion
        const activeRentals = await rentalRepository.findActiveByBookId(id);
        if (activeRentals.length > 0) {
            throw Object.assign(
                new Error('Cannot delete book with active rentals. Please complete or cancel all rentals first.'),
                { statusCode: 409 }
            );
        }

        await bookRepository.softDelete(id);
        return { message: 'Book deleted successfully.' };
    }

    async getGenres() {
        return bookRepository.getGenres();
    }

    async getMyBooks(userId) {
        return bookRepository.findByAuthor(userId);
    }
}

module.exports = new BookService();
