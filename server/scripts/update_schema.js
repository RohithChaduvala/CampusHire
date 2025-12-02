const { sequelize } = require('../src/models');

const updateSchema = async () => {
    try {
        const queryInterface = sequelize.getQueryInterface();
        const tableDescription = await queryInterface.describeTable('Students');

        const columnsToAdd = [
            { name: 'profile_photo', type: 'VARCHAR(255)' },
            { name: 'personal_details', type: 'TEXT' }, // JSON is stored as TEXT in SQLite
            { name: 'skills', type: 'TEXT' },
            { name: 'projects', type: 'TEXT' },
            { name: 'internships', type: 'TEXT' },
            { name: 'work_experience', type: 'TEXT' },
            { name: 'documents', type: 'TEXT' }
        ];

        for (const col of columnsToAdd) {
            if (!tableDescription[col.name]) {
                console.log(`Adding column: ${col.name}`);
                await sequelize.query(`ALTER TABLE Students ADD COLUMN ${col.name} ${col.type}`);
            } else {
                console.log(`Column ${col.name} already exists.`);
            }
        }

        console.log('Schema update completed successfully.');
    } catch (error) {
        console.error('Schema update failed:', error);
    } finally {
        await sequelize.close();
    }
};

updateSchema();
