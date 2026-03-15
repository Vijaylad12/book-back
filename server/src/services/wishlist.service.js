const wishlistRepository = require('../repositories/wishlist.repository');
const bookRepository = require('../repositories/book.repository');

class WishlistService {
    async addToWishlist(userId, bookId) {
        const book = await bookRepository.findById(bookId);
        if (!book) throw Object.assign(new Error('Book not found.'), { statusCode: 404 });

        await wishlistRepository.add(userId, bookId);
        await bookRepository.updateWishlistCount(bookId);
        return { message: 'Added to wishlist.' };
    }

    async removeFromWishlist(userId, bookId) {
        await wishlistRepository.remove(userId, bookId);
        await bookRepository.updateWishlistCount(bookId);
        return { message: 'Removed from wishlist.' };
    }

    async getUserWishlist(userId) {
        return wishlistRepository.findByUser(userId);
    }

    async checkWishlist(userId, bookId) {
        return wishlistRepository.isInWishlist(userId, bookId);
    }
}

module.exports = new WishlistService();
