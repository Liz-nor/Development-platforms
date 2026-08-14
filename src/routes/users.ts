import {
  validateUserId,
  validateRequiredUserData,
  validatePartialUserData,
} from '../middleware/user-validation.js';
import { Router } from 'express';
import { ResultSetHeader } from 'mysql2';
import { pool } from '../database.js';
import { User, Article, ArticleByUser, UserResponse } from '../interfaces.js';
import { authenticateToken } from '../middleware/auth-validation.js';

const router = Router();

router.get('/', async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const offset = (page - 1) * limit;

  console.log('page ', page);
  console.log('limit ', limit);
  console.log('offset ', offset);

  try {
    const [rows] = await pool.execute(
      'select id, username, email from users limit ? offset ?',
      [limit.toString(), offset.toString()],
    );
    const users = rows as UserResponse[];
    res.json(users);
  } catch (error) {
    console.error('Error', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.get('/:id', validateUserId, async (req, res) => {
  try {
    const userId = Number(req.params.id);

    const [rows] = await pool.execute(
      'select id, username, email from users where id = ?',
      [userId],
    );
    const users = rows as UserResponse[];

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(users[0]);
  } catch (error) {
    console.error('Error', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

router.get('/:id/article', async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const [rows] = await pool.execute(
      `
    SELECT
        articles.id,
        articles.title,
        articles.content,
        articles.category,
        articles.submitted_by,
        articles.created_at
    FROM articles
    WHERE articles.submitted_by = ?
    ORDER BY articles.created_at DESC
    `,
      [userId],
    );

    const article = rows as Article[];
    res.json(article);
  } catch (error) {
    console.error('Error fetching user article:', error);
    res.status(500).json({ error: 'Failed to fetch user article' });
  }
});

router.get('/:id/article-with-user', async (req, res) => {
  const userId = Number(req.params.id);

  const [rows] = await pool.execute(
    `
    SELECT
    articles.id,
    articles.title,
    articles.content,
    articles.category,
    articles.submitted_by,
    articles.created_at,
    users.username,
    users.email
    FROM articles
    INNER JOIN users ON articles.submitted_by = users.id
    WHERE users.id = ?
`,
    [userId],
  );

  const article = rows as ArticleByUser[];
  res.json(article);
});

router.post('/', validateRequiredUserData, async (req, res) => {
  const { username, email } = req.body;

  try {
    const [result]: [ResultSetHeader, any] = await pool.execute(
      'insert into users (username, email) values (?, ?)',
      [username, email],
    );

    const user: User = { id: result.insertId, username, email };

    res.status(201).json(user);
  } catch (error) {
    console.error('Error', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

router.put(
  '/:id',
  validateUserId,
  validateRequiredUserData,
  authenticateToken,
  async (req, res) => {
    try {
      const userId = Number(req.params.id); // This gets the user ID from the request parameters and converts it to a number
      const { username, email } = req.body; // This gets the username and email from the request body

      if (Number(req.user!.id) !== userId) {
        return res.status(403).json({
          error: 'Users can only update their own account',
        });
      }
      const [result]: [ResultSetHeader, any] = await pool.execute(
        'update users set username = ?, email = ? where id =?',
        [username, email, userId],
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          error: 'User not found',
        });
      }

      const user: User = { id: userId, username, email };

      res.json(user);
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({
        error: 'Failed to update user',
      });
    }
  },
);

router.patch(
  '/:id',
  validateUserId,
  validatePartialUserData,
  async (req, res) => {
    const userId = Number(req.params.id);
    const { username, email } = req.body;

    const fieldsToUpdate = [];
    const values = [];

    if (username) {
      fieldsToUpdate.push('username = ?');
      values.push(username);
    }

    if (email) {
      fieldsToUpdate.push('email = ?');
      values.push(email);
    }

    values.push(userId);

    try {
      const query = `update users set ${fieldsToUpdate.join(
        ', ',
      )} where id = ?`;

      const [result]: [ResultSetHeader, any] = await pool.execute(
        query,
        values,
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      const [rows] = await pool.execute(
        'select id, username, email from users where id = ?',
        [userId],
      );

      const users = rows as UserResponse[];
      const user = users[0];

      res.json(user);
    } catch (error) {
      console.error('Error', error);
      res.status(500).json({ error: 'Failed to update user' });
    }
  },
);

router.delete('/:id', validateUserId, async (req, res) => {
  try {
    const userId = Number(req.params.id); // This gets the user ID from the request parameters and converts it to a number

    const [result]: [ResultSetHeader, any] = await pool.execute(
      'DELETE FROM users WHERE id = ?',
      [userId],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        error: 'User not found',
      });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({
      error: 'Failed to delete user',
    });
  }
});

export default router;
