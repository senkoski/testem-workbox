const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Invoice = sequelize.define('Invoice', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  number: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  series: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  type: {
    type: DataTypes.ENUM('entrada', 'saida'),
    allowNull: false
  },
  issueDate: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'issue_date'
  },
  supplierId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'supplier_id'
  },
  clientId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'client_id'
  },
  companyId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'company_id'
  },
  branchId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'branch_id'
  },
  totalValue: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    defaultValue: 0,
    field: 'total_value'
  },
  xmlFile: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'xml_file'
  },
  xmlData: {
    type: DataTypes.JSONB,
    allowNull: true,
    field: 'xml_data'
  },
  accessKey: {
    type: DataTypes.STRING(44),
    allowNull: true,
    unique: true,
    field: 'access_key'
  },
  status: {
    type: DataTypes.ENUM('pendente', 'processada', 'cancelada'),
    defaultValue: 'pendente'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  deletedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'deleted_at'
  }
}, {
  tableName: 'invoices',
  paranoid: true
});

module.exports = Invoice;
