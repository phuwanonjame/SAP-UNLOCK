// db.js
import mysql from "mysql2/promise";

export const db = await mysql.createPool({
  host: "localhost",
  user: "root",
  password: "Samart@db123",
  database: "budget_system",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
