const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const { testConnection } = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const contactRoutes = require('./routes/contactRoutes');
const routeRoutes = require('./routes/routeRoutes');
const emergencyRoutes = require('./routes/emergencyRoutes');
const locationRoutes = require('./routes/locationRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (req, res) => {
  let dbConnected = false;
  try {
    await testConnection();
    dbConnected = true;
  } catch (_) {
    dbConnected = false;
  }

  res.json({
    success: true,
    service: 'SheRoute API',
    database_connected: dbConnected,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/feedback', feedbackRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, async () => {
    console.log(`SheRoute backend server running on http://localhost:${PORT}`);
    try {
      await testConnection();
      console.log('MySQL database connection verified.');
    } catch (err) {
      console.warn('Warning: MySQL connection check failed at startup:', err.message);
      console.warn('Ensure MySQL is running and backend/.env matches your credentials, then run: npm run init-db');
    }
  });
}

module.exports = app;
