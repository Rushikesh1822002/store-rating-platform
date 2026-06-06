const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateRegister, validateChangePassword } = require('../middleware/validationMiddleware');

// Public routes
router.post('/register', validateRegister, authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);

// Protected routes
router.put('/change-password', authenticate, validateChangePassword, authController.changePassword);

module.exports = router;
