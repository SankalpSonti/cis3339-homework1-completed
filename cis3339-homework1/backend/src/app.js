const fs = require('fs');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const { FRONTEND_DIST } = require('./config');
const requireDatabase = require('./middleware/requireDatabase');
const errorHandler = require('./middleware/errorHandler');
const studentsRouter = require('./routes/students');
const coursesRouter = require('./routes/courses');
const enrollmentsRouter = require('./routes/enrollments');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  // check if server and database are up
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
  });

  // api routes
  app.use('/api', requireDatabase);
  app.use('/api/students', studentsRouter);
  app.use('/api/courses', coursesRouter);
  app.use('/api/enrollments', enrollmentsRouter);

  // 404 for api routes that don't exist
  app.use('/api', (req, res) => {
    res.status(404).json({ error: `No API route for ${req.method} ${req.originalUrl}` });
  });

  const indexHtml = path.join(FRONTEND_DIST, 'index.html');

  // serve the built vue files
  app.use(express.static(FRONTEND_DIST));

  // send index.html for other pages so refreshing /courses works
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (!fs.existsSync(indexHtml)) {
      return res
        .status(503)
        .type('text')
        .send('The frontend has not been built yet. Run "npm run build" from the project root, then restart.');
    }
    res.sendFile(indexHtml);
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
