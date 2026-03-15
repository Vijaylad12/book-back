const wishlistService = require('../services/wishlist.service');
const response = require('../utils/response');

class WishlistController {
    async addToWishlist(req, res, next) {
        try {
            const result = await wishlistService.addToWishlist(req.user.id, req.body.bookId);
            return response.success(res, result, 'Added to wishlist.', 201);
        } catch (err) { next(err); }
    }

    async removeFromWishlist(req, res, next) {
        try {
            const result = await wishlistService.removeFromWishlist(req.user.id, req.params.bookId);
            return response.success(res, result, 'Removed from wishlist.');
        } catch (err) { next(err); }
    }

    async getUserWishlist(req, res, next) {
        try {
            const wishlist = await wishlistService.getUserWishlist(req.user.id);
            return response.success(res, wishlist);
        } catch (err) { next(err); }
    }

    async checkWishlist(req, res, next) {
        try {
            const isInWishlist = await wishlistService.checkWishlist(req.user.id, req.params.bookId);
            return response.success(res, { isInWishlist });
        } catch (err) { next(err); }
    }
}

module.exports = new WishlistController();
