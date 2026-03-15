const adminService = require('../services/admin.service');
const response = require('../utils/response');

class AdminController {
    async getAnalytics(req, res, next) {
        try {
            const analytics = await adminService.getAnalytics();
            return response.success(res, analytics);
        } catch (err) { next(err); }
    }

    async getPendingAuthors(req, res, next) {
        try {
            const authors = await adminService.getPendingAuthors();
            return response.success(res, authors);
        } catch (err) { next(err); }
    }

    async approveAuthor(req, res, next) {
        try {
            const result = await adminService.approveAuthor(req.params.id);
            return response.success(res, result);
        } catch (err) { next(err); }
    }

    async rejectAuthor(req, res, next) {
        try {
            const result = await adminService.rejectAuthor(req.params.id);
            return response.success(res, result);
        } catch (err) { next(err); }
    }

    async viewManuscript(req, res, next) {
        try {
            const path = require('path');
            const manuscriptPath = await adminService.getManuscriptPath(req.params.id);
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'inline');
            res.sendFile(path.resolve(manuscriptPath));
        } catch (err) { next(err); }
    }

    async applyAsAuthor(req, res, next) {
        try {
            const data = { ...req.body };
            if (req.files?.photo) {
                data.photoUrl = `uploads/images/${req.files.photo[0].filename}`;
            }
            if (req.files?.manuscript) {
                data.manuscriptUrl = `uploads/pdfs/${req.files.manuscript[0].filename}`;
            }
            const result = await adminService.applyAsAuthor(req.user.id, data);
            return response.success(res, result, 'Application submitted.', 201);
        } catch (err) { next(err); }
    }

    async getAuthorApplication(req, res, next) {
        try {
            const profile = await adminService.getAuthorApplication(req.user.id);
            return response.success(res, profile);
        } catch (err) { next(err); }
    }

    async getAllReviews(req, res, next) {
        try {
            const reviews = await adminService.getAllReviews();
            return response.success(res, reviews);
        } catch (err) { next(err); }
    }

    async deleteReview(req, res, next) {
        try {
            const result = await adminService.deleteReview(req.params.id);
            return response.success(res, result);
        } catch (err) { next(err); }
    }

    async toggleReviewApproval(req, res, next) {
        try {
            const result = await adminService.toggleReviewApproval(req.params.id);
            return response.success(res, result);
        } catch (err) { next(err); }
    }

    async getPendingBooks(req, res, next) {
        try {
            const books = await adminService.getPendingBooks();
            return response.success(res, books);
        } catch (err) { next(err); }
    }

    async approveBook(req, res, next) {
        try {
            const result = await adminService.approveBook(req.params.id);
            return response.success(res, result);
        } catch (err) { next(err); }
    }

    async rejectBook(req, res, next) {
        try {
            const result = await adminService.rejectBook(req.params.id);
            return response.success(res, result);
        } catch (err) { next(err); }
    }
}

module.exports = new AdminController();
