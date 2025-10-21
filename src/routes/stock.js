const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');
const { authenticate, authorize } = require('../middleware/auth');
const { productValidation, stockMovementValidation, categoryValidation } = require('../utils/validators');
const { validate } = require('../middleware/validation');

router.use(authenticate);

router.get('/categories', stockController.listCategories);
router.post('/categories', authorize('admin', 'supervisor'), validate(categoryValidation), stockController.createCategory);

router.get('/low-stock', stockController.getLowStock);

router.post('/entry', authorize('admin', 'supervisor'), validate(stockMovementValidation), stockController.addEntry);
router.post('/exit', authorize('admin', 'supervisor'), validate(stockMovementValidation), stockController.addExit);
router.post('/adjustment', authorize('admin', 'supervisor'), validate(stockMovementValidation), stockController.addAdjustment);

router.get('/movements/:id', stockController.getMovements);

router.get('/', stockController.listProducts);
router.get('/:id', stockController.getProductById);
router.post('/', authorize('admin', 'supervisor'), validate(productValidation), stockController.createProduct);
router.put('/:id', authorize('admin', 'supervisor'), stockController.updateProduct);

module.exports = router;
