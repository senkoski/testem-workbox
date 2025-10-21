const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { loginValidation, registerValidation } = require('../utils/validators');
const { validate } = require('../middleware/validation');

router.post('/login', validate(loginValidation), authController.login);
router.post('/register', validate(registerValidation), authController.register);

router.get('/me', authenticate, authController.me);
router.post('/logout', authenticate, authController.logout);

module.exports = router;
