const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/dashboard', reportController.dashboard);

router.get('/patrimony', reportController.patrimonyReport);
router.get('/stock', reportController.stockReport);
router.get('/movements', reportController.movementReport);

module.exports = router;
