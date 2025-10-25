// setup_db.js
import sqlite3 from "sqlite3";
import { open } from "sqlite";

async function setup() {
  const db = await open({
    filename: "./db/users.db",
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      pin TEXT NOT NULL
    )
  `);

  console.log("✅ Database setup complete! users.db created in /db folder");
  await db.close();
}

setup().catch((err) => console.error("❌ Error setting up database:", err));
