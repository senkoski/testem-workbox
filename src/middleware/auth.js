const jwt = require('jsonwebtoken');
const { jwtSecret, roles, permissions } = require('../config/auth');
const { User } = require('../models');

const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Acesso negado. Token não fornecido.' });
    }

    const decoded = jwt.verify(token, jwtSecret);
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user || !user.active) {
      return res.status(401).json({ error: 'Usuário não encontrado ou inativo.' });
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token inválido.' });
  }
};

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Não autenticado.' });
    }

    if (allowedRoles.includes(req.user.role)) {
      next();
    } else {
      res.status(403).json({ error: 'Acesso negado. Permissões insuficientes.' });
    }
  };
};

const checkPermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Não autenticado.' });
    }

    const userPermissions = permissions[req.user.role] || [];
    
    if (userPermissions.includes('*') || userPermissions.includes(permission)) {
      next();
    } else {
      res.status(403).json({ error: 'Acesso negado. Permissão insuficiente.' });
    }
  };
};

const checkCompanyAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Não autenticado.' });
    }

    if (req.user.role === roles.ADMIN) {
      return next();
    }

    const companyId = req.params.companyId || req.body.companyId || req.query.companyId;
    
    if (companyId && req.user.companyId !== companyId) {
      return res.status(403).json({ error: 'Acesso negado a esta empresa.' });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: 'Erro ao verificar acesso.' });
  }
};

module.exports = {
  authenticate,
  authorize,
  checkPermission,
  checkCompanyAccess
};
