import dotenv from 'dotenv';
import express from 'express';
import userRoutes from './routes/users.js';
import articleRoutes from './routes/articles.js';
import authRoutes from './routes/auth.js';
dotenv.config(); // Load environment variables from .env file

const app = express(); // Create an instance of the Express application

app.use(express.json()); // Middleware to parse incoming JSON requests
const port = process.env.PORT || 3000;

app.use('/users', userRoutes);
app.use('/articles', articleRoutes);
app.use('/auth', authRoutes);

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
