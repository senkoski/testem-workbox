const { Supplier, Client } = require('../models');
const { handleError, paginate, paginateResponse } = require('../utils/helpers');
const { Op } = require('sequelize');

class PartnerController {
  async listSuppliers(req, res) {
    try {
      const { page = 1, limit = 10, search, active } = req.query;
      const { limit: limitParsed, offset } = paginate(page, limit);

      const where = {
        companyId: req.user.companyId
      };

      if (active !== undefined) {
        where.active = active === 'true';
      }

      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { cnpj: { [Op.iLike]: `%${search}%` } },
          { cpf: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows } = await Supplier.findAndCountAll({
        where,
        limit: limitParsed,
        offset,
        order: [['name', 'ASC']]
      });

      res.json(paginateResponse(rows, page, limit, count));
    } catch (error) {
      handleError(error, res);
    }
  }

  async getSupplierById(req, res) {
    try {
      const supplier = await Supplier.findByPk(req.params.id);

      if (!supplier) {
        return res.status(404).json({ error: 'Fornecedor não encontrado' });
      }

      res.json(supplier);
    } catch (error) {
      handleError(error, res);
    }
  }

  async createSupplier(req, res) {
    try {
      req.body.companyId = req.user.companyId;

      const supplier = await Supplier.create(req.body);

      res.status(201).json({
        message: 'Fornecedor criado com sucesso',
        supplier
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async updateSupplier(req, res) {
    try {
      const supplier = await Supplier.findByPk(req.params.id);

      if (!supplier) {
        return res.status(404).json({ error: 'Fornecedor não encontrado' });
      }

      await supplier.update(req.body);

      res.json({
        message: 'Fornecedor atualizado com sucesso',
        supplier
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async deleteSupplier(req, res) {
    try {
      const supplier = await Supplier.findByPk(req.params.id);

      if (!supplier) {
        return res.status(404).json({ error: 'Fornecedor não encontrado' });
      }

      await supplier.destroy();

      res.json({ message: 'Fornecedor excluído com sucesso' });
    } catch (error) {
      handleError(error, res);
    }
  }

  async listClients(req, res) {
    try {
      const { page = 1, limit = 10, search, active } = req.query;
      const { limit: limitParsed, offset } = paginate(page, limit);

      const where = {
        companyId: req.user.companyId
      };

      if (active !== undefined) {
        where.active = active === 'true';
      }

      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { cnpj: { [Op.iLike]: `%${search}%` } },
          { cpf: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows } = await Client.findAndCountAll({
        where,
        limit: limitParsed,
        offset,
        order: [['name', 'ASC']]
      });

      res.json(paginateResponse(rows, page, limit, count));
    } catch (error) {
      handleError(error, res);
    }
  }

  async getClientById(req, res) {
    try {
      const client = await Client.findByPk(req.params.id);

      if (!client) {
        return res.status(404).json({ error: 'Cliente não encontrado' });
      }

      res.json(client);
    } catch (error) {
      handleError(error, res);
    }
  }

  async createClient(req, res) {
    try {
      req.body.companyId = req.user.companyId;

      const client = await Client.create(req.body);

      res.status(201).json({
        message: 'Cliente criado com sucesso',
        client
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async updateClient(req, res) {
    try {
      const client = await Client.findByPk(req.params.id);

      if (!client) {
        return res.status(404).json({ error: 'Cliente não encontrado' });
      }

      await client.update(req.body);

      res.json({
        message: 'Cliente atualizado com sucesso',
        client
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async deleteClient(req, res) {
    try {
      const client = await Client.findByPk(req.params.id);

      if (!client) {
        return res.status(404).json({ error: 'Cliente não encontrado' });
      }

      await client.destroy();

      res.json({ message: 'Cliente excluído com sucesso' });
    } catch (error) {
      handleError(error, res);
    }
  }
}

module.exports = new PartnerController();
