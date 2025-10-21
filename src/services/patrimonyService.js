const { Patrimony, PatrimonyMovement, Category, Branch } = require('../models');
const { generateCode, generateQRCode } = require('../utils/helpers');
const { Op } = require('sequelize');

class PatrimonyService {
  async create(data) {
    try {
      if (!data.code) {
        data.code = generateCode('PAT-');
      }

      data.qrCode = generateQRCode();

      const patrimony = await Patrimony.create(data);
      return patrimony;
    } catch (error) {
      throw error;
    }
  }

  async update(id, data) {
    try {
      const patrimony = await Patrimony.findByPk(id);
      if (!patrimony) {
        throw new Error('Patrimônio não encontrado');
      }

      await patrimony.update(data);
      return patrimony;
    } catch (error) {
      throw error;
    }
  }

  async findById(id) {
    try {
      const patrimony = await Patrimony.findByPk(id, {
        include: [
          { model: Category, as: 'category' },
          { model: Branch, as: 'branch' },
          {
            model: PatrimonyMovement,
            as: 'movements',
            limit: 10,
            order: [['date', 'DESC']]
          }
        ]
      });

      if (!patrimony) {
        throw new Error('Patrimônio não encontrado');
      }

      return patrimony;
    } catch (error) {
      throw error;
    }
  }

  async findByQRCode(qrCode) {
    try {
      const patrimony = await Patrimony.findOne({
        where: { qrCode },
        include: [
          { model: Category, as: 'category' },
          { model: Branch, as: 'branch' }
        ]
      });

      if (!patrimony) {
        throw new Error('Patrimônio não encontrado');
      }

      return patrimony;
    } catch (error) {
      throw error;
    }
  }

  async list(filters = {}) {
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

      if (filters.status) {
        where.status = filters.status;
      }

      if (filters.search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${filters.search}%` } },
          { code: { [Op.iLike]: `%${filters.search}%` } },
          { description: { [Op.iLike]: `%${filters.search}%` } }
        ];
      }

      const patrimonies = await Patrimony.findAndCountAll({
        where,
        include: [
          { model: Category, as: 'category' },
          { model: Branch, as: 'branch' }
        ],
        limit: filters.limit || 10,
        offset: filters.offset || 0,
        order: [['createdAt', 'DESC']]
      });

      return patrimonies;
    } catch (error) {
      throw error;
    }
  }

  async delete(id) {
    try {
      const patrimony = await Patrimony.findByPk(id);
      if (!patrimony) {
        throw new Error('Patrimônio não encontrado');
      }

      await patrimony.destroy();
      return { message: 'Patrimônio excluído com sucesso' };
    } catch (error) {
      throw error;
    }
  }

  async createMovement(patrimonyId, movementData, userId) {
    try {
      const patrimony = await Patrimony.findByPk(patrimonyId);
      if (!patrimony) {
        throw new Error('Patrimônio não encontrado');
      }

      movementData.patrimonyId = patrimonyId;
      movementData.userId = userId;

      const movement = await PatrimonyMovement.create(movementData);

      const updates = {};

      if (movementData.type === 'transferencia') {
        if (movementData.toBranchId) {
          updates.branchId = movementData.toBranchId;
        }
        if (movementData.toLocation) {
          updates.location = movementData.toLocation;
        }
      } else if (movementData.type === 'manutencao') {
        updates.status = 'manutencao';
      } else if (movementData.type === 'baixa') {
        updates.status = 'baixado';
      } else if (movementData.type === 'alocacao') {
        updates.status = 'em_uso';
        if (movementData.toLocation) {
          updates.location = movementData.toLocation;
        }
      }

      if (Object.keys(updates).length > 0) {
        await patrimony.update(updates);
      }

      return movement;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new PatrimonyService();
