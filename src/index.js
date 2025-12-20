'use strict';
const dotenv = require('dotenv');
dotenv.config({
  path: `.env.${process.env.NODE_ENV ?? 'development'}`
});
const startServer = require('./app');
const RedisClient = require('./redis');
const connectWithRetry = require('./utils/connectWithRetry');
const sequelize = require('./db');
require('./models');
async function bootstrap() {
  try {
    console.log('🔄 Connecting to services...');
    const redis = RedisClient.getInstance();
    // Kết nối song song Redis
    await sequelize.sync({ force: false, alter: true });
    
    await Promise.all([
      connectWithRetry(() => redis.ping(), 'Redis'),
      connectWithRetry(() => sequelize.authenticate(), 'PostgreSQL')
    ]);
    // Start server sau khi DB + Redis ok
    startServer();
    console.log('🚀 Server started successfully.');
  } catch (err) {
    console.error('❌ Failed to start application:', err);
    process.exit(1);
  }
}

// Global error handlers
process.on('unhandledRejection', (reason) => {
  console.error('❌ Unhandled Rejection:', reason);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

bootstrap();
