const { User, Company, Branch } = require('../models');
const { handleError, paginate, paginateResponse } = require('../utils/helpers');
const { Op } = require('sequelize');

class UserController {
  async list(req, res) {
    try {
      const { page = 1, limit = 10, search, companyId, role, active } = req.query;
      const { limit: limitParsed, offset } = paginate(page, limit);

      const where = {};

      if (req.user.role !== 'admin' && req.user.companyId) {
        where.companyId = req.user.companyId;
      }

      if (companyId) {
        where.companyId = companyId;
      }

      if (role) {
        where.role = role;
      }

      if (active !== undefined) {
        where.active = active === 'true';
      }

      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows } = await User.findAndCountAll({
        where,
        limit: limitParsed,
        offset,
        include: [
          { model: Company, as: 'company', attributes: ['id', 'name'] },
          { model: Branch, as: 'branch', attributes: ['id', 'name'] }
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
      const user = await User.findByPk(req.params.id, {
        include: [
          { model: Company, as: 'company' },
          { model: Branch, as: 'branch' }
        ]
      });

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      res.json(user);
    } catch (error) {
      handleError(error, res);
    }
  }

  async create(req, res) {
    try {
      const user = await User.create(req.body);
      res.status(201).json({
        message: 'Usuário criado com sucesso',
        user
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async update(req, res) {
    try {
      const user = await User.findByPk(req.params.id);

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Impedir que usuário comum altere sua própria role
      if (req.user.role !== 'admin' && req.body.role) {
        delete req.body.role;
      }

      await user.update(req.body);

      res.json({
        message: 'Usuário atualizado com sucesso',
        user
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async delete(req, res) {
    try {
      const user = await User.findByPk(req.params.id);

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      await user.destroy();

      res.json({ message: 'Usuário excluído com sucesso' });
    } catch (error) {
      handleError(error, res);
    }
  }

  async profile(req, res) {
    try {
      const user = await User.findByPk(req.user.id, {
        include: [
          { model: Company, as: 'company' },
          { model: Branch, as: 'branch' }
        ]
      });

      res.json(user);
    } catch (error) {
      handleError(error, res);
    }
  }

  async updateProfile(req, res) {
    try {
      const user = await User.findByPk(req.user.id);

      // Não permitir alterar role e companyId via profile
      delete req.body.role;
      delete req.body.companyId;
      delete req.body.branchId;

      await user.update(req.body);

      res.json({
        message: 'Perfil atualizado com sucesso',
        user
      });
    } catch (error) {
      handleError(error, res);
    }
  }
}

module.exports = new UserController();
