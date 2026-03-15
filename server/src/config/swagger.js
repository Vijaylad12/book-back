const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Book Library API',
            version: '1.0.0',
            description:
                'RESTful API for the Book Library Management System — browse books, manage rentals, wishlists, ratings, and admin operations.',
            contact: { name: 'Book Library Team' },
        },
        servers: [
            {
                url: 'http://localhost:5000/api',
                description: 'Local development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Enter your JWT access token',
                },
            },
            schemas: {
                // ── Standard response envelopes ──────────────────────────
                SuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: { type: 'string', example: 'Success' },
                        data: { type: 'object' },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        message: { type: 'string', example: 'Error message' },
                        errors: { type: 'object', nullable: true },
                    },
                },
                PaginatedResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        data: { type: 'array', items: { type: 'object' } },
                        pagination: {
                            type: 'object',
                            properties: {
                                total: { type: 'integer' },
                                page: { type: 'integer' },
                                limit: { type: 'integer' },
                                totalPages: { type: 'integer' },
                            },
                        },
                    },
                },

                // ── Domain models ────────────────────────────────────────
                User: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        name: { type: 'string' },
                        email: { type: 'string', format: 'email' },
                        mobile: { type: 'string' },
                        role: { type: 'string', enum: ['user', 'author', 'admin'] },
                        is_verified: { type: 'boolean' },
                    },
                },
                Book: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        title: { type: 'string' },
                        author: { type: 'string' },
                        genre: { type: 'string' },
                        description: { type: 'string' },
                        isbn: { type: 'string' },
                        cover_image: { type: 'string' },
                        pdf_path: { type: 'string' },
                        available_copies: { type: 'integer' },
                        total_copies: { type: 'integer' },
                        avg_rating: { type: 'number', format: 'float' },
                        rating_count: { type: 'integer' },
                    },
                },
                Rental: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        user_id: { type: 'string', format: 'uuid' },
                        book_id: { type: 'string', format: 'uuid' },
                        status: {
                            type: 'string',
                            enum: ['pending', 'confirmed', 'dispatched', 'completed', 'return_initiated'],
                        },
                        created_at: { type: 'string', format: 'date-time' },
                        updated_at: { type: 'string', format: 'date-time' },
                    },
                },
                Rating: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer' },
                        user_id: { type: 'string', format: 'uuid' },
                        book_id: { type: 'string', format: 'uuid' },
                        stars: { type: 'integer', minimum: 1, maximum: 5 },
                        review_text: { type: 'string' },
                        is_approved: { type: 'boolean' },
                        created_at: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
        tags: [
            { name: 'Auth', description: 'Authentication & user profile' },
            { name: 'Books', description: 'Book catalogue CRUD' },
            { name: 'Rentals', description: 'Book rental lifecycle' },
            { name: 'Wishlist', description: 'User wishlist management' },
            { name: 'Ratings', description: 'Book ratings & reviews' },
            { name: 'Admin', description: 'Admin dashboard & author management' },
        ],
    },
    apis: ['./src/routes/*.routes.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
