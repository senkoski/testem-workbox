const authService = require('../services/authService');
const { handleError } = require('../utils/helpers');

class AuthController {
  async login(req, res) {
    try {
      const { identifier, password } = req.body;
      const result = await authService.login(identifier, password);
      
      res.json({
        message: 'Login realizado com sucesso',
        ...result
      });
    } catch (error) {
      if (error.message === 'Credenciais inválidas') {
        return res.status(401).json({ error: error.message });
      }
      handleError(error, res);
    }
  }

  async register(req, res) {
    try {
      const result = await authService.register(req.body);
      
      res.status(201).json({
        message: 'Usuário cadastrado com sucesso',
        ...result
      });
    } catch (error) {
      if (error.message === 'Email ou CPF já cadastrado') {
        return res.status(409).json({ error: error.message });
      }
      handleError(error, res);
    }
  }

  async me(req, res) {
    try {
      res.json({
        user: req.user
      });
    } catch (error) {
      handleError(error, res);
    }
  }

  async logout(req, res) {
    try {
      res.json({
        message: 'Logout realizado com sucesso'
      });
    } catch (error) {
      handleError(error, res);
    }
  }
}

module.exports = new AuthController();
