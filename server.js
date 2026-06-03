const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('./config');
const userStore = require('./userStore');
const authenticateToken = require('./authMiddleware');

const app = express();

// Middleware to parse JSON request bodies
app.use(express.json());

// Simple request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

/**
 * POST /register
 * Register a new user with username and password
 * 
 * Request body:
 * {
 *   "username": "string",
 *   "password": "string"
 * }
 */
app.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ 
        error: 'Username and password are required.' 
      });
    }

    // Validate username format
    if (username.length < 3) {
      return res.status(400).json({ 
        error: 'Username must be at least 3 characters long.' 
      });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({ 
        error: 'Password must be at least 6 characters long.' 
      });
    }

    // Check if user already exists
    if (userStore.userExists(username)) {
      return res.status(409).json({ 
        error: 'Username already exists.' 
      });
    }

    // Hash password with bcrypt (10 rounds is a good balance)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = userStore.createUser(username, hashedPassword);

    // Return success (don't send password back)
    res.status(201).json({
      message: 'User registered successfully.',
      user: {
        id: newUser.id,
        username: newUser.username,
        createdAt: newUser.createdAt
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      error: 'Internal server error during registration.' 
    });
  }
});

/**
 * POST /login
 * Authenticate user and return JWT token
 * 
 * Request body:
 * {
 *   "username": "string",
 *   "password": "string"
 * }
 */
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ 
        error: 'Username and password are required.' 
      });
    }

    // Find user
    const user = userStore.findByUsername(username);
    
    if (!user) {
      // Don't reveal if username exists or not (security best practice)
      return res.status(401).json({ 
        error: 'Invalid username or password.' 
      });
    }

    // Compare password with hashed password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: 'Invalid username or password.' 
      });
    }

    // Create JWT token with user info (don't include password)
    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username 
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    // Return token and user info
    res.json({
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        username: user.username
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      error: 'Internal server error during login.' 
    });
  }
});

/**
 * GET /profile
 * Protected route - requires valid JWT token
 * Returns user profile information
 * 
 * Headers:
 * Authorization: Bearer <token>
 */
app.get('/profile', authenticateToken, (req, res) => {
  try {
    // User info is already attached by authenticateToken middleware
    const { username } = req.user;

    // Get full user details from store
    const user = userStore.findByUsername(username);

    if (!user) {
      return res.status(404).json({ 
        error: 'User not found.' 
      });
    }

    // Return user profile (without password)
    res.json({
      profile: {
        id: user.id,
        username: user.username,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ 
      error: 'Internal server error while fetching profile.' 
    });
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'JWT Authentication API',
    endpoints: {
      register: 'POST /register',
      login: 'POST /login',
      profile: 'GET /profile (protected)'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Endpoint not found.' 
  });
});

// Start server
app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
  console.log(`JWT token expiration: ${config.jwtExpiresIn}`);
});
