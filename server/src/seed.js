const bcrypt = require('bcrypt');
const { sequelize, Admin } = require('./models');
require('dotenv').config();

const seed = async () => {
    try {
        await sequelize.sync();

        const hashedPassword = await bcrypt.hash('admin123', 10);

        const admin = await Admin.findOne({ where: { email: 'admin@campushire.com' } });
        if (!admin) {
            await Admin.create({
                name: 'Super Admin',
                email: 'admin@campushire.com',
                password_hash: hashedPassword,
                status: 'ACTIVE'
            });
            console.log('Admin user created');
        } else {
            console.log('Admin user already exists');
        }

        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seed();
