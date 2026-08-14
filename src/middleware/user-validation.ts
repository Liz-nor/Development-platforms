import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';

export const requiredUserSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters long')
    .max(50, 'Username must not exceed 50 characters'),
  email: z.email('Invalid email address'),
});

export const userIdSchema = z.object({
  id: z.string().regex(/^\d+$/, 'User ID must be a number').transform(Number),
});

export const partialUserSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters long')
    .max(50, 'Username must not exceed 50 characters')
    .optional(),
  email: z.email('Invalid email address').optional(),
});

export const validateRequiredUserData = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = requiredUserSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      error: 'Validation failed',
      details: result.error.issues.map((issue) => issue.message),
    });
  }

  next();
};

export const validateUserId = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = userIdSchema.safeParse(req.params);

  if (!result.success) {
    return res.status(400).json({
      error: 'Validation failed',
      details: result.error.issues.map((issue) => issue.message),
    });
  }

  next();
};

export const validatePartialUserData = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = partialUserSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      error: 'Validation failed',
      details: result.error.issues.map((issue) => issue.message),
    });
  }

  next();
};
