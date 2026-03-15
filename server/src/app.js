const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');
const swaggerUi = require('swagger-ui-express');
const env = require('./config/env');
const swaggerSpec = require('./config/swagger');
const errorHandler = require('./middlewares/errorHandler');

// Route imports
const authRoutes = require('./routes/auth.routes');
const bookRoutes = require('./routes/book.routes');
const rentalRoutes = require('./routes/rental.routes');
const wishlistRoutes = require('./routes/wishlist.routes');
const ratingRoutes = require('./routes/rating.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

// Middleware
app.use(cors({
    origin: env.nodeEnv === 'production' ? process.env.CLIENT_URL : 'http://localhost:3000',
    credentials: true,
}));
app.use(cookieParser());

// Stripe Webhook needs the raw body
app.use('/api/payment/webhook', express.raw({ type: 'application/json' }), require('./controllers/payment.controller').stripeWebhook);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger API docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Book Library API Docs',
}));

// Ensure upload directories exist
const uploadsDir = path.join(__dirname, '../uploads');
const dirsToCreate = [uploadsDir, path.join(uploadsDir, 'pdfs'), path.join(uploadsDir, 'images')];
dirsToCreate.forEach(dir => { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); });

// Serve static images (not PDFs — those go through auth)
app.use('/uploads/images', express.static(path.join(__dirname, '../uploads/images')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/rentals', rentalRoutes);
app.use('/api/wishlists', wishlistRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payment', require('./routes/payment.routes'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use(errorHandler);

// Start server
app.listen(env.port, () => {
    console.log(`\n🚀 Book Library API running on http://localhost:${env.port}`);
    console.log(`📖 Health check: http://localhost:${env.port}/api/health`);
    console.log(`📚 Swagger docs: http://localhost:${env.port}/api-docs`);
    console.log(`🔧 Environment: ${env.nodeEnv}\n`);
});

module.exports = app;

