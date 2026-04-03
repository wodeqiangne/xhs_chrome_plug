// Backend server for X to Xiaohongshu Poster
// Express.js server with Claude AI integration

const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes/api');
const stagingRoutes = require('./routes/staging');
const imageGenRoutes = require('./routes/imageGen');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api', apiRoutes);
app.use('/api/staging', stagingRoutes);
app.use('/api/generate', imageGenRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`X to Xiaohongshu backend running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;
