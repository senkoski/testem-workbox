const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const StockMovement = sequelize.define('StockMovement', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  productId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'product_id'
  },
  type: {
    type: DataTypes.ENUM('entrada', 'saida', 'ajuste', 'transferencia'),
    allowNull: false
  },
  quantity: {
    type: DataTypes.DECIMAL(15, 3),
    allowNull: false
  },
  unitCost: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: true,
    field: 'unit_cost'
  },
  totalCost: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: true,
    field: 'total_cost'
  },
  branchId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'branch_id'
  },
  fromBranchId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'from_branch_id'
  },
  toBranchId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'to_branch_id'
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id'
  },
  invoiceId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'invoice_id'
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'stock_movements'
});

module.exports = StockMovement;
