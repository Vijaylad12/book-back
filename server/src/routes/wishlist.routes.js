const router = require('express').Router();
const wishlistController = require('../controllers/wishlist.controller');
const { authenticate } = require('../middlewares/auth');

/**
 * @swagger
 * /wishlists:
 *   get:
 *     summary: Get current user's wishlist
 *     tags: [Wishlist]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User wishlist
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Book'
 *       401:
 *         description: Unauthorized
 */
router.get('/', authenticate, (req, res, next) => wishlistController.getUserWishlist(req, res, next));

/**
 * @swagger
 * /wishlists:
 *   post:
 *     summary: Add a book to wishlist
 *     tags: [Wishlist]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [bookId]
 *             properties:
 *               bookId:
 *                 type: string
 *                 format: uuid
 *                 example: 550e8400-e29b-41d4-a716-446655440000
 *     responses:
 *       201:
 *         description: Added to wishlist
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       401:
 *         description: Unauthorized
 *       409:
 *         description: Book already in wishlist
 */
router.post('/', authenticate, (req, res, next) => wishlistController.addToWishlist(req, res, next));

/**
 * @swagger
 * /wishlists/{bookId}:
 *   delete:
 *     summary: Remove a book from wishlist
 *     tags: [Wishlist]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: string
 *         description: Book UUID
 *     responses:
 *       200:
 *         description: Removed from wishlist
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Book not in wishlist
 */
router.delete('/:bookId', authenticate, (req, res, next) => wishlistController.removeFromWishlist(req, res, next));

/**
 * @swagger
 * /wishlists/check/{bookId}:
 *   get:
 *     summary: Check if a book is in wishlist
 *     tags: [Wishlist]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: string
 *         description: Book UUID
 *     responses:
 *       200:
 *         description: Wishlist status
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         isInWishlist:
 *                           type: boolean
 *       401:
 *         description: Unauthorized
 */
router.get('/check/:bookId', authenticate, (req, res, next) => wishlistController.checkWishlist(req, res, next));

module.exports = router;
