const mongoose = require('mongoose');

// send 503 if the database is not connected
function requireDatabase(req, res, next) {
  // 1 means connected
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'The database is unavailable. Please try again shortly.' });
  }
  next();
}

module.exports = requireDatabase;
