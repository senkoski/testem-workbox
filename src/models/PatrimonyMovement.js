const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PatrimonyMovement = sequelize.define('PatrimonyMovement', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  patrimonyId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'patrimony_id'
  },
  type: {
    type: DataTypes.ENUM('transferencia', 'manutencao', 'baixa', 'alocacao'),
    allowNull: false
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
  fromLocation: {
    type: DataTypes.STRING(200),
    allowNull: true,
    field: 'from_location'
  },
  toLocation: {
    type: DataTypes.STRING(200),
    allowNull: true,
    field: 'to_location'
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id'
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
  tableName: 'patrimony_movements'
});

module.exports = PatrimonyMovement;
