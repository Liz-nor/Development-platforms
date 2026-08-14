import 'dotenv/config';
import { Router } from 'express';
import bcrypt from 'bcrypt';
import { ResultSetHeader } from 'mysql2';
import { pool } from '../database.js';
import {
  validateRegistrationData,
  validateLoginData,
} from '../middleware/auth-validation.js';
import { User, UserResponse } from '../interfaces.js';
import { generateToken } from '../utils/jwt.js';

const router = Router();

router.post('/register', validateRegistrationData, async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Check if user already exists
    const [rows] = await pool.execute(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email, username],
    );
    const existingUsers = rows as User[];

    if (existingUsers.length > 0) {
      return res.status(409).json({
        error: 'User with this email or username already exists',
      });
    }

    // Hash the password using bcrypt
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create the user in database
    const [result]: [ResultSetHeader, any] = await pool.execute(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      [username, email, hashedPassword],
    );

    // Return user info (without password)
    const userResponse: UserResponse = {
      id: result.insertId,
      username,
      email,
    };

    res.status(201).json({
      message: 'User registered successfully',
      user: userResponse,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Failed to register user',
    });
  }
});

router.post('/login', validateLoginData, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const [rows] = await pool.execute(
      'SELECT id, username, email, password_hash FROM users WHERE email = ?',
      [email],
    );
    const users = rows as User[];

    if (users.length === 0) {
      return res.status(401).json({
        error: 'Invalid email or password',
      });
    }

    const user = users[0];

    // Verify password using bcrypt
    const validPassword = await bcrypt.compare(password, user.password_hash!);

    if (!validPassword) {
      return res.status(401).json({
        error: 'Invalid email or password',
      });
    }

    // Generate JWT token
    const token = generateToken(user.id);

    // Return user info and token
    const userResponse: UserResponse = {
      id: user.id,
      username: user.username,
      email: user.email,
    };

    res.json({
      message: 'Login successful',
      user: userResponse,
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Failed to log in',
    });
  }
});

export default router;
