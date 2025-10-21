const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn } = require('../config/auth');
const { User } = require('../models');
const { Op } = require('sequelize');

class AuthService {
  async login(identifier, password) {
    try {
      const user = await User.findOne({
        where: {
          [Op.or]: [
            { email: identifier },
            { cpf: identifier },
            { id: identifier }
          ],
          active: true
        }
      });

      if (!user) {
        throw new Error('Credenciais inválidas');
      }

      const isValidPassword = await user.comparePassword(password);
      if (!isValidPassword) {
        throw new Error('Credenciais inválidas');
      }

      user.lastLogin = new Date();
      await user.save();

      const token = this.generateToken(user);

      return {
        user: user.toJSON(),
        token
      };
    } catch (error) {
      throw error;
    }
  }

  async register(userData) {
    try {
      const existingUser = await User.findOne({
        where: {
          [Op.or]: [
            { email: userData.email },
            ...(userData.cpf ? [{ cpf: userData.cpf }] : [])
          ]
        }
      });

      if (existingUser) {
        throw new Error('Email ou CPF já cadastrado');
      }

      const user = await User.create(userData);
      const token = this.generateToken(user);

      return {
        user: user.toJSON(),
        token
      };
    } catch (error) {
      throw error;
    }
  }

  generateToken(user) {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        companyId: user.companyId
      },
      jwtSecret,
      { expiresIn: jwtExpiresIn }
    );
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, jwtSecret);
    } catch (error) {
      throw new Error('Token inválido');
    }
  }
}

module.exports = new AuthService();
