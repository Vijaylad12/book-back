const router = require('express').Router();
const adminController = require('../controllers/admin.controller');
const { authenticate } = require('../middlewares/auth');
const { authorize } = require('../middlewares/rbac');
const upload = require('../middlewares/upload');

// ═══════════════════════════════════════════════
//  Admin-only routes
// ═══════════════════════════════════════════════

/**
 * @swagger
 * /admin/analytics:
 *   get:
 *     summary: Get dashboard analytics
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Analytics data (total books, users, rentals, etc.)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden — admin role required
 */
router.get('/analytics', authenticate, authorize('admin'), (req, res, next) => adminController.getAnalytics(req, res, next));

/**
 * @swagger
 * /admin/authors/pending:
 *   get:
 *     summary: Get pending author applications
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending author profiles
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden — admin role required
 */
router.get('/authors/pending', authenticate, authorize('admin'), adminController.getPendingAuthors);

/**
 * @swagger
 * /admin/authors/{id}/approve:
 *   put:
 *     summary: Approve an author application
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Author profile ID
 *     responses:
 *       200:
 *         description: Author approved — user role upgraded
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Author is not in pending status
 *       404:
 *         description: Author profile not found
 */
router.put('/authors/:id/approve', authenticate, authorize('admin'), (req, res, next) => adminController.approveAuthor(req, res, next));

/**
 * @swagger
 * /admin/authors/{id}/reject:
 *   put:
 *     summary: Reject an author application
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Author profile ID
 *     responses:
 *       200:
 *         description: Author rejected
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Author profile not found
 */
router.put('/authors/:id/reject', authenticate, authorize('admin'), (req, res, next) => adminController.rejectAuthor(req, res, next));
router.get('/authors/:id/manuscript', authenticate, authorize('admin'), (req, res, next) => adminController.viewManuscript(req, res, next));

/**
 * @swagger
 * /admin/reviews:
 *   get:
 *     summary: Get all reviews (admin moderation)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all reviews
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
 *       403:
 *         description: Forbidden — admin role required
 */
router.get('/reviews', authenticate, authorize('admin'), (req, res, next) => adminController.getAllReviews(req, res, next));

/**
 * @swagger
 * /admin/reviews/{id}:
 *   delete:
 *     summary: Delete a review
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Review ID
 *     responses:
 *       200:
 *         description: Review deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Review not found
 */
router.delete('/reviews/:id', authenticate, authorize('admin'), (req, res, next) => adminController.deleteReview(req, res, next));

/**
 * @swagger
 * /admin/reviews/{id}/toggle:
 *   put:
 *     summary: Toggle review approval status
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Review ID
 *     responses:
 *       200:
 *         description: Review approval toggled
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Rating'
 *       404:
 *         description: Review not found
 */
router.put('/reviews/:id/toggle', authenticate, authorize('admin'), (req, res, next) => adminController.toggleReviewApproval(req, res, next));

/**
 * @swagger
 * /admin/books/pending:
 *   get:
 *     summary: Get pending book submissions
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending book submissions
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden — admin role required
 */
router.get('/books/pending', authenticate, authorize('admin'), (req, res, next) => adminController.getPendingBooks(req, res, next));

/**
 * @swagger
 * /admin/books/{id}/approve:
 *   put:
 *     summary: Approve a book submission
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Book ID
 *     responses:
 *       200:
 *         description: Book approved — now visible to users
 *       400:
 *         description: Book is not in pending status
 *       404:
 *         description: Book not found
 */
router.put('/books/:id/approve', authenticate, authorize('admin'), (req, res, next) => adminController.approveBook(req, res, next));

/**
 * @swagger
 * /admin/books/{id}/reject:
 *   put:
 *     summary: Reject a book submission
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Book ID
 *     responses:
 *       200:
 *         description: Book rejected
 *       400:
 *         description: Book is not in pending status
 *       404:
 *         description: Book not found
 */
router.put('/books/:id/reject', authenticate, authorize('admin'), (req, res, next) => adminController.rejectBook(req, res, next));

// ═══════════════════════════════════════════════
//  User routes for author application
// ═══════════════════════════════════════════════

/**
 * @swagger
 * /admin/author/apply:
 *   post:
 *     summary: Apply to become an author
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               bio:
 *                 type: string
 *                 example: Award-winning science fiction writer with 10 years of experience.
 *               website:
 *                 type: string
 *                 example: https://vijay-writes.com
 *     responses:
 *       201:
 *         description: Application submitted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       401:
 *         description: Unauthorized
 *       409:
 *         description: Application already exists
 */
router.post('/author/apply', authenticate, upload.fields([{ name: 'photo', maxCount: 1 }, { name: 'manuscript', maxCount: 1 }]), (req, res, next) => adminController.applyAsAuthor(req, res, next));

/**
 * @swagger
 * /admin/author/application:
 *   get:
 *     summary: Get current user's author application status
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Author application details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       401:
 *         description: Unauthorized
 */
router.get('/author/application', authenticate, (req, res, next) => adminController.getAuthorApplication(req, res, next));

module.exports = router;
