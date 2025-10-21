const express = require('express');
const router = express.Router();
const partnerController = require('../controllers/partnerController');
const { authenticate, authorize } = require('../middleware/auth');
const { supplierValidation, clientValidation } = require('../utils/validators');
const { validate } = require('../middleware/validation');

router.use(authenticate);

router.get('/suppliers', partnerController.listSuppliers);
router.get('/suppliers/:id', partnerController.getSupplierById);
router.post('/suppliers', authorize('admin', 'supervisor'), validate(supplierValidation), partnerController.createSupplier);
router.put('/suppliers/:id', authorize('admin', 'supervisor'), partnerController.updateSupplier);
router.delete('/suppliers/:id', authorize('admin'), partnerController.deleteSupplier);

router.get('/clients', partnerController.listClients);
router.get('/clients/:id', partnerController.getClientById);
router.post('/clients', authorize('admin', 'supervisor'), validate(clientValidation), partnerController.createClient);
router.put('/clients/:id', authorize('admin', 'supervisor'), partnerController.updateClient);
router.delete('/clients/:id', authorize('admin'), partnerController.deleteClient);

module.exports = router;
