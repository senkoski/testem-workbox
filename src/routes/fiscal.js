const express = require('express');
const router = express.Router();
const fiscalController = require('../controllers/fiscalController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadInvoice } = require('../middleware/upload');

router.use(authenticate);

router.post('/import', authorize('admin', 'supervisor'), uploadInvoice, fiscalController.import);

router.get('/:id/xml', fiscalController.getXmlData);

router.get('/', fiscalController.listInvoices);
router.get('/:id', fiscalController.getById);
router.delete('/:id', authorize('admin'), fiscalController.delete);

module.exports = router;
