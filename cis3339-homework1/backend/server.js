const { MONGODB_URI, PORT } = require('./src/config');
const { connectDatabase } = require('./src/db');
const { createApp } = require('./src/app');

async function start() {
  // connect to the database first
  try {
    await connectDatabase(MONGODB_URI);
  } catch (err) {
    console.error('\nCould not connect to MongoDB.');
    console.error(`  URI: ${MONGODB_URI}`);
    console.error(`  Reason: ${err.message}`);
    console.error('  Make sure MongoDB Community Edition is installed and running locally.\n');
    process.exit(1);
  }

  // then start the server
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

start();
