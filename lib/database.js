import { createClient } from '@libsql/client';
import dotenv from 'dotenv';

dotenv.config();

// Create the database client
const client = createClient({
  url: process.env.BUNNY_DATABASE_URL,
  authToken: process.env.BUNNY_DATABASE_TOKEN,
});

/**
 * Initialize the database and create the login_logs table if it doesn't exist
 */
export async function initializeDatabase() {
  try {
    await client.execute(`
      CREATE TABLE IF NOT EXISTS login_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize database:', error);
    throw error;
  }
}

/**
 * Insert a new login record with username and timestamp
 * @param {string} username - The username to log
 */
export async function insertLogin(username) {
  try {
    await client.execute({
      sql: 'INSERT INTO login_logs (username, timestamp) VALUES (?, ?)',
      args: [username, new Date().toISOString()],
    });
    console.log(`✅ Login recorded for user: ${username}`);
  } catch (error) {
    console.error('❌ Failed to insert login:', error);
    throw error;
  }
}

/**
 * Get the last N unique usernames ordered by most recent login
 * @param {number} limit - Number of unique usernames to retrieve (default: 15)
 * @returns {Promise<string[]>} Array of unique usernames
 */
export async function getLastUniqueUsernames(limit = 15) {
  try {
    const result = await client.execute(`
      SELECT username 
      FROM login_logs
      GROUP BY username
      ORDER BY MAX(timestamp) DESC
      LIMIT ?
    `, [limit]);

    // Extract usernames from result rows
    const usernames = result.rows.map(row => row.username);
    console.log(`✅ Retrieved ${usernames.length} unique usernames from database`);
    return usernames;
  } catch (error) {
    console.error('❌ Failed to retrieve usernames:', error);
    return [];
  }
}

/**
 * Get all login records (for debugging/admin purposes)
 */
export async function getAllLoginRecords() {
  try {
    const result = await client.execute(`
      SELECT id, username, timestamp 
      FROM login_logs
      ORDER BY timestamp DESC
    `);
    return result.rows;
  } catch (error) {
    console.error('❌ Failed to retrieve all records:', error);
    return [];
  }
}

/**
 * Clear all login records (use with caution - admin only)
 */
export async function clearAllRecords() {
  try {
    await client.execute('DELETE FROM login_logs');
    console.log('⚠️ All login records cleared');
  } catch (error) {
    console.error('❌ Failed to clear records:', error);
    throw error;
  }
}

// Export client for direct use if needed
export default client;
