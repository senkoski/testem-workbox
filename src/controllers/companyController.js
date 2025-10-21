const { Company, Branch, User } = require('../models');
const { handleError, paginate, paginateResponse } = require('../utils/helpers');
const { Op } = require('sequelize');

class CompanyController {
  async list(req, res) {
    try {
      const { page = 1, limit = 10, search, active } = req.query;
      const { limit: limitParsed, offset } = paginate(page, limit);

      const where = {};

      if (active !== undefined) {
        where.active = active === 'true';
      }

      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { cnpj: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows } = await Company.findAndCountAll({
        where,
        limit: limitParsed,
        offset,
        include: [
          { model: Branch, as: 'branches', attributes: ['id', 'name'] }
        ],
        order: [['createdAt', 'DESC']]
      });

      res.json(paginateResponse(rows, page, limit, count));
    } catch (error) {
      handleError(error, res);
    }
  }

  async getById(req, res) {
    try {
      const company = await Company.findByPk(req.params.id, {
        include: [
          { model: Branch, as: 'branches' },
          { model: User, as: 'users', attributes: ['id', 'name', 'email', 'role'] }
        ]
      });

      if (!company) {
        return res.status(404).json({ error: 'Empresa não encontrada' });
      }

      res.json(company);
    } catch (error) {
      handleError(error, res);
    }
  }

  async create(req, res) {
    try {
      const company = await Company.create(req.body);
      
      res.status(201).json({
        message: 'Empresa criada com sucesso',
        company
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async update(req, res) {
    try {
      const company = await Company.findByPk(req.params.id);

      if (!company) {
        return res.status(404).json({ error: 'Empresa não encontrada' });
      }

      await company.update(req.body);

      res.json({
        message: 'Empresa atualizada com sucesso',
        company
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async delete(req, res) {
    try {
      const company = await Company.findByPk(req.params.id);

      if (!company) {
        return res.status(404).json({ error: 'Empresa não encontrada' });
      }

      await company.destroy();

      res.json({ message: 'Empresa excluída com sucesso' });
    } catch (error) {
      handleError(error, res);
    }
  }

  async listBranches(req, res) {
    try {
      const branches = await Branch.findAll({
        where: { companyId: req.params.id },
        order: [['name', 'ASC']]
      });

      res.json(branches);
    } catch (error) {
      handleError(error, res);
    }
  }

  async createBranch(req, res) {
    try {
      req.body.companyId = req.params.id;
      const branch = await Branch.create(req.body);

      res.status(201).json({
        message: 'Filial criada com sucesso',
        branch
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async updateBranch(req, res) {
    try {
      const branch = await Branch.findOne({
        where: {
          id: req.params.branchId,
          companyId: req.params.id
        }
      });

      if (!branch) {
        return res.status(404).json({ error: 'Filial não encontrada' });
      }

      await branch.update(req.body);

      res.json({
        message: 'Filial atualizada com sucesso',
        branch
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async deleteBranch(req, res) {
    try {
      const branch = await Branch.findOne({
        where: {
          id: req.params.branchId,
          companyId: req.params.id
        }
      });

      if (!branch) {
        return res.status(404).json({ error: 'Filial não encontrada' });
      }

      await branch.destroy();

      res.json({ message: 'Filial excluída com sucesso' });
    } catch (error) {
      handleError(error, res);
    }
  }
}

module.exports = new CompanyController();
