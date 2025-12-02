const { sequelize } = require('./src/models');

const addColumn = async () => {
    try {
        await sequelize.query('ALTER TABLE Students ADD COLUMN approval_requested_at DATETIME;');
        console.log('Column added successfully.');
    } catch (error) {
        console.error('Failed to add column:', error);
    }
};

addColumn();
