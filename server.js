import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase, insertLogin, getLastUniqueUsernames } from './lib/database.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database on startup
async function startServer() {
  try {
    console.log('🚀 Initializing database...');
    await initializeDatabase();
    console.log('✅ Database ready!');
  } catch (error) {
    console.error('❌ Failed to initialize database:', error);
    process.exit(1);
  }

  // Start the Express server
  app.listen(PORT, () => {
    console.log(`\n🎬 MyMovieSite API server running on http://localhost:${PORT}`);
    console.log(`📝 POST http://localhost:${PORT}/api/login - Record a login`);
    console.log(`📖 GET http://localhost:${PORT}/api/logins/recent - Get last 15 unique logins\n`);
  });
}

/**
 * POST /api/login
 * Body: { username: string }
 * Records a new login in the database
 */
app.post('/api/login', async (req, res) => {
  try {
    const { username } = req.body;

    if (!username || typeof username !== 'string' || username.trim() === '') {
      return res.status(400).json({ error: 'Username is required and must be a non-empty string' });
    }

    await insertLogin(username.trim());
    console.log(`✅ API: Login recorded - ${username}`);

    res.json({
      success: true,
      message: `Login recorded for ${username}`,
      username: username.trim(),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('❌ API Error - POST /api/login:', error);
    res.status(500).json({ error: 'Failed to record login', details: error.message });
  }
});

/**
 * GET /api/logins/recent
 * Query params: ?limit=15 (optional, defaults to 15)
 * Returns the last N unique usernames
 */
app.get('/api/logins/recent', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 15;

    // Validate limit
    if (limit < 1 || limit > 100) {
      return res.status(400).json({ error: 'Limit must be between 1 and 100' });
    }

    const usernames = await getLastUniqueUsernames(limit);
    console.log(`✅ API: Retrieved ${usernames.length} unique logins`);

    res.json({
      success: true,
      count: usernames.length,
      usernames: usernames,
    });
  } catch (error) {
    console.error('❌ API Error - GET /api/logins/recent:', error);
    res.status(500).json({ error: 'Failed to retrieve logins', details: error.message });
  }
});

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'MyMovieSite API is running' });
});

/**
 * Root endpoint
 */
app.get('/', (req, res) => {
  res.json({
    message: 'MyMovieSite Login Database API',
    endpoints: {
      'POST /api/login': 'Record a login - body: { username: string }',
      'GET /api/logins/recent': 'Get last 15 unique logins - params: ?limit=15',
      'GET /api/health': 'Health check',
    },
  });
});

// Start the server
startServer();
