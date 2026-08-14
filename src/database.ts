import 'dotenv/config'; // This loads environment variables from a .env file into process.env
import mysql, { Pool } from 'mysql2/promise'; // This imports the mysql library and the Pool type for type safety

// This creates a connection pool to the MySQL database using environment variables for configuration
const pool: Pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// This exports the connection pool so it can be used in other parts of the application
export { pool };
