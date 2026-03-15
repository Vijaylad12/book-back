const jwt = require('jsonwebtoken');
const env = require('../config/env');

const generateToken = (payload) => {
    return jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn });
};

const generateRefreshToken = (payload) => {
    return jwt.sign(payload, env.jwt.refreshSecret, { expiresIn: '30d' });
};

const verifyToken = (token) => {
    try {
        return jwt.verify(token, env.jwt.secret);
    } catch (error) {
        return null;
    }
};

const verifyRefreshToken = (token) => {
    try {
        return jwt.verify(token, env.jwt.refreshSecret);
    } catch (error) {
        return null;
    }
};

module.exports = { generateToken, generateRefreshToken, verifyToken, verifyRefreshToken };
