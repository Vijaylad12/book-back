const { verifyToken } = require('../utils/jwt');
const response = require('../utils/response');

const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return response.error(res, 'Access denied. No token provided.', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    if (!decoded) {
        return response.error(res, 'Invalid or expired token.', 401);
    }

    req.user = decoded;
    next();
};

const optionalAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        const decoded = verifyToken(token);
        if (decoded) req.user = decoded;
    }
    next();
};

module.exports = { authenticate, optionalAuth };
