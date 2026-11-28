const mongoose = require('mongoose');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

// stops people from sending things like {"$ne": null} in queries
mongoose.set('sanitizeFilter', true);
mongoose.set('strictQuery', true);

// connect to mongodb
async function connectDatabase(uri) {
  await mongoose.connect(uri, {
    // give up after 5 seconds if mongo is not running
    serverSelectionTimeoutMS: 5000,
  });

  // create the collections and indexes if they don't exist yet
  await Promise.all([Student.init(), Course.init(), Enrollment.init()]);

  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected.'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected.'));

  const { host, port, name } = mongoose.connection;
  console.log(`Connected to MongoDB at ${host}:${port}/${name}`);
}

module.exports = { connectDatabase };
