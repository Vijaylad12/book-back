const bcrypt = require('bcrypt');
const authRepository = require('../repositories/auth.repository');
const { generateToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { generateOTP, isOTPExpired } = require('../utils/otp');
const { sendOTPEmail } = require('../utils/email');
const env = require('../config/env');

class AuthService {
    async register({ name, email, mobile, password }) {
        if (!email && !mobile) {
            throw Object.assign(new Error('Email or mobile number is required.'), { statusCode: 400 });
        }

        if (email) {
            const existing = await authRepository.findUserByEmail(email);
            if (existing) throw Object.assign(new Error('Email already registered.'), { statusCode: 409 });
        }

        if (mobile) {
            const existing = await authRepository.findUserByMobile(mobile);
            if (existing) throw Object.assign(new Error('Mobile number already registered.'), { statusCode: 409 });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await authRepository.createUser({ name, email, mobile, passwordHash });

        // Generate and send OTP
        const otp = generateOTP();
        const expiresAt = new Date(Date.now() + env.otp.expiryMinutes * 60 * 1000);
        await authRepository.saveOTP(user.id, otp, expiresAt);

        if (email) {
            await sendOTPEmail(email, otp);
        } else {
            console.log(`[OTP] SMS OTP for ${mobile}: ${otp}`);
        }

        return { user, message: 'Registration successful. Please verify your account with the OTP sent.' };
    }

    async verifyOTP({ email, mobile, otp }) {
        let user;
        if (email) {
            user = await authRepository.findUserByEmail(email);
        } else if (mobile) {
            user = await authRepository.findUserByMobile(mobile);
        }

        if (!user) throw Object.assign(new Error('User not found.'), { statusCode: 404 });

        const otpRecord = await authRepository.getLatestOTP(user.id);
        if (!otpRecord) throw Object.assign(new Error('No OTP found. Please request a new one.'), { statusCode: 400 });
        if (isOTPExpired(otpRecord.expires_at)) throw Object.assign(new Error('OTP has expired. Please request a new one.'), { statusCode: 400 });
        if (otpRecord.otp_code !== otp) throw Object.assign(new Error('Invalid OTP.'), { statusCode: 400 });

        await authRepository.markOTPUsed(otpRecord.id);
        await authRepository.verifyUser(user.id);

        return { message: 'Account verified successfully.' };
    }

    async login({ email, mobile, password }) {
        let user;
        if (email) {
            user = await authRepository.findUserByEmail(email);
        } else if (mobile) {
            user = await authRepository.findUserByMobile(mobile);
        }

        if (!user) throw Object.assign(new Error('Invalid credentials.'), { statusCode: 401 });
        if (!user.is_verified) throw Object.assign(new Error('Account not verified. Please verify your OTP first.'), { statusCode: 403 });

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) throw Object.assign(new Error('Invalid credentials.'), { statusCode: 401 });

        const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
        const accessToken = generateToken(payload);
        const refreshToken = generateRefreshToken(payload);

        const refreshExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        await authRepository.saveRefreshToken(user.id, refreshToken, refreshExpiresAt);

        return {
            accessToken,
            refreshToken,
            user: { id: user.id, name: user.name, email: user.email, mobile: user.mobile, role: user.role, photo_url: user.photo_url || user.avatar_url },
        };
    }

    async refreshToken(token) {
        if (!token) throw Object.assign(new Error('Refresh token required.'), { statusCode: 400 });

        const stored = await authRepository.findRefreshToken(token);
        if (!stored) throw Object.assign(new Error('Invalid refresh token.'), { statusCode: 401 });

        const decoded = verifyRefreshToken(token);
        if (!decoded) {
            await authRepository.deleteRefreshToken(token);
            throw Object.assign(new Error('Expired refresh token.'), { statusCode: 401 });
        }

        await authRepository.deleteRefreshToken(token);

        const user = await authRepository.findUserById(decoded.id);
        if (!user) throw Object.assign(new Error('User not found.'), { statusCode: 404 });

        const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
        const newAccessToken = generateToken(payload);
        const newRefreshToken = generateRefreshToken(payload);

        const refreshExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        await authRepository.saveRefreshToken(user.id, newRefreshToken, refreshExpiresAt);

        return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    }

    async getProfile(userId) {
        const user = await authRepository.findUserById(userId);
        if (!user) throw Object.assign(new Error('User not found.'), { statusCode: 404 });
        return user;
    }

    async updateProfile(userId, { name, photoUrl }) {
        const user = await authRepository.findUserById(userId);
        if (!user) throw Object.assign(new Error('User not found.'), { statusCode: 404 });

        await authRepository.updateUserProfile(userId, { name, photoUrl });
        return await authRepository.findUserById(userId);
    }

    async logout(refreshToken) {
        if (refreshToken) {
            await authRepository.deleteRefreshToken(refreshToken);
        }
    }
}

module.exports = new AuthService();
