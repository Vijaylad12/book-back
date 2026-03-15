const rentalRepository = require('../repositories/rental.repository');
const bookRepository = require('../repositories/book.repository');
const { sendRentalEmail } = require('../utils/email');

class RentalService {
    async requestRental(userId, bookId) {
        const book = await bookRepository.findById(bookId);
        if (!book) throw Object.assign(new Error('Book not found.'), { statusCode: 404 });
        if (book.available_copies <= 0) throw Object.assign(new Error('No copies available for rental.'), { statusCode: 400 });

        const hasActive = await rentalRepository.hasActiveRental(userId, bookId);
        if (hasActive) throw Object.assign(new Error('You already have an active rental for this book.'), { statusCode: 400 });

        const rental = await rentalRepository.create(userId, bookId);
        return rental;
    }

    async getUserRentals(userId) {
        return rentalRepository.findByUser(userId);
    }

    async cancelRental(rentalId, userId) {
        const rental = await rentalRepository.findById(rentalId);
        if (!rental) throw Object.assign(new Error('Rental not found.'), { statusCode: 404 });
        if (rental.user_id !== userId) throw Object.assign(new Error('Unauthorized.'), { statusCode: 403 });
        if (rental.status !== 'pending_payment') throw Object.assign(new Error('Can only cancel pending payments.'), { statusCode: 400 });

        // Note: For pending rentals we didn't decrement available_copies yet, so no need to increment it back
        const updated = await rentalRepository.updateStatus(rentalId, 'cancelled', { 
            payment_status: 'failed', 
            returned_at: new Date() 
        });
        return updated;
    }

    async initiateReturn(rentalId, userId) {
        const rental = await rentalRepository.findById(rentalId);
        if (!rental) throw Object.assign(new Error('Rental not found.'), { statusCode: 404 });
        if (rental.user_id !== userId) throw Object.assign(new Error('Unauthorized.'), { statusCode: 403 });
        if (rental.status !== 'dispatched') throw Object.assign(new Error('Can only return dispatched books.'), { statusCode: 400 });

        const updated = await rentalRepository.updateStatus(rentalId, 'return_initiated', { return_initiated_at: new Date() });
        sendRentalEmail(rental.user_email, rental.book_title, 'return_initiated').catch(err => console.error('[Email] return_initiated failed:', err));
        return updated;
    }

    async confirmRental(rentalId) {
        const rental = await rentalRepository.findById(rentalId);
        if (!rental) throw Object.assign(new Error('Rental not found.'), { statusCode: 404 });
        if (rental.status !== 'requested') throw Object.assign(new Error('Can only confirm requested rentals.'), { statusCode: 400 });

        const updated = await rentalRepository.updateStatus(rentalId, 'confirmed', { confirmed_at: new Date() });
        sendRentalEmail(rental.user_email, rental.book_title, 'confirmed').catch(err => console.error('[Email] confirmed failed:', err));
        return updated;
    }

    async dispatchRental(rentalId, dueDate) {
        const rental = await rentalRepository.findById(rentalId);
        if (!rental) throw Object.assign(new Error('Rental not found.'), { statusCode: 404 });
        if (rental.status !== 'confirmed') throw Object.assign(new Error('Can only dispatch confirmed rentals.'), { statusCode: 400 });

        // Validate or default the due date
        let resolvedDueDate;
        if (dueDate) {
            resolvedDueDate = new Date(dueDate);
            if (isNaN(resolvedDueDate.getTime())) throw Object.assign(new Error('Invalid due date.'), { statusCode: 400 });
            if (resolvedDueDate <= new Date()) throw Object.assign(new Error('Due date must be in the future.'), { statusCode: 400 });
        } else {
            // Default: 14 days from today
            resolvedDueDate = new Date();
            resolvedDueDate.setDate(resolvedDueDate.getDate() + 14);
        }

        // Decrement available copies
        const book = await bookRepository.findById(rental.book_id);
        await bookRepository.update(rental.book_id, { availableCopies: book.available_copies - 1 });

        const updated = await rentalRepository.updateStatus(rentalId, 'dispatched', { dispatched_at: new Date(), due_date: resolvedDueDate });
        sendRentalEmail(rental.user_email, rental.book_title, 'dispatched').catch(err => console.error('[Email] dispatched failed:', err));
        return updated;
    }

    async completeRental(rentalId) {
        const rental = await rentalRepository.findById(rentalId);
        if (!rental) throw Object.assign(new Error('Rental not found.'), { statusCode: 404 });
        if (rental.status !== 'return_initiated') throw Object.assign(new Error('Can only complete returned rentals.'), { statusCode: 400 });

        // Increment available copies and rental count
        const book = await bookRepository.findById(rental.book_id);
        await bookRepository.update(rental.book_id, { availableCopies: book.available_copies + 1 });

        const updated = await rentalRepository.updateStatus(rentalId, 'completed', { completed_at: new Date(), returned_at: new Date() });
        sendRentalEmail(rental.user_email, rental.book_title, 'completed').catch(err => console.error('[Email] completed failed:', err));
        return updated;
    }

    async getAllRentals() {
        return rentalRepository.findAll();
    }
}

module.exports = new RentalService();
