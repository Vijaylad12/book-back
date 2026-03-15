const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const rentalRepository = require('../repositories/rental.repository');
const bookRepository = require('../repositories/book.repository');
const env = require('../config/env');

const RENTAL_PRICE_CENTS = 100; // $1.00 USD

exports.createCheckoutSession = async (req, res, next) => {
    try {
        const { bookId } = req.body;
        const userId = req.user.id;

        const book = await bookRepository.findById(bookId);
        if (!book) throw Object.assign(new Error('Book not found.'), { statusCode: 404 });
        if (book.available_copies <= 0) throw Object.assign(new Error('No copies available for rental.'), { statusCode: 400 });

        const hasActive = await rentalRepository.hasActiveRental(userId, bookId);
        if (hasActive) throw Object.assign(new Error('You already have an active rental for this book.'), { statusCode: 400 });

        const rental = await rentalRepository.createPending(userId, bookId);

        // process.env.CLIENT_URL might be undefined in dev, force a valid scheme
        let clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
        if (!clientUrl.startsWith('http')) {
            clientUrl = `http://${clientUrl}`;
        }
        const domain = env.nodeEnv === 'production' ? clientUrl : 'http://localhost:3000';

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: `Rent Book: ${book.title}`,
                            description: 'Standard 14-day rental',
                        },
                        unit_amount: RENTAL_PRICE_CENTS,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            client_reference_id: rental.id.toString(),
            success_url: `${domain}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${domain}/payment-cancel`,
        });

        await rentalRepository.updateStripeSession(rental.id, session.id);

        res.status(200).json({ id: session.id, url: session.url });
    } catch (error) {
        next(error);
    }
};

exports.stripeWebhook = async (req, res) => {
    const payload = req.body;
    const sig = req.headers['stripe-signature'];

    let event;
    try {
        event = stripe.webhooks.constructEvent(payload, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        const rentalId = session.client_reference_id;
        
        if (rentalId) {
            await rentalRepository.updatePaymentSuccess(rentalId, session.id);
            console.log(`[Stripe] Payment Success for Rental ID ${rentalId}`);
        }
    }

    res.status(200).json({ received: true });
};

exports.syncSessionStatus = async (req, res) => {
    try {
        const { session_id } = req.query;
        if (!session_id) return res.status(400).json({ message: 'Session ID required' });

        // Retrieve the session securely from Stripe
        const session = await stripe.checkout.sessions.retrieve(session_id);
        
        if (session.payment_status === 'paid') {
            const rentalId = session.client_reference_id;
            if (rentalId) {
                await rentalRepository.updatePaymentSuccess(rentalId, session.id);
                return res.status(200).json({ message: 'Sync successful', status: 'paid' });
            }
        }
        res.status(200).json({ message: 'Sync complete', status: session.payment_status });
    } catch (err) {
        console.error("Manual sync failed:", err.message);
        res.status(500).json({ message: 'Failed to sync status' });
    }
};
