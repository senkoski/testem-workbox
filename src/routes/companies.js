const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const { authenticate, authorize } = require('../middleware/auth');
const { companyValidation, branchValidation } = require('../utils/validators');
const { validate } = require('../middleware/validation');

router.use(authenticate);

router.get('/', authorize('admin', 'supervisor'), companyController.list);
router.get('/:id', authorize('admin', 'supervisor'), companyController.getById);
router.post('/', authorize('admin'), validate(companyValidation), companyController.create);
router.put('/:id', authorize('admin'), validate(companyValidation), companyController.update);
router.delete('/:id', authorize('admin'), companyController.delete);

router.get('/:id/branches', companyController.listBranches);
router.post('/:id/branches', authorize('admin'), validate(branchValidation), companyController.createBranch);
router.put('/:id/branches/:branchId', authorize('admin'), companyController.updateBranch);
router.delete('/:id/branches/:branchId', authorize('admin'), companyController.deleteBranch);

module.exports = router;
