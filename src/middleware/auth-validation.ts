import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.js';

export const registerSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters long')
    .max(50, 'Username must not exceed 50 characters'),
  email: z.email('Invalid email address'),
  password: z
    .string()
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      'Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character',
    ),
});

export const loginSchema = z.object({
  email: z.email('Invalid email address'),
  password: z.string(),
});

export const validateRegistrationData = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = registerSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      error: 'Validation failed',
      details: result.error.issues.map((issue) => issue.message),
    });
  }

  next();
};

export const validateLoginData = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      error: 'Validation failed',
      details: result.error.issues.map((issue) => issue.message),
    });
  }

  next();
};

export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      error: 'Authorization token required',
    });
  }

  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Token must be in the format: Bearer <token>',
    });
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix

  const payload = verifyToken(token); // Assuming verifyToken returns the payload or null if invalid

  if (!payload) {
    return res.status(401).json({
      error: 'Invalid or expired token',
    });
  }

  req.user = { id: payload.id }; // Attach user info to request object

  next();
};
