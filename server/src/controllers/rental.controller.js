const rentalService = require('../services/rental.service');
const response = require('../utils/response');

class RentalController {
    async requestRental(req, res, next) {
        try {
            const rental = await rentalService.requestRental(req.user.id, req.body.bookId);
            return response.success(res, rental, 'Rental requested.', 201);
        } catch (err) { next(err); }
    }

    async getUserRentals(req, res, next) {
        try {
            const rentals = await rentalService.getUserRentals(req.user.id);
            return response.success(res, rentals);
        } catch (err) { next(err); }
    }

    async cancelRental(req, res, next) {
        try {
            const rental = await rentalService.cancelRental(req.params.id, req.user.id);
            return response.success(res, rental, 'Rental cancelled.');
        } catch (err) { next(err); }
    }

    async initiateReturn(req, res, next) {
        try {
            const rental = await rentalService.initiateReturn(req.params.id, req.user.id);
            return response.success(res, rental, 'Return initiated.');
        } catch (err) { next(err); }
    }

    async confirmRental(req, res, next) {
        try {
            const rental = await rentalService.confirmRental(req.params.id);
            return response.success(res, rental, 'Rental confirmed.');
        } catch (err) { next(err); }
    }

    async dispatchRental(req, res, next) {
        try {
            const rental = await rentalService.dispatchRental(req.params.id, req.body.dueDate);
            return response.success(res, rental, 'Rental dispatched.');
        } catch (err) { next(err); }
    }

    async completeRental(req, res, next) {
        try {
            const rental = await rentalService.completeRental(req.params.id);
            return response.success(res, rental, 'Rental completed.');
        } catch (err) { next(err); }
    }

    async getAllRentals(req, res, next) {
        try {
            const rentals = await rentalService.getAllRentals();
            return response.success(res, rentals);
        } catch (err) { next(err); }
    }
}

module.exports = new RentalController();
