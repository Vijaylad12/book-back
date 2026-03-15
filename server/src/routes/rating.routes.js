const router = require('express').Router();
const ratingController = require('../controllers/rating.controller');
const { authenticate } = require('../middlewares/auth');

/**
 * @swagger
 * /ratings:
 *   post:
 *     summary: Add or update a book rating/review
 *     tags: [Ratings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [bookId, stars]
 *             properties:
 *               bookId:
 *                 type: string
 *                 format: uuid
 *                 example: 550e8400-e29b-41d4-a716-446655440000
 *               stars:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 4
 *               reviewText:
 *                 type: string
 *                 example: Great book, highly recommended!
 *     responses:
 *       201:
 *         description: Rating submitted
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Rating'
 *       401:
 *         description: Unauthorized
 */
router.post('/', authenticate, (req, res, next) => ratingController.addOrUpdateRating(req, res, next));

/**
 * @swagger
 * /ratings/book/{bookId}:
 *   get:
 *     summary: Get all reviews for a book
 *     tags: [Ratings]
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: string
 *         description: Book UUID
 *     responses:
 *       200:
 *         description: List of reviews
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
 *                         $ref: '#/components/schemas/Rating'
 */
router.get('/book/:bookId', (req, res, next) => ratingController.getBookReviews(req, res, next));

/**
 * @swagger
 * /ratings/my:
 *   get:
 *     summary: Get current user's reviews
 *     tags: [Ratings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user reviews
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
 *                         $ref: '#/components/schemas/Rating'
 *       401:
 *         description: Unauthorized
 */
router.get('/my', authenticate, (req, res, next) => ratingController.getUserReviews(req, res, next));

/**
 * @swagger
 * /ratings/my/{bookId}:
 *   get:
 *     summary: Get current user's rating for a specific book
 *     tags: [Ratings]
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
 *         description: User rating for the book
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Rating'
 *       401:
 *         description: Unauthorized
 */
router.get('/my/:bookId', authenticate, (req, res, next) => ratingController.getUserBookRating(req, res, next));

module.exports = router;
