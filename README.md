# News API

A REST API built with Express.js and TypeScript, using MySQL (via `mysql2`) for storage, JWT
for authentication, and bcrypt for password hashing.

## Tech stack

- Express.js 5 + TypeScript
- MySQL (`mysql2`)
- JWT (`jsonwebtoken`) for authentication
- bcrypt for password hashing
- Zod for request validation

## Prerequisites

- Node.js 20+
- A running MySQL server

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file in the project root with the following variables:

| Variable      | Description                                     |
| ------------- | ----------------------------------------------- |
| `PORT`        | Port the server listens on (defaults to `3000`) |
| `DB_HOST`     | MySQL host, e.g. `localhost`                    |
| `DB_USER`     | MySQL user                                      |
| `DB_PASSWORD` | MySQL password                                  |
| `DB_NAME`     | Database name, e.g. `news`                      |
| `JWT_SECRET`  | Secret used to sign/verify JWTs                 |

Example:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=news
JWT_SECRET=your-secret-key
```

## Database setup

Create the database, then run [schema.sql](schema.sql) against it to create the `users` and
`articles` tables:

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS news"
mysql -u root -p news < schema.sql
```

## Running the project

```bash
npm run dev     # start in watch mode (tsx)
npm run build   # compile TypeScript to dist/
npm run start   # run the compiled build (requires npm run build first)
```

The server logs `Server is running at http://localhost:<PORT>` once started.

## API endpoints

| Method | Path                           | Auth required                         | Description                                                 |
| ------ | ------------------------------ | ------------------------------------- | ----------------------------------------------------------- |
| POST   | `/auth/register`               | No                                    | Register a new user (hashes and stores the password)        |
| POST   | `/auth/login`                  | No                                    | Authenticate and receive a JWT                              |
| GET    | `/articles`                    | No                                    | List all articles with author info                          |
| POST   | `/articles`                    | Yes (`Authorization: Bearer <token>`) | Create a new article                                        |
| GET    | `/users`                       | No                                    | List users (paginated via `?page=&limit=`)                  |
| GET    | `/users/:id`                   | No                                    | Get a single user                                           |
| PUT    | `/users/:id`                   | Yes                                   | Update a user (only the owner can update their own account) |
| PATCH  | `/users/:id`                   | No                                    | Partially update a user                                     |
| DELETE | `/users/:id`                   | No                                    | Delete a user                                               |
| GET    | `/users/:id/article`           | No                                    | List articles submitted by a user                           |
| GET    | `/users/:id/article-with-user` | No                                    | List a user's articles joined with author info              |

## Testing

Endpoints were manually verified end-to-end with Postman, covering both the success and
error paths (invalid credentials, missing/invalid JWT, validation failures, duplicate
registration).
