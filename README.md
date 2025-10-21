# Workbox - Backend API

Sistema de gestão patrimonial e estoque para pequenas e médias empresas.

## 🚀 Tecnologias

- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **Sequelize** - ORM para PostgreSQL
- **PostgreSQL** - Banco de dados
- **JWT** - Autenticação
- **BCrypt** - Criptografia de senhas
- **Multer** - Upload de arquivos
- **QRCode** - Geração de QR Codes

## 📋 Pré-requisitos

- Node.js 16+ instalado
- PostgreSQL 12+ instalado e rodando
- NPM ou Yarn

## 🔧 Instalação

1. **Clone o repositório**
```bash
cd backend-workbox
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
NODE_ENV=development

PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=workbox
DB_USER=postgres
DB_PASSWORD=mobile

JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d

CORS_ORIGIN=*

MAX_FILE_SIZE=5242880

```

4. **Crie o banco de dados**

Crie um banco de dados PostgreSQL chamado `workbox`:
```sql
CREATE DATABASE workbox;
```

5. **Execute o script de configuração**
```bash
npm run setup
```

Este script irá:
- Criar todas as tabelas
- Criar uma empresa exemplo
- Criar um usuário administrador
- Criar categorias exemplo

## 🎮 Uso

### Iniciar servidor em desenvolvimento
```bash
npm run dev
```

### Iniciar servidor em produção
```bash
npm start
```

O servidor estará rodando em `http://localhost:3000`

## 🔐 Credenciais Padrão

Após executar o setup, use estas credenciais para fazer login:

- **Email:** admin@workbox.com
- **Senha:** admin123

⚠️ **IMPORTANTE:** Altere a senha padrão após o primeiro login!

## 📚 Documentação da API

### Autenticação

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "identifier": "admin@workbox.com",
  "password": "admin123"
}
```

#### Registro
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Nome do Usuário",
  "email": "usuario@email.com",
  "password": "senha123",
  "role": "comum"
}
```

#### Perfil do Usuário
```http
GET /api/users/profile
Authorization: Bearer {token}
```

### Empresas

#### Listar Empresas
```http
GET /api/companies
Authorization: Bearer {token}
```

#### Criar Empresa
```http
POST /api/companies
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Empresa Teste",
  "cnpj": "00.000.000/0000-00",
  "email": "contato@empresa.com"
}
```

#### Listar Filiais
```http
GET /api/companies/{companyId}/branches
Authorization: Bearer {token}
```

### Patrimônio

#### Listar Patrimônios
```http
GET /api/patrimony
Authorization: Bearer {token}
```

#### Criar Patrimônio
```http
POST /api/patrimony
Authorization: Bearer {token}
Content-Type: application/json

{
  "code": "PAT-001",
  "name": "Notebook Dell",
  "value": 3500.00,
  "companyId": "uuid",
  "categoryId": "uuid",
  "status": "disponivel"
}
```

#### Buscar por QR Code
```http
GET /api/patrimony/qr-code/{code}
Authorization: Bearer {token}
```

#### Criar Movimentação
```http
POST /api/patrimony/{id}/movement
Authorization: Bearer {token}
Content-Type: application/json

{
  "type": "transferencia",
  "toBranchId": "uuid",
  "toLocation": "Sala 10",
  "reason": "Realocação de equipamento"
}
```

### Estoque

#### Listar Produtos
```http
GET /api/stock
Authorization: Bearer {token}
```

#### Entrada de Estoque
```http
POST /api/stock/entry
Authorization: Bearer {token}
Content-Type: application/json

{
  "productId": "uuid",
  "quantity": 100,
  "unitCost": 15.50,
  "reason": "Compra de fornecedor"
}
```

#### Saída de Estoque
```http
POST /api/stock/exit
Authorization: Bearer {token}
Content-Type: application/json

{
  "productId": "uuid",
  "quantity": 10,
  "reason": "Consumo interno"
}
```

#### Produtos com Estoque Baixo
```http
GET /api/stock/low-stock
Authorization: Bearer {token}
```

### Notas Fiscais

#### Importar XML
```http
POST /api/invoices/import
Authorization: Bearer {token}
Content-Type: multipart/form-data

invoice: [arquivo.xml]
```

#### Listar Notas
```http
GET /api/invoices
Authorization: Bearer {token}
```

### Relatórios

#### Dashboard
```http
GET /api/reports/dashboard
Authorization: Bearer {token}
```

#### Relatório de Patrimônio
```http
GET /api/reports/patrimony?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer {token}
```

#### Relatório de Estoque
```http
GET /api/reports/stock
Authorization: Bearer {token}
```

## 🗂️ Estrutura do Projeto

```
backend-workbox/
├── src/
│   ├── config/          # Configurações (DB, Auth, Upload)
│   ├── controllers/     # Controllers da API
│   ├── models/          # Modelos Sequelize
│   ├── routes/          # Rotas da API
│   ├── middleware/      # Middlewares
│   ├── services/        # Serviços de negócio
│   └── utils/           # Utilitários e helpers
├── uploads/             # Arquivos enviados
├── scripts/             # Scripts de setup
├── server.js            # Entrada da aplicação
├── package.json
└── .env.example
```

## 🔒 Segurança

- Senhas são criptografadas com BCrypt
- Autenticação via JWT
- Rate limiting implementado
- Helmet.js para headers de segurança
- CORS configurável
- Validação de dados em todas as rotas

## 👥 Roles e Permissões

### Admin
- Acesso total ao sistema
- Gerenciar empresas, filiais e usuários
- Todas as operações de CRUD

### Supervisor
- Gerenciar patrimônio e estoque
- Criar movimentações
- Visualizar relatórios
- Não pode gerenciar empresas e usuários

### Comum
- Visualizar patrimônio e estoque
- Visualizar próprio perfil
- Permissões limitadas de leitura

## 📊 Funcionalidades

### ✅ Gestão de Empresas e Filiais
- Cadastro de empresas
- Múltiplas filiais por empresa
- Usuários vinculados a empresas

### ✅ Gestão de Patrimônio
- Cadastro de bens patrimoniais
- QR Code único para cada item
- Movimentações (transferência, manutenção, baixa)
- Status e localização

### ✅ Gestão de Estoque
- Controle de produtos
- Entradas e saídas
- Estoque mínimo e máximo
- Alertas de estoque baixo

### ✅ Notas Fiscais
- Importação de XML NF-e
- Dados estruturados da nota
- Vinculação com fornecedores

### ✅ Relatórios
- Dashboard com totais
- Relatórios de patrimônio
- Relatórios de estoque
- Relatórios de movimentações

## 🐛 Troubleshooting

### Erro de conexão com banco
- Verifique se o PostgreSQL está rodando
- Confirme as credenciais no `.env`
- Verifique se o banco `workbox` foi criado

### Erro ao fazer upload
- Verifique as permissões da pasta `uploads/`
- Confirme o tamanho máximo permitido

### Token inválido
- Verifique se o JWT_SECRET está configurado
- Confirme que o token não expirou

## 📝 Licença

Este projeto é proprietário.

## 👨‍💻 Suporte

Para dúvidas e suporte, entre em contato.

---

Desenvolvido com ❤️ para gestão patrimonial eficiente.
