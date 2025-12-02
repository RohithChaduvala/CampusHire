const { sequelize } = require('./src/models');

const syncDb = async () => {
    try {
        await sequelize.sync({ alter: true });
        console.log('Database synced successfully.');
    } catch (error) {
        console.error('Sync failed:', error);
    }
};

syncDb();
