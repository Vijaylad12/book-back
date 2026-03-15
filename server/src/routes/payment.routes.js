const express = require('express');
const { createCheckoutSession, syncSessionStatus } = require('../controllers/payment.controller');
const { authenticate } = require('../middlewares/auth');

const router = express.Router();

router.post('/create-checkout-session', authenticate, createCheckoutSession);
router.get('/sync-session', authenticate, syncSessionStatus);

module.exports = router;
