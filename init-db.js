/**
 * Database Initialization Script
 * Run this ONCE to set up your database and create the login_logs table
 * 
 * Usage: node init-db.js
 */

import { initializeDatabase, getLastUniqueUsernames } from './lib/database.js';

async function main() {
  console.log('\n🗄️  MyMovieSite Database Initialization\n');
  console.log('-----------------------------------\n');

  try {
    console.log('📝 Step 1: Creating database and login_logs table...');
    await initializeDatabase();
    console.log('✅ Database initialized successfully!\n');

    console.log('📖 Step 2: Testing database connection...');
    const usernames = await getLastUniqueUsernames(15);
    console.log(`✅ Database connection working! (Found ${usernames.length} existing logins)\n`);

    console.log('-----------------------------------');
    console.log('✨ Database setup complete!\n');
    console.log('Next steps:');
    console.log('1. Update your .env file with BUNNY_DATABASE_URL and BUNNY_DATABASE_TOKEN');
    console.log('2. Run: npm install express cors');
    console.log('3. Start the server: node server.js');
    console.log('4. Your API will be available at: http://localhost:3000\n');

  } catch (error) {
    console.error('\n❌ Error during database initialization:');
    console.error(error.message);
    console.error('\nTroubleshooting:');
    console.error('- Make sure .env file has BUNNY_DATABASE_URL and BUNNY_DATABASE_TOKEN');
    console.error('- Check that your Bunny database credentials are correct');
    console.error('- Verify your internet connection\n');
    process.exit(1);
  }
}

main();
