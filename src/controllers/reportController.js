const { 
  Patrimony, 
  Product, 
  Invoice, 
  PatrimonyMovement, 
  StockMovement,
  Company,
  Branch
} = require('../models');
const { handleError } = require('../utils/helpers');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

class ReportController {
  async dashboard(req, res) {
    try {
      const companyId = req.user.companyId;

      const totalPatrimonies = await Patrimony.count({
        where: { companyId }
      });

      const patrimonyValue = await Patrimony.sum('value', {
        where: { companyId }
      });


      const patrimoniesByStatus = await Patrimony.findAll({
        where: { companyId },
        attributes: [
          'status',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['status'],
        raw: true
      });


      const totalProducts = await Product.count({
        where: { companyId }
      });

      const lowStockProducts = await Product.count({
        where: {
          companyId,
          [Op.and]: sequelize.where(
            sequelize.col('current_stock'),
            Op.lte,
            sequelize.col('min_stock')
          )
        }
      });

      const stockValue = await Product.sum(
        sequelize.literal('current_stock * unit_cost'),
        {
          where: { companyId }
        }
      );

      const currentMonth = new Date();
      currentMonth.setDate(1);
      currentMonth.setHours(0, 0, 0, 0);

      const invoicesThisMonth = await Invoice.count({
        where: {
          companyId,
          issueDate: { [Op.gte]: currentMonth }
        }
      });

      const recentPatrimonyMovements = await PatrimonyMovement.count({
        where: {
          createdAt: { [Op.gte]: currentMonth }
        },
        include: [{
          model: Patrimony,
          as: 'patrimony',
          where: { companyId },
          attributes: []
        }]
      });

      const recentStockMovements = await StockMovement.count({
        where: {
          createdAt: { [Op.gte]: currentMonth }
        },
        include: [{
          model: Product,
          as: 'product',
          where: { companyId },
          attributes: []
        }]
      });

      res.json({
        patrimony: {
          total: totalPatrimonies,
          totalValue: parseFloat(patrimonyValue || 0),
          byStatus: patrimoniesByStatus,
          recentMovements: recentPatrimonyMovements
        },
        stock: {
          totalProducts,
          lowStockProducts,
          totalValue: parseFloat(stockValue || 0),
          recentMovements: recentStockMovements
        },
        fiscal: {
          invoicesThisMonth
        }
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async patrimonyReport(req, res) {
    try {
      const { startDate, endDate, branchId, categoryId, status } = req.query;
      const companyId = req.user.companyId;

      const where = { companyId };

      if (branchId) {
        where.branchId = branchId;
      }

      if (categoryId) {
        where.categoryId = categoryId;
      }

      if (status) {
        where.status = status;
      }

      if (startDate && endDate) {
        where.createdAt = {
          [Op.between]: [startDate, endDate]
        };
      }

      const patrimonies = await Patrimony.findAll({
        where,
        include: [
          { model: Branch, as: 'branch', attributes: ['id', 'name'] }
        ],
        order: [['name', 'ASC']]
      });

      const summary = {
        total: patrimonies.length,
        totalValue: patrimonies.reduce((sum, p) => sum + parseFloat(p.value), 0),
        byStatus: {}
      };

      patrimonies.forEach(p => {
        summary.byStatus[p.status] = (summary.byStatus[p.status] || 0) + 1;
      });

      res.json({
        summary,
        data: patrimonies
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async stockReport(req, res) {
    try {
      const { startDate, endDate, branchId, categoryId, movementType } = req.query;
      const companyId = req.user.companyId;

      const productWhere = { companyId };

      if (branchId) {
        productWhere.branchId = branchId;
      }

      if (categoryId) {
        productWhere.categoryId = categoryId;
      }

      const products = await Product.findAll({
        where: productWhere,
        include: [
          { model: Branch, as: 'branch', attributes: ['id', 'name'] }
        ],
        order: [['name', 'ASC']]
      });

      const movementWhere = {};

      if (movementType) {
        movementWhere.type = movementType;
      }

      if (startDate && endDate) {
        movementWhere.date = {
          [Op.between]: [startDate, endDate]
        };
      }

      const movements = await StockMovement.findAll({
        where: movementWhere,
        include: [{
          model: Product,
          as: 'product',
          where: productWhere,
          attributes: ['id', 'name', 'code']
        }],
        order: [['date', 'DESC']]
      });

      const summary = {
        totalProducts: products.length,
        totalStockValue: products.reduce((sum, p) => {
          return sum + (parseFloat(p.currentStock) * parseFloat(p.unitCost));
        }, 0),
        lowStockCount: products.filter(p => 
          parseFloat(p.currentStock) <= parseFloat(p.minStock)
        ).length,
        movements: {
          total: movements.length,
          entries: movements.filter(m => m.type === 'entrada').length,
          exits: movements.filter(m => m.type === 'saida').length,
          adjustments: movements.filter(m => m.type === 'ajuste').length
        }
      };

      res.json({
        summary,
        products,
        movements
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async movementReport(req, res) {
    try {
      const { startDate, endDate, type } = req.query;
      const companyId = req.user.companyId;

      const where = {};

      if (type) {
        where.type = type;
      }

      if (startDate && endDate) {
        where.date = {
          [Op.between]: [startDate, endDate]
        };
      }

      const patrimonyMovements = await PatrimonyMovement.findAll({
        where,
        include: [{
          model: Patrimony,
          as: 'patrimony',
          where: { companyId },
          attributes: ['id', 'name', 'code']
        }],
        order: [['date', 'DESC']]
      });

      res.json({
        total: patrimonyMovements.length,
        movements: patrimonyMovements
      });
    } catch (error) {
      handleError(error, res);
    }
  }
}

module.exports = new ReportController();
