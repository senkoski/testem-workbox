const { Product, StockMovement, Category, Branch } = require('../models');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');

class StockService {
  async createProduct(data) {
    try {
      const product = await Product.create(data);
      return product;
    } catch (error) {
      throw error;
    }
  }

  async updateProduct(id, data) {
    try {
      const product = await Product.findByPk(id);
      if (!product) {
        throw new Error('Produto não encontrado');
      }

      await product.update(data);
      return product;
    } catch (error) {
      throw error;
    }
  }

  async findProductById(id) {
    try {
      const product = await Product.findByPk(id, {
        include: [
          { model: Category, as: 'category' },
          { model: Branch, as: 'branch' }
        ]
      });

      if (!product) {
        throw new Error('Produto não encontrado');
      }

      return product;
    } catch (error) {
      throw error;
    }
  }

  async listProducts(filters = {}) {
    try {
      const where = {};

      if (filters.companyId) {
        where.companyId = filters.companyId;
      }

      if (filters.branchId) {
        where.branchId = filters.branchId;
      }

      if (filters.categoryId) {
        where.categoryId = filters.categoryId;
      }

      if (filters.lowStock) {
        where[Op.and] = sequelize.where(
          sequelize.col('current_stock'),
          Op.lte,
          sequelize.col('min_stock')
        );
      }

      if (filters.search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${filters.search}%` } },
          { code: { [Op.iLike]: `%${filters.search}%` } },
          { description: { [Op.iLike]: `%${filters.search}%` } }
        ];
      }

      const products = await Product.findAndCountAll({
        where,
        include: [
          { model: Category, as: 'category' },
          { model: Branch, as: 'branch' }
        ],
        limit: filters.limit || 10,
        offset: filters.offset || 0,
        order: [['name', 'ASC']]
      });

      return products;
    } catch (error) {
      throw error;
    }
  }

  async addMovement(movementData, userId) {
    const transaction = await sequelize.transaction();

    try {
      const product = await Product.findByPk(movementData.productId);
      if (!product) {
        throw new Error('Produto não encontrado');
      }

      movementData.userId = userId;
      movementData.branchId = movementData.branchId || product.branchId;

      if (movementData.unitCost) {
        movementData.totalCost = movementData.unitCost * movementData.quantity;
      }

      const movement = await StockMovement.create(movementData, { transaction });

      let newStock = parseFloat(product.currentStock);

      if (movementData.type === 'entrada') {
        newStock += parseFloat(movementData.quantity);
        
        if (movementData.unitCost) {
          const totalValue = (parseFloat(product.currentStock) * parseFloat(product.unitCost)) + 
                           (parseFloat(movementData.quantity) * parseFloat(movementData.unitCost));
          product.unitCost = totalValue / newStock;
        }
      } else if (movementData.type === 'saida') {
        newStock -= parseFloat(movementData.quantity);
        if (newStock < 0) {
          throw new Error('Estoque insuficiente');
        }
      } else if (movementData.type === 'ajuste') {
        newStock = parseFloat(movementData.quantity);
      }

      product.currentStock = newStock;
      await product.save({ transaction });

      await transaction.commit();
      return movement;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getMovements(productId, filters = {}) {
    try {
      const where = { productId };

      if (filters.type) {
        where.type = filters.type;
      }

      if (filters.startDate && filters.endDate) {
        where.date = {
          [Op.between]: [filters.startDate, filters.endDate]
        };
      }

      const movements = await StockMovement.findAndCountAll({
        where,
        include: [
          { model: Product, as: 'product' },
          { model: Branch, as: 'branch' }
        ],
        limit: filters.limit || 50,
        offset: filters.offset || 0,
        order: [['date', 'DESC']]
      });

      return movements;
    } catch (error) {
      throw error;
    }
  }

  async getLowStockProducts(companyId) {
    try {
      const products = await Product.findAll({
        where: {
          companyId,
          [Op.and]: sequelize.where(
            sequelize.col('current_stock'),
            Op.lte,
            sequelize.col('min_stock')
          )
        },
        include: [
          { model: Category, as: 'category' },
          { model: Branch, as: 'branch' }
        ],
        order: [['current_stock', 'ASC']]
      });

      return products;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new StockService();
