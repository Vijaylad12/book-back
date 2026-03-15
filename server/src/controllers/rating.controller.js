const ratingService = require('../services/rating.service');
const response = require('../utils/response');

class RatingController {
    async addOrUpdateRating(req, res, next) {
        try {
            const { bookId, stars, reviewText } = req.body;
            const rating = await ratingService.addOrUpdateRating(req.user.id, bookId, stars, reviewText);
            return response.success(res, rating, 'Rating submitted.', 201);
        } catch (err) { next(err); }
    }

    async getBookReviews(req, res, next) {
        try {
            const reviews = await ratingService.getBookReviews(req.params.bookId);
            return response.success(res, reviews);
        } catch (err) { next(err); }
    }

    async getUserReviews(req, res, next) {
        try {
            const reviews = await ratingService.getUserReviews(req.user.id);
            return response.success(res, reviews);
        } catch (err) { next(err); }
    }

    async getUserBookRating(req, res, next) {
        try {
            const rating = await ratingService.getUserBookRating(req.user.id, req.params.bookId);
            return response.success(res, rating);
        } catch (err) { next(err); }
    }
}

module.exports = new RatingController();
