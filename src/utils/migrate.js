const { sequelize } = require('../config/database');
const User = require('../models/User');
// Import all your models...

async function migrate() {
  try {
    console.log('🔄 Running migrations...');
    
    // Sync all models
    await sequelize.sync({ alter: true });
    
    console.log('✅ Migrations completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();