const response = require('../utils/response');

const errorHandler = (err, req, res, next) => {
    console.error('[Error]', err.message);
    console.error(err.stack);

    if (err.name === 'ValidationError') {
        return response.error(res, err.message, 400);
    }

    if (err.code === 'ER_DUP_ENTRY') {
        return response.error(res, 'Duplicate entry. This record already exists.', 409);
    }

    if (err.code === 'ER_NO_REFERENCED_ROW' || err.code === 'ER_NO_REFERENCED_ROW_2') {
        return response.error(res, 'Referenced record not found.', 404);
    }

    return response.error(res, err.message || 'Internal Server Error', err.statusCode || 500);
};

module.exports = errorHandler;
