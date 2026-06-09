const express = require('express');
const router = express.Router();
const salesController = require('../controllers/salesController');
const authMiddleware = require('../middlewares/authMiddleware');

// POS Checkout route protected by authentication middleware
router.post('/checkout', authMiddleware, salesController.processSale);

module.exports = router;
