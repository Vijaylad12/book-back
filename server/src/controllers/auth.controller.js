const authService = require('../services/auth.service');
const response = require('../utils/response');
const env = require('../config/env');

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    path: '/api/auth',
};

class AuthController {
    async register(req, res, next) {
        try {
            const result = await authService.register(req.body);
            return response.success(res, result, 'Registration successful.', 201);
        } catch (err) { next(err); }
    }

    async verifyOTP(req, res, next) {
        try {
            const result = await authService.verifyOTP(req.body);
            return response.success(res, result, 'OTP verified.');
        } catch (err) { next(err); }
    }

    async login(req, res, next) {
        try {
            const result = await authService.login(req.body);

            // Set refresh token as HTTP-only secure cookie
            res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);

            // Return only access token and user info in response body
            return response.success(res, {
                accessToken: result.accessToken,
                user: result.user,
            }, 'Login successful.');
        } catch (err) { next(err); }
    }

    async refreshToken(req, res, next) {
        try {
            // Read refresh token from cookie instead of request body
            const token = req.cookies?.refreshToken;
            const result = await authService.refreshToken(token);

            // Set new refresh token cookie (rotation)
            res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);

            return response.success(res, {
                accessToken: result.accessToken,
            }, 'Token refreshed.');
        } catch (err) { next(err); }
    }

    async logout(req, res, next) {
        try {
            const token = req.cookies?.refreshToken;
            if (token) {
                await authService.logout(token);
            }
            // Clear the refresh token cookie
            res.clearCookie('refreshToken', {
                httpOnly: true,
                secure: env.nodeEnv === 'production',
                sameSite: 'strict',
                path: '/api/auth',
            });
            return response.success(res, null, 'Logged out successfully.');
        } catch (err) { next(err); }
    }

    async getProfile(req, res, next) {
        try {
            const user = await authService.getProfile(req.user.id);
            return response.success(res, user, 'Profile retrieved.');
        } catch (err) { next(err); }
    }

    async updateProfile(req, res, next) {
        try {
            const data = { name: req.body.name };
            if (req.file) {
                data.photoUrl = `uploads/images/${req.file.filename}`;
            }
            const result = await authService.updateProfile(req.user.id, data);
            return response.success(res, result, 'Profile updated successfully.');
        } catch (err) { next(err); }
    }
}

module.exports = new AuthController();
