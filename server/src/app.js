const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models'); // Import from models index
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const collegeRoutes = require('./routes/collegeRoutes');
const recruiterRoutes = require('./routes/recruiterRoutes');
const studentRoutes = require('./routes/studentRoutes');

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/college', collegeRoutes);
app.use('/api/recruiter', recruiterRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/upload', require('./routes/uploadRoutes'));

// Serve uploaded files statically
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Basic route
app.get('/', (req, res) => {
    res.send('CampusHire API is running');
});

// Sync database and start server
const startServer = async () => {
    try {
        // Manually add new columns if they don't exist (Safe Schema Update)
        try {
            await sequelize.query("ALTER TABLE JobApplications ADD COLUMN application_schema TEXT DEFAULT '[]'");
            console.log("Added application_schema column");
        } catch (e) { /* Ignore if exists */ }

        try {
            await sequelize.query("ALTER TABLE StudentJobApplies ADD COLUMN application_responses TEXT DEFAULT '{}'");
            console.log("Added application_responses column");
        } catch (e) { /* Ignore if exists */ }

        try {
            await sequelize.query("ALTER TABLE Students ADD COLUMN roll_number TEXT");
            console.log("Added roll_number column");
        } catch (e) { /* Ignore if exists */ }

        await sequelize.sync(); // No alter: true, just ensure tables exist

        console.log('Database synced successfully');
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
};

startServer();
