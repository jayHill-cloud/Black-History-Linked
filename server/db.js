require("dotenv").config();

const { Pool } = require("pg");

const connectionTimeoutMillis = 5000;

// Use Render PostgreSQL when DATABASE_URL is provided.
// Otherwise, use your existing local PostgreSQL settings.
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis,
    })
  : new Pool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectionTimeoutMillis,
    });

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL connection error:", error.message);
});

module.exports = pool;
