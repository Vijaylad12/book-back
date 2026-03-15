const ratingRepository = require('../repositories/rating.repository');
const bookRepository = require('../repositories/book.repository');

class RatingService {
    async addOrUpdateRating(userId, bookId, stars, reviewText) {
        const book = await bookRepository.findById(bookId);
        if (!book) throw Object.assign(new Error('Book not found.'), { statusCode: 404 });

        const existing = await ratingRepository.findByUserAndBook(userId, bookId);
        let rating;
        if (existing) {
            rating = await ratingRepository.update(existing.id, stars, reviewText);
        } else {
            rating = await ratingRepository.create(userId, bookId, stars, reviewText);
        }

        await bookRepository.updateRatingStats(bookId);
        return rating;
    }

    async getBookReviews(bookId) {
        return ratingRepository.findByBookId(bookId);
    }

    async getUserReviews(userId) {
        return ratingRepository.findByUserId(userId);
    }

    async getUserBookRating(userId, bookId) {
        return ratingRepository.findByUserAndBook(userId, bookId);
    }
}

module.exports = new RatingService();
