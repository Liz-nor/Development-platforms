import { Router } from 'express';
import { ResultSetHeader } from 'mysql2';
import { pool } from '../database.js';
import { Article, ArticleByUser } from '../interfaces.js';
import { authenticateToken } from '../middleware/auth-validation.js';
import { validateArticleData } from '../middleware/article-validation.js';

const router = Router();

// GET /articles - Retrieve all articles with user information
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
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
    ORDER BY articles.created_at DESC
    `);

    const articles = rows as ArticleByUser[];
    res.json(articles);
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ error: 'Failed to fetch articles' });
  }
});

// POST /articles - Create an article (requires authentication)
router.post('/', authenticateToken, validateArticleData, async (req, res) => {
  try {
    const { title, content, category } = req.body;
    const submittedBy = req.user!.id;

    const [result]: [ResultSetHeader, any] = await pool.execute(
      'INSERT INTO articles (title, content, category, submitted_by) VALUES (?, ?, ?, ?)',
      [title, content, category, submittedBy],
    );

    const article: Article = {
      id: result.insertId,
      title,
      content,
      category,
      submitted_by: submittedBy,
      created_at: new Date(),
    };

    res.status(201).json(article);
  } catch (error) {
    console.error('Error creating article:', error);
    res.status(500).json({ error: 'Failed to create article' });
  }
});

export default router;
