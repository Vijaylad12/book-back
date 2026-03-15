const crypto = require('crypto');

const generateOTP = () => {
    return crypto.randomInt(100000, 999999).toString();
};

const isOTPExpired = (expiresAt) => {
    return new Date() > new Date(expiresAt);
};

module.exports = { generateOTP, isOTPExpired };
