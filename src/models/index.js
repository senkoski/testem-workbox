const { sequelize } = require('../config/database');
const User = require('./User');
const Company = require('./Company');
const Branch = require('./Branch');
const Category = require('./Category');
const Patrimony = require('./Patrimony');
const PatrimonyMovement = require('./PatrimonyMovement');
const Product = require('./Product');
const StockMovement = require('./StockMovement');
const Supplier = require('./Supplier');
const Client = require('./Client');
const Invoice = require('./Invoice');



Company.hasMany(Branch, { foreignKey: 'companyId', as: 'branches' });
Branch.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Company.hasMany(User, { foreignKey: 'companyId', as: 'users' });
User.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Branch.hasMany(User, { foreignKey: 'branchId', as: 'users' });
User.belongsTo(Branch, { foreignKey: 'branchId', as: 'branch' });

Company.hasMany(Category, { foreignKey: 'companyId', as: 'categories' });
Category.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Category.hasMany(Patrimony, { foreignKey: 'categoryId', as: 'patrimonies' });
Patrimony.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

Company.hasMany(Patrimony, { foreignKey: 'companyId', as: 'patrimonies' });
Patrimony.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Branch.hasMany(Patrimony, { foreignKey: 'branchId', as: 'patrimonies' });
Patrimony.belongsTo(Branch, { foreignKey: 'branchId', as: 'branch' });

Patrimony.hasMany(PatrimonyMovement, { foreignKey: 'patrimonyId', as: 'movements' });
PatrimonyMovement.belongsTo(Patrimony, { foreignKey: 'patrimonyId', as: 'patrimony' });

User.hasMany(PatrimonyMovement, { foreignKey: 'userId', as: 'patrimonyMovements' });
PatrimonyMovement.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Branch.hasMany(PatrimonyMovement, { foreignKey: 'fromBranchId', as: 'movementsFrom' });
Branch.hasMany(PatrimonyMovement, { foreignKey: 'toBranchId', as: 'movementsTo' });
PatrimonyMovement.belongsTo(Branch, { foreignKey: 'fromBranchId', as: 'fromBranch' });
PatrimonyMovement.belongsTo(Branch, { foreignKey: 'toBranchId', as: 'toBranch' });

Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

Company.hasMany(Product, { foreignKey: 'companyId', as: 'products' });
Product.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Branch.hasMany(Product, { foreignKey: 'branchId', as: 'products' });
Product.belongsTo(Branch, { foreignKey: 'branchId', as: 'branch' });

Product.hasMany(StockMovement, { foreignKey: 'productId', as: 'movements' });
StockMovement.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

User.hasMany(StockMovement, { foreignKey: 'userId', as: 'stockMovements' });
StockMovement.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Branch.hasMany(StockMovement, { foreignKey: 'branchId', as: 'stockMovements' });
StockMovement.belongsTo(Branch, { foreignKey: 'branchId', as: 'branch' });

Branch.hasMany(StockMovement, { foreignKey: 'fromBranchId', as: 'stockMovementsFrom' });
Branch.hasMany(StockMovement, { foreignKey: 'toBranchId', as: 'stockMovementsTo' });
StockMovement.belongsTo(Branch, { foreignKey: 'fromBranchId', as: 'fromBranch' });
StockMovement.belongsTo(Branch, { foreignKey: 'toBranchId', as: 'toBranch' });

Company.hasMany(Supplier, { foreignKey: 'companyId', as: 'suppliers' });
Supplier.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Company.hasMany(Client, { foreignKey: 'companyId', as: 'clients' });
Client.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Company.hasMany(Invoice, { foreignKey: 'companyId', as: 'invoices' });
Invoice.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Branch.hasMany(Invoice, { foreignKey: 'branchId', as: 'invoices' });
Invoice.belongsTo(Branch, { foreignKey: 'branchId', as: 'branch' });

Supplier.hasMany(Invoice, { foreignKey: 'supplierId', as: 'invoices' });
Invoice.belongsTo(Supplier, { foreignKey: 'supplierId', as: 'supplier' });

Client.hasMany(Invoice, { foreignKey: 'clientId', as: 'invoices' });
Invoice.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });

Invoice.hasMany(StockMovement, { foreignKey: 'invoiceId', as: 'stockMovements' });
StockMovement.belongsTo(Invoice, { foreignKey: 'invoiceId', as: 'invoice' });

module.exports = {
  sequelize,
  User,
  Company,
  Branch,
  Category,
  Patrimony,
  PatrimonyMovement,
  Product,
  StockMovement,
  Supplier,
  Client,
  Invoice
};
