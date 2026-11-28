// load the .env file from the backend folder
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const MONGODB_URI = process.env.MONGODB_URI;

// stop the app if there is no database url
if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set. Add it to backend/.env.');
  process.exit(1);
}

module.exports = {
  MONGODB_URI,
  PORT: Number(process.env.PORT) || 3000,
  // folder where the built vue app goes
  FRONTEND_DIST: path.join(__dirname, '..', '..', 'frontend', 'dist'),
};
