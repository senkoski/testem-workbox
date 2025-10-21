const express = require('express');
const router = express.Router();
const patrimonyController = require('../controllers/patrimonyController');
const { authenticate, authorize } = require('../middleware/auth');
const { patrimonyValidation, patrimonyMovementValidation, categoryValidation } = require('../utils/validators');
const { validate } = require('../middleware/validation');

router.use(authenticate);

router.get('/categories', patrimonyController.listCategories);
router.post('/categories', authorize('admin', 'supervisor'), validate(categoryValidation), patrimonyController.createCategory);

router.get('/qr-code/:code', patrimonyController.getByQRCode);

router.get('/:id/qr-code', patrimonyController.generateQRCode);

router.post('/:id/movement', authorize('admin', 'supervisor'), validate(patrimonyMovementValidation), patrimonyController.createMovement);

router.get('/', patrimonyController.list);
router.get('/:id', patrimonyController.getById);
router.post('/', authorize('admin', 'supervisor'), validate(patrimonyValidation), patrimonyController.create);
router.put('/:id', authorize('admin', 'supervisor'), patrimonyController.update);
router.delete('/:id', authorize('admin'), patrimonyController.delete);

module.exports = router;
