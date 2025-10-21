const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/profile', userController.profile);
router.put('/profile', userController.updateProfile);

router.get('/', authorize('admin', 'supervisor'), userController.list);
router.get('/:id', authorize('admin', 'supervisor'), userController.getById);
router.post('/', authorize('admin'), userController.create);
router.put('/:id', authorize('admin'), userController.update);
router.delete('/:id', authorize('admin'), userController.delete);

module.exports = router;
