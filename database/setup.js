require('dotenv').config();
const { Sequelize } = require('sequelize');
const path = require('path');

// Determine environment
const nodeEnv = process.env.NODE_ENV || 'development';

// Database configuration based on environment
const dbConfig = {
  development: {
    dialect: 'sqlite',
    storage: path.join(__dirname, 'music_library.db'),
    logging: process.env.DB_DEV_LOGGING === 'true' ? console.log : false,
  },
  production: {
    dialect: 'sqlite',
    storage: path.join(__dirname, 'music_library.db'),
    logging: process.env.DB_PROD_LOGGING === 'true' ? console.log : false,
  },
};

// Get configuration for current environment
const config = dbConfig[nodeEnv];

// Create Sequelize instance
const sequelize = new Sequelize({
  ...config,
  define: {
    timestamps: true,
    underscored: true,
  },
});

// Define Track model
const Track = sequelize.define('Track', {
  trackId: {
    type: sequelize.Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  songTitle: {
    type: sequelize.Sequelize.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  artistName: {
    type: sequelize.Sequelize.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  albumName: {
    type: sequelize.Sequelize.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  genre: {
    type: sequelize.Sequelize.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  duration: {
    type: sequelize.Sequelize.INTEGER,
    comment: 'Duration in seconds',
  },
  releaseYear: {
    type: sequelize.Sequelize.INTEGER,
  },
});

// Test database connection and sync
async function setupDatabase() {
  try {
    // Authenticate the database connection
    await sequelize.authenticate();
    console.log(`[${nodeEnv.toUpperCase()}] Database connection established successfully.`);

    // Sync database (creates tables if they don't exist)
    await sequelize.sync();
    console.log(`[${nodeEnv.toUpperCase()}] Database tables synchronized.`);

    return sequelize;
  } catch (error) {
    console.error(
      `[${nodeEnv.toUpperCase()}] Unable to connect to database:`,
      error.message
    );
    process.exit(1);
  }
}

// Close database connection
async function closeDatabase() {
  try {
    await sequelize.close();
    console.log(`[${nodeEnv.toUpperCase()}] Database connection closed.`);
  } catch (error) {
    console.error(
      `[${nodeEnv.toUpperCase()}] Error closing database:`,
      error.message
    );
  }
}

// Export database instance and setup function
module.exports = {
  sequelize,
  Track,
  setupDatabase,
  closeDatabase,
};
