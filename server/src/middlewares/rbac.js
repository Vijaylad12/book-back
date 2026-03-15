const response = require('../utils/response');

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return response.error(res, 'Authentication required.', 401);
        }
        if (!roles.includes(req.user.role)) {
            return response.error(res, 'Access denied. Insufficient permissions.', 403);
        }
        next();
    };
};

module.exports = { authorize };
