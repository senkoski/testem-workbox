require('dotenv').config();
const { sequelize } = require('../src/config/database');
const models = require('../src/models');
const bcrypt = require('bcryptjs');

const setupDatabase = async () => {
  try {
    console.log('Iniciando configuração do banco de dados...\n');

    await sequelize.authenticate();
    console.log(' Conexão com banco de dados estabelecida.\n');

    console.log(' Sincronizando modelos...');
    await sequelize.sync({ force: false, alter: true });
    console.log(' Modelos sincronizados com sucesso.\n');

    const adminExists = await models.User.findOne({ 
      where: { email: 'admin@workbox.com' } 
    });

    if (!adminExists) {
      console.log('🔄 Criando empresa exemplo...');
      
      const company = await models.Company.create({
        name: 'Empresa Exemplo',
        cnpj: '00.000.000/0000-00',
        email: 'contato@exemplo.com',
        phone: '(00) 0000-0000',
        address: 'Rua Exemplo, 123',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '00000-000',
        active: true
      });

      console.log(' Empresa exemplo criada.\n');

      console.log(' Criando filial exemplo...');

      const branch = await models.Branch.create({
        companyId: company.id,
        name: 'Filial Principal',
        code: 'FIL-001',
        phone: '(00) 0000-0000',
        address: 'Rua Exemplo, 123',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '00000-000',
        active: true
      });

      console.log(' Filial exemplo criada.\n');

      console.log(' Criando usuário administrador...');

      const admin = await models.User.create({
        name: 'Administrador',
        email: 'admin@workbox.com',
        password: 'admin123',
        role: 'admin',
        cpf: '000.000.000-00',
        phone: '(00) 00000-0000',
        companyId: company.id,
        branchId: branch.id,
        active: true
      });

      console.log('Usuário administrador criado.\n');

      console.log('Criando categorias exemplo...');
      
      await models.Category.create({
        name: 'Equipamentos de Informática',
        description: 'Computadores, notebooks, periféricos',
        type: 'patrimony',
        companyId: company.id
      });

      await models.Category.create({
        name: 'Mobiliário',
        description: 'Mesas, cadeiras, armários',
        type: 'patrimony',
        companyId: company.id
      });

      await models.Category.create({
        name: 'Material de Escritório',
        description: 'Canetas, papéis, pastas',
        type: 'product',
        companyId: company.id
      });

      await models.Category.create({
        name: 'Material de Limpeza',
        description: 'Produtos de limpeza e higiene',
        type: 'product',
        companyId: company.id
      });

      console.log(' Categorias exemplo criadas.\n');

      // Resumo
      console.log('╔════════════════════════════════════════════════════╗');
      console.log('║                                                    ║');
      console.log('║         Banco de dados configurado!            ║');
      console.log('║                                                    ║');
      console.log('╚════════════════════════════════════════════════════╝\n');

      console.log(' CREDENCIAIS DE ACESSO:');
      console.log('   Email: admin@workbox.com');
      console.log('   Senha: admin123\n');

      console.log(' ATENÇÃO: Altere a senha padrão após o primeiro login!\n');

    } else {
      console.log(' Banco de dados já está configurado.\n');
      console.log(' Usuário admin já existe. Use as credenciais existentes.\n');
    }

    await sequelize.close();
    console.log(' Processo concluído com sucesso!\n');
    process.exit(0);

  } catch (error) {
    console.error(' Erro ao configurar banco de dados:', error);
    process.exit(1);
  }
};

setupDatabase();
