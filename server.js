require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { connectDB } = require('./src/config/database');
const { handleError } = require('./src/utils/helpers');

require('./src/models');

const authRoutes = require('./src/routes/auth');
const userRoutes = require('./src/routes/users');
const companyRoutes = require('./src/routes/companies');
const patrimonyRoutes = require('./src/routes/patrimony');
const stockRoutes = require('./src/routes/stock');
const fiscalRoutes = require('./src/routes/fiscal');
const reportRoutes = require('./src/routes/reports');
const partnerRoutes = require('./src/routes/partners');

const app = express();

const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

app.use(helmet());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100, 
  message: 'Muitas requisições deste IP, tente novamente mais tarde.'
});

app.use('/api/', limiter);


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/patrimony', patrimonyRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/invoices', fiscalRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/partners', partnerRoutes);

app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Workbox API está funcionando',
    timestamp: new Date().toISOString()
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  handleError(err, res);
});


const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {

    await connectDB();

    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════╗
║                                                    ║
║         Workbox API Server Running            ║
║                                                    ║
║        Port: ${PORT}                                   ║
║        Environment: ${process.env.NODE_ENV || 'development'}              ║
║        Database: Connected                      ║
║                                                    ║
║        API: http://localhost:${PORT}/api              ║
║        Health: http://localhost:${PORT}/health        ║
║                                                    ║
╚════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error(' Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
