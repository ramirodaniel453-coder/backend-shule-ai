const { Sequelize } = require('sequelize');

let sequelize;

try {
  // Render automatically sets DATABASE_URL for PostgreSQL
  const databaseUrl = process.env.DATABASE_URL || process.env.MONGODB_URI;
  
  if (!databaseUrl) {
    throw new Error('No database URL provided. Set DATABASE_URL or MONGODB_URI');
  }

  sequelize = new Sequelize(databaseUrl, {
    dialect: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false // Important for Render
      }
    },
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  });

  console.log('✅ PostgreSQL configured');
} catch (error) {
  console.error('❌ PostgreSQL configuration error:', error);
  process.exit(1);
}

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL Connected successfully');
    
    // Sync models (in development)
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      console.log('✅ Database synced');
    }
  } catch (error) {
    console.error('❌ Unable to connect to database:', error);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };