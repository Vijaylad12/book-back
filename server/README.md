# Book Library - Backend API

The server-side component of the Book Library Management System, powered by Node.js and Express.

## 🚀 Features
- **Authentication**: JWT-based auth with Access & Refresh tokens.
- **Role-Based Access Control**: Admin and Author roles.
- **Book Management**: CRUD operations, PDF streaming, and image handling.
- **Rental System**: Stripe integration for payments and rental tracking.
- **Reviews & Ratings**: User feedback system for books.
- **Admin Dashboard**: Analytics and oversight.
- **API Documentation**: Built-in Swagger UI.

## 🛠️ Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL (using `mysql2` & `pool`)
- **Payments**: Stripe SDK
- **Email**: Nodemailer
- **Docs**: Swagger / OpenAPI

## 📂 Project Structure
```bash
server/
├── src/
│   ├── app.js         # Entry point
│   ├── config/        # Environment and DB config
│   ├── controllers/   # Request handlers
│   ├── routes/        # API endpoints
│   ├── services/      # Business logic
│   ├── repositories/  # Database interactions
│   ├── middlewares/   # Auth, RBAC, Uploads, Errors
│   └── utils/         # Helpers (Response, Email)
└── uploads/           # Static file storage (PDFs, Images)
```

## ⚙️ Getting Started

### 1. Requirements
- Node.js (v18+)
- MySQL Server

### 2. Installation
```bash
cd server
npm install
```

### 3. Environment Setup
Create a `.env` file in the `server/` root:
```env
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=book_library

# JWT
JWT_SECRET=your_access_secret
REFRESH_TOKEN_SECRET=your_refresh_secret

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### 4. Running the Server
```bash
# Development (with watch mode)
npm run dev

# Production
npm start
```

## 📖 API Documentation
Once the server is running, visit:
`http://localhost:5000/api-docs`
