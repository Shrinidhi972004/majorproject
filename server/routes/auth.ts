import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { db } from '../db/database.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_SECRET } from '../middleware/adminAuth.js';

const router = Router();

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters').max(20, 'Username must be less than 20 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    const { email, username, password } = validatedData;

    // Check if user already exists
    const existingUser = await db.get<{ id: number }>(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email, username]
    );

    if (existingUser) {
      return res.status(400).json({ error: 'User with this email or username already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Insert user
    const result = await db.run(
      'INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)',
      [email, username, passwordHash]
    );

    // Initialize game progress for all games
    const games = ['phishing-detective', 'legislation-architect', 'cyber-judge'];
    for (const gameId of games) {
      await db.run(
        'INSERT INTO game_progress (user_id, game_id, level, xp, next_level_xp) VALUES (?, ?, 1, 0, 1000)',
        [result.lastID, gameId]
      );
    }

    // Generate JWT token
    const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
    const token = jwt.sign(
      { userId: result.lastID, email, username },
      jwtSecret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: result.lastID,
        email,
        username,
        total_xp: 0,
        level: 1,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    const { email, password } = validatedData;

    console.log('Login attempt for email:', email);

    // Find user
    const user = await db.get<{
      id: number;
      email: string;
      username: string;
      password_hash: string;
      total_xp: number;
      level: number;
    }>(
      'SELECT id, email, username, password_hash, total_xp, level FROM users WHERE email = ?',
      [email]
    );

    if (!user) {
      console.log('User not found for email:', email);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      console.log('Invalid password for user:', email);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    console.log('Login successful for user:', user.username);

    // Generate JWT token
    const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
    const token = jwt.sign(
      { userId: user.id, email: user.email, username: user.username },
      jwtSecret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        total_xp: user.total_xp,
        level: user.level,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin login
router.post('/admin/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    console.log('Admin login attempt:', { email, providedPassword: password ? '***' : 'missing' });
    console.log('Expected admin email:', ADMIN_EMAIL);

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check if credentials match fixed admin credentials
    const emailMatch = email.toLowerCase().trim() === ADMIN_EMAIL.toLowerCase().trim();
    const passwordMatch = password === ADMIN_PASSWORD;

    console.log('Credential check:', { emailMatch, passwordMatch });

    if (!emailMatch || !passwordMatch) {
      console.log('Admin login failed - invalid credentials');
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    console.log('Admin login successful');

    // Generate admin JWT token
    const token = jwt.sign(
      { adminId: 'admin', email: ADMIN_EMAIL, isAdmin: true },
      ADMIN_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Admin login successful',
      token,
      admin: {
        id: 'admin',
        email: ADMIN_EMAIL,
      },
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Verify token
router.get('/verify', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await db.get<{
      id: number;
      email: string;
      username: string;
      total_xp: number;
      level: number;
      games_played: number;
      average_score: number;
      badges_earned: number;
    }>(
      'SELECT id, email, username, total_xp, level, games_played, average_score, badges_earned FROM users WHERE id = ?',
      [req.userId]
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

