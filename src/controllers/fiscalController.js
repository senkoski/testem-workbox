const { Invoice, Supplier, Client } = require('../models');
const { handleError, paginate, paginateResponse } = require('../utils/helpers');
const { Op } = require('sequelize');
const xml2js = require('xml2js');
const fs = require('fs').promises;

class FiscalController {
  async listInvoices(req, res) {
    try {
      const { page = 1, limit = 10, type, status, startDate, endDate, search } = req.query;
      const { limit: limitParsed, offset } = paginate(page, limit);

      const where = {
        companyId: req.user.companyId
      };

      if (type) {
        where.type = type;
      }

      if (status) {
        where.status = status;
      }

      if (startDate && endDate) {
        where.issueDate = {
          [Op.between]: [startDate, endDate]
        };
      }

      if (search) {
        where[Op.or] = [
          { number: { [Op.iLike]: `%${search}%` } },
          { accessKey: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows } = await Invoice.findAndCountAll({
        where,
        limit: limitParsed,
        offset,
        include: [
          { model: Supplier, as: 'supplier', attributes: ['id', 'name', 'cnpj'] },
          { model: Client, as: 'client', attributes: ['id', 'name', 'cnpj', 'cpf'] }
        ],
        order: [['issueDate', 'DESC']]
      });

      res.json(paginateResponse(rows, page, limit, count));
    } catch (error) {
      handleError(error, res);
    }
  }

  async getById(req, res) {
    try {
      const invoice = await Invoice.findByPk(req.params.id, {
        include: [
          { model: Supplier, as: 'supplier' },
          { model: Client, as: 'client' }
        ]
      });

      if (!invoice) {
        return res.status(404).json({ error: 'Nota fiscal não encontrada' });
      }

      res.json(invoice);
    } catch (error) {
      handleError(error, res);
    }
  }

  async import(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Arquivo XML não enviado' });
      }

      const xmlData = await fs.readFile(req.file.path, 'utf-8');

      const parser = new xml2js.Parser();
      const result = await parser.parseStringPromise(xmlData);

      const nfe = result.nfeProc?.NFe?.[0]?.infNFe?.[0];
      
      if (!nfe) {
        return res.status(400).json({ error: 'XML inválido ou não é uma NF-e' });
      }

      const ide = nfe.ide?.[0];
      const emit = nfe.emit?.[0];
      const dest = nfe.dest?.[0];
      const total = nfe.total?.[0]?.ICMSTot?.[0];

      const type = 'entrada'; 

      let supplierId = null;
      let clientId = null;

      if (type === 'entrada' && emit) {
        const cnpj = emit.CNPJ?.[0];
        const name = emit.xNome?.[0];
        
        if (cnpj) {
          const [supplier] = await Supplier.findOrCreate({
            where: { cnpj, companyId: req.user.companyId },
            defaults: {
              name,
              cnpj,
              companyId: req.user.companyId
            }
          });
          supplierId = supplier.id;
        }
      }

      const invoice = await Invoice.create({
        number: ide?.nNF?.[0],
        series: ide?.serie?.[0],
        type,
        issueDate: this.parseDate(ide?.dhEmi?.[0]),
        supplierId,
        clientId,
        companyId: req.user.companyId,
        totalValue: parseFloat(total?.vNF?.[0] || 0),
        xmlFile: req.file.filename,
        xmlData: {
          ide,
          emit,
          dest,
          total,
          products: nfe.det || []
        },
        accessKey: nfe.$.Id?.replace('NFe', ''),
        status: 'processada'
      });

      res.status(201).json({
        message: 'Nota fiscal importada com sucesso',
        invoice
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async delete(req, res) {
    try {
      const invoice = await Invoice.findByPk(req.params.id);

      if (!invoice) {
        return res.status(404).json({ error: 'Nota fiscal não encontrada' });
      }

      if (invoice.xmlFile) {
        try {
          await fs.unlink(`uploads/invoices/${invoice.xmlFile}`);
        } catch (err) {
          console.error('Erro ao remover arquivo XML:', err);
        }
      }

      await invoice.destroy();

      res.json({ message: 'Nota fiscal excluída com sucesso' });
    } catch (error) {
      handleError(error, res);
    }
  }

  parseDate(dateString) {
    if (!dateString) return null;
    
    try {
      return new Date(dateString);
    } catch (error) {
      return null;
    }
  }

  async getXmlData(req, res) {
    try {
      const invoice = await Invoice.findByPk(req.params.id);

      if (!invoice) {
        return res.status(404).json({ error: 'Nota fiscal não encontrada' });
      }

      if (!invoice.xmlData) {
        return res.status(404).json({ error: 'Dados XML não disponíveis' });
      }

      res.json(invoice.xmlData);
    } catch (error) {
      handleError(error, res);
    }
  }
}

module.exports = new FiscalController();
