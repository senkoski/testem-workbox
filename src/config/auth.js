require('dotenv').config();

module.exports = {
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  bcryptSaltRounds: 10,
  roles: {
    ADMIN: 'admin',
    SUPERVISOR: 'supervisor',
    COMUM: 'comum'
  },
  permissions: {
    admin: ['*'],
    supervisor: [
      'read:*',
      'create:patrimony',
      'update:patrimony',
      'create:stock',
      'update:stock',
      'read:reports'
    ],
    comum: [
      'read:patrimony',
      'read:stock',
      'read:profile'
    ]
  }
};
