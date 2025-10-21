const { body, param, query } = require('express-validator');

const loginValidation = [
  body('identifier').notEmpty().withMessage('ID ou nome é obrigatório'),
  body('password').notEmpty().withMessage('Senha é obrigatória')
];

const registerValidation = [
  body('name').notEmpty().withMessage('Nome é obrigatório'),
  body('email').isEmail().withMessage('Email inválido'),
  body('password').isLength({ min: 6 }).withMessage('Senha deve ter no mínimo 6 caracteres'),
  body('role').optional().isIn(['admin', 'supervisor', 'comum']).withMessage('Role inválida')
];

const companyValidation = [
  body('name').notEmpty().withMessage('Nome da empresa é obrigatório'),
  body('cnpj').notEmpty().withMessage('CNPJ é obrigatório')
    .matches(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$|^\d{14}$/)
    .withMessage('CNPJ inválido')
];

const branchValidation = [
  body('name').notEmpty().withMessage('Nome da filial é obrigatório'),
  body('companyId').notEmpty().withMessage('ID da empresa é obrigatório')
];

const patrimonyValidation = [
  body('code').notEmpty().withMessage('Código é obrigatório'),
  body('name').notEmpty().withMessage('Nome é obrigatório'),
  body('value').isFloat({ min: 0 }).withMessage('Valor deve ser maior ou igual a zero'),
  body('companyId').notEmpty().withMessage('ID da empresa é obrigatório'),
  body('status').optional().isIn(['em_uso', 'disponivel', 'manutencao', 'baixado'])
    .withMessage('Status inválido')
];

const patrimonyMovementValidation = [
  body('type').isIn(['transferencia', 'manutencao', 'baixa', 'alocacao'])
    .withMessage('Tipo de movimentação inválido'),
  body('reason').optional().isString()
];

const productValidation = [
  body('code').notEmpty().withMessage('Código é obrigatório'),
  body('name').notEmpty().withMessage('Nome é obrigatório'),
  body('companyId').notEmpty().withMessage('ID da empresa é obrigatório'),
  body('unit').optional().isString()
];

const stockMovementValidation = [
  body('productId').notEmpty().withMessage('ID do produto é obrigatório'),
  body('type').isIn(['entrada', 'saida', 'ajuste', 'transferencia'])
    .withMessage('Tipo de movimentação inválido'),
  body('quantity').isFloat({ min: 0.001 }).withMessage('Quantidade deve ser maior que zero')
];

const supplierValidation = [
  body('name').notEmpty().withMessage('Nome do fornecedor é obrigatório'),
  body('companyId').notEmpty().withMessage('ID da empresa é obrigatório')
];

const clientValidation = [
  body('name').notEmpty().withMessage('Nome do cliente é obrigatório'),
  body('companyId').notEmpty().withMessage('ID da empresa é obrigatório')
];

const categoryValidation = [
  body('name').notEmpty().withMessage('Nome da categoria é obrigatório'),
  body('type').isIn(['patrimony', 'product']).withMessage('Tipo de categoria inválido'),
  body('companyId').notEmpty().withMessage('ID da empresa é obrigatório')
];

module.exports = {
  loginValidation,
  registerValidation,
  companyValidation,
  branchValidation,
  patrimonyValidation,
  patrimonyMovementValidation,
  productValidation,
  stockMovementValidation,
  supplierValidation,
  clientValidation,
  categoryValidation
};
