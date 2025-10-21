const stockService = require('../services/stockService');
const { handleError, paginate, paginateResponse } = require('../utils/helpers');
const { Category } = require('../models');

class StockController {
  async listProducts(req, res) {
    try {
      const { page = 1, limit = 10, companyId, branchId, categoryId, lowStock, search } = req.query;
      const { limit: limitParsed, offset } = paginate(page, limit);

      const filters = {
        limit: limitParsed,
        offset,
        companyId: companyId || req.user.companyId,
        branchId,
        categoryId,
        lowStock: lowStock === 'true',
        search
      };

      const result = await stockService.listProducts(filters);

      res.json(paginateResponse(result.rows, page, limit, result.count));
    } catch (error) {
      handleError(error, res);
    }
  }

  async getProductById(req, res) {
    try {
      const product = await stockService.findProductById(req.params.id);
      res.json(product);
    } catch (error) {
      if (error.message === 'Produto não encontrado') {
        return res.status(404).json({ error: error.message });
      }
      handleError(error, res);
    }
  }

  async createProduct(req, res) {
    try {
      if (!req.body.companyId) {
        req.body.companyId = req.user.companyId;
      }

      const product = await stockService.createProduct(req.body);

      res.status(201).json({
        message: 'Produto criado com sucesso',
        product
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async updateProduct(req, res) {
    try {
      const product = await stockService.updateProduct(req.params.id, req.body);

      res.json({
        message: 'Produto atualizado com sucesso',
        product
      });
    } catch (error) {
      if (error.message === 'Produto não encontrado') {
        return res.status(404).json({ error: error.message });
      }
      handleError(error, res);
    }
  }

  async addEntry(req, res) {
    try {
      req.body.type = 'entrada';
      const movement = await stockService.addMovement(req.body, req.user.id);

      res.status(201).json({
        message: 'Entrada de estoque registrada com sucesso',
        movement
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async addExit(req, res) {
    try {
      req.body.type = 'saida';
      const movement = await stockService.addMovement(req.body, req.user.id);

      res.status(201).json({
        message: 'Saída de estoque registrada com sucesso',
        movement
      });
    } catch (error) {
      if (error.message === 'Estoque insuficiente') {
        return res.status(400).json({ error: error.message });
      }
      handleError(error, res);
    }
  }

  async addAdjustment(req, res) {
    try {
      req.body.type = 'ajuste';
      const movement = await stockService.addMovement(req.body, req.user.id);

      res.status(201).json({
        message: 'Ajuste de estoque registrado com sucesso',
        movement
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async getMovements(req, res) {
    try {
      const { page = 1, limit = 50, type, startDate, endDate } = req.query;
      const { limit: limitParsed, offset } = paginate(page, limit);

      const filters = {
        limit: limitParsed,
        offset,
        type,
        startDate,
        endDate
      };

      const result = await stockService.getMovements(req.params.id, filters);

      res.json(paginateResponse(result.rows, page, limit, result.count));
    } catch (error) {
      handleError(error, res);
    }
  }

  async getLowStock(req, res) {
    try {
      const products = await stockService.getLowStockProducts(req.user.companyId);

      res.json({
        count: products.length,
        products
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async listCategories(req, res) {
    try {
      const categories = await Category.findAll({
        where: {
          type: 'product',
          companyId: req.user.companyId
        },
        order: [['name', 'ASC']]
      });

      res.json(categories);
    } catch (error) {
      handleError(error, res);
    }
  }

  async createCategory(req, res) {
    try {
      req.body.type = 'product';
      req.body.companyId = req.user.companyId;

      const category = await Category.create(req.body);

      res.status(201).json({
        message: 'Categoria criada com sucesso',
        category
      });
    } catch (error) {
      handleError(error, res);
    }
  }
}

module.exports = new StockController();
