const patrimonyService = require('../services/patrimonyService');
const qrCodeService = require('../services/qrCodeService');
const { handleError, paginate, paginateResponse } = require('../utils/helpers');
const { Category } = require('../models');
const { Op } = require('sequelize');

class PatrimonyController {
  async list(req, res) {
    try {
      const { page = 1, limit = 10, companyId, branchId, categoryId, status, search } = req.query;
      const { limit: limitParsed, offset } = paginate(page, limit);

      const filters = {
        limit: limitParsed,
        offset,
        companyId: companyId || req.user.companyId,
        branchId,
        categoryId,
        status,
        search
      };

      const result = await patrimonyService.list(filters);

      res.json(paginateResponse(result.rows, page, limit, result.count));
    } catch (error) {
      handleError(error, res);
    }
  }

  async getById(req, res) {
    try {
      const patrimony = await patrimonyService.findById(req.params.id);
      res.json(patrimony);
    } catch (error) {
      if (error.message === 'Patrimônio não encontrado') {
        return res.status(404).json({ error: error.message });
      }
      handleError(error, res);
    }
  }

  async getByQRCode(req, res) {
    try {
      const patrimony = await patrimonyService.findByQRCode(req.params.code);
      res.json(patrimony);
    } catch (error) {
      if (error.message === 'Patrimônio não encontrado') {
        return res.status(404).json({ error: error.message });
      }
      handleError(error, res);
    }
  }

  async create(req, res) {
    try {
      if (!req.body.companyId) {
        req.body.companyId = req.user.companyId;
      }

      const patrimony = await patrimonyService.create(req.body);

      res.status(201).json({
        message: 'Patrimônio criado com sucesso',
        patrimony
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async update(req, res) {
    try {
      const patrimony = await patrimonyService.update(req.params.id, req.body);

      res.json({
        message: 'Patrimônio atualizado com sucesso',
        patrimony
      });
    } catch (error) {
      if (error.message === 'Patrimônio não encontrado') {
        return res.status(404).json({ error: error.message });
      }
      handleError(error, res);
    }
  }

  async delete(req, res) {
    try {
      await patrimonyService.delete(req.params.id);
      res.json({ message: 'Patrimônio excluído com sucesso' });
    } catch (error) {
      if (error.message === 'Patrimônio não encontrado') {
        return res.status(404).json({ error: error.message });
      }
      handleError(error, res);
    }
  }

  async createMovement(req, res) {
    try {
      const movement = await patrimonyService.createMovement(
        req.params.id,
        req.body,
        req.user.id
      );

      res.status(201).json({
        message: 'Movimentação registrada com sucesso',
        movement
      });
    } catch (error) {
      if (error.message === 'Patrimônio não encontrado') {
        return res.status(404).json({ error: error.message });
      }
      handleError(error, res);
    }
  }

  async generateQRCode(req, res) {
    try {
      const patrimony = await patrimonyService.findById(req.params.id);
      
      const qrData = await qrCodeService.generateQRCodeData(patrimony.id, patrimony.qrCode);
      const qrCodeImage = await qrCodeService.generateQRCodeImage(qrData);

      res.json({
        qrCode: patrimony.qrCode,
        image: qrCodeImage
      });
    } catch (error) {
      if (error.message === 'Patrimônio não encontrado') {
        return res.status(404).json({ error: error.message });
      }
      handleError(error, res);
    }
  }

  async listCategories(req, res) {
    try {
      const categories = await Category.findAll({
        where: {
          type: 'patrimony',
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
      req.body.type = 'patrimony';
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

module.exports = new PatrimonyController();
