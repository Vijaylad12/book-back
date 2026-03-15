const router = require('express').Router();
const rentalController = require('../controllers/rental.controller');
const { authenticate } = require('../middlewares/auth');
const { authorize } = require('../middlewares/rbac');

/**
 * @swagger
 * /rentals:
 *   post:
 *     summary: Request a book rental
 *     tags: [Rentals]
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
 *         description: Rental requested
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Rental'
 *       401:
 *         description: Unauthorized
 */
router.post('/', authenticate, (req, res, next) => rentalController.requestRental(req, res, next));

/**
 * @swagger
 * /rentals/my:
 *   get:
 *     summary: Get current user's rentals
 *     tags: [Rentals]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user rentals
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
 *                         $ref: '#/components/schemas/Rental'
 *       401:
 *         description: Unauthorized
 */
router.get('/my', authenticate, (req, res, next) => rentalController.getUserRentals(req, res, next));

/**
 * @swagger
 * /rentals/{id}/return:
 *   put:
 *     summary: Initiate return of a rental
 *     tags: [Rentals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Rental UUID
 *     responses:
 *       200:
 *         description: Return initiated
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Rental'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Rental not found
 */
router.put('/:id/return', authenticate, (req, res, next) => rentalController.initiateReturn(req, res, next));

/**
 * @swagger
 * /rentals/{id}/cancel:
 *   put:
 *     summary: Cancel a pending rental
 *     tags: [Rentals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Rental UUID
 *     responses:
 *       200:
 *         description: Rental cancelled
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Rental'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Rental not found
 */
router.put('/:id/cancel', authenticate, (req, res, next) => rentalController.cancelRental(req, res, next));

/**
 * @swagger
 * /rentals/{id}/confirm:
 *   put:
 *     summary: Confirm a pending rental (admin only)
 *     tags: [Rentals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Rental UUID
 *     responses:
 *       200:
 *         description: Rental confirmed
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Rental'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden — admin role required
 */
router.put('/:id/confirm', authenticate, authorize('admin'), (req, res, next) => rentalController.confirmRental(req, res, next));

/**
 * @swagger
 * /rentals/{id}/dispatch:
 *   put:
 *     summary: Mark a rental as dispatched (admin only)
 *     tags: [Rentals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Rental UUID
 *     responses:
 *       200:
 *         description: Rental dispatched
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Rental'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden — admin role required
 */
router.put('/:id/dispatch', authenticate, authorize('admin'), (req, res, next) => rentalController.dispatchRental(req, res, next));

/**
 * @swagger
 * /rentals/{id}/complete:
 *   put:
 *     summary: Mark a rental as completed (admin only)
 *     tags: [Rentals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Rental UUID
 *     responses:
 *       200:
 *         description: Rental completed
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Rental'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden — admin role required
 */
router.put('/:id/complete', authenticate, authorize('admin'), (req, res, next) => rentalController.completeRental(req, res, next));

/**
 * @swagger
 * /rentals:
 *   get:
 *     summary: Get all rentals (admin only)
 *     tags: [Rentals]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all rentals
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
 *                         $ref: '#/components/schemas/Rental'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden — admin role required
 */
router.get('/', authenticate, authorize('admin'), (req, res, next) => rentalController.getAllRentals(req, res, next));

module.exports = router;
