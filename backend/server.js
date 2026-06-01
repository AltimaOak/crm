require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const { initDatabase } = require('./db/schema');
const apiRoutes = require('./routes');

const app = express();
const PORT = process.env.PORT || 5000;


try {
  initDatabase();
} catch (err) {
  console.error('CRITICAL: Failed to initialize database!', err);
  process.exit(1);
}

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'SupportFlow CRM API is fully functional and running.',
    timestamp: new Date().toISOString()
  });
});


app.use('/api', apiRoutes);


const publicPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(publicPath));

app.get('*', (req, res, next) => {
  
  if (!req.url.startsWith('/api')) {
    res.sendFile(path.join(publicPath, 'index.html'), (err) => {
      if (err) {
     
        next();
      }
    });
  } else {
    next();
  }
});

// Global 404 Route for API
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `API Route ${req.method} ${req.originalUrl} not found.`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error Caught:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error occurred.'
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`SupportFlow CRM Backend Server running...`);
  console.log(`Port: http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`=========================================`);
});
