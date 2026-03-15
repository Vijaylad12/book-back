const adminRepository = require('../repositories/admin.repository');
const authRepository = require('../repositories/auth.repository');
const ratingRepository = require('../repositories/rating.repository');
const bookRepository = require('../repositories/book.repository');
const { sendAuthorStatusEmail, sendBookStatusEmail } = require('../utils/email');

class AdminService {
    async getAnalytics() {
        return adminRepository.getAnalytics();
    }

    async getPendingAuthors() {
        return adminRepository.getPendingAuthors();
    }

    async approveAuthor(authorId) {
        const profile = await adminRepository.getAuthorProfile(authorId);
        if (!profile) throw Object.assign(new Error('Author profile not found.'), { statusCode: 404 });
        if (profile.status !== 'pending') throw Object.assign(new Error('Author is not in pending status.'), { statusCode: 400 });

        await adminRepository.updateAuthorStatus(authorId, 'approved');
        await authRepository.updateUserRole(profile.user_id, 'author');

        // Send approval email notification
        if (profile.email) {
            sendAuthorStatusEmail(profile.email, profile.name, 'approved').catch(err =>
                console.error('[Email] Failed to send author approval email:', err.message)
            );
        }

        return { message: 'Author approved successfully.' };
    }

    async rejectAuthor(authorId) {
        const profile = await adminRepository.getAuthorProfile(authorId);
        if (!profile) throw Object.assign(new Error('Author profile not found.'), { statusCode: 404 });

        await adminRepository.updateAuthorStatus(authorId, 'rejected');

        // Send rejection email notification
        if (profile.email) {
            sendAuthorStatusEmail(profile.email, profile.name, 'rejected').catch(err =>
                console.error('[Email] Failed to send author rejection email:', err.message)
            );
        }

        return { message: 'Author rejected.' };
    }

    async getManuscriptPath(authorId) {
        const profile = await adminRepository.getAuthorProfile(authorId);
        if (!profile || !profile.manuscript_url) {
            throw Object.assign(new Error('Manuscript not found.'), { statusCode: 404 });
        }
        return profile.manuscript_url;
    }

    async applyAsAuthor(userId, data) {
        const existing = await adminRepository.getAuthorProfileByUserId(userId);
        if (existing) throw Object.assign(new Error('You already have an author application.'), { statusCode: 409 });

        return adminRepository.createAuthorProfile(userId, data);
    }

    async getAuthorApplication(userId) {
        return adminRepository.getAuthorProfileByUserId(userId);
    }

    async getAllReviews() {
        return ratingRepository.findAll();
    }

    async deleteReview(reviewId) {
        const deleted = await ratingRepository.delete(reviewId);
        if (!deleted) throw Object.assign(new Error('Review not found.'), { statusCode: 404 });
        await bookRepository.updateRatingStats(deleted.book_id);
        return { message: 'Review deleted.' };
    }

    async getPendingBooks() {
        return bookRepository.findPendingBooks();
    }

    async approveBook(bookId) {
        const book = await bookRepository.findRawById(bookId);
        if (!book) throw Object.assign(new Error('Book not found.'), { statusCode: 404 });
        if (book.status !== 'pending') throw Object.assign(new Error('Book is not in pending status.'), { statusCode: 400 });

        await bookRepository.updateStatus(bookId, 'approved');

        // Send approval email to the author
        if (book.author_email) {
            sendBookStatusEmail(book.author_email, book.author_name, book.title, 'approved').catch(err =>
                console.error('[Email] Failed to send book approval email:', err.message)
            );
        }

        return { message: 'Book approved and is now visible to users.' };
    }

    async rejectBook(bookId) {
        const book = await bookRepository.findRawById(bookId);
        if (!book) throw Object.assign(new Error('Book not found.'), { statusCode: 404 });
        if (book.status !== 'pending') throw Object.assign(new Error('Book is not in pending status.'), { statusCode: 400 });

        await bookRepository.updateStatus(bookId, 'rejected');

        // Send rejection email to the author
        if (book.author_email) {
            sendBookStatusEmail(book.author_email, book.author_name, book.title, 'rejected').catch(err =>
                console.error('[Email] Failed to send book rejection email:', err.message)
            );
        }

        return { message: 'Book rejected.' };
    }

    async toggleReviewApproval(reviewId) {
        const review = await ratingRepository.findAll();
        const target = review.find(r => r.id === parseInt(reviewId));
        if (!target) throw Object.assign(new Error('Review not found.'), { statusCode: 404 });

        const updated = await ratingRepository.updateApproval(reviewId, !target.is_approved);
        await bookRepository.updateRatingStats(target.book_id);
        return updated;
    }
}

module.exports = new AdminService();
