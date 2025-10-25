import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import session from "express-session";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";

const app = express();
const PORT = 4000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
// Allow requests from local static dev servers (Live Server on :5500) so
// previewing the frontend while the backend runs on :4000 works.
app.use(
  cors({ origin: ["http://localhost:5500", "http://127.0.0.1:5500"], credentials: true })
);
app.use(
  session({
    secret: "teluguStoriesSecret",
    resave: false,
    saveUninitialized: true,
  })
);

// Database
let db;
(async () => {
  db = await open({
    filename: "./db/users.db",
    driver: sqlite3.Database,
  });
  await db.exec(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    phone TEXT UNIQUE,
    pin TEXT
  )`);
})();

// --- Routes ---

// Serve Login Page
app.get("/", (req, res) => {
  res.sendFile(path.resolve("public/login.html"));
});

// Register or Login
app.post("/login", async (req, res) => {
  const { name, phone, pin } = req.body;

  if (!name || !phone || !pin) {
    return res.status(400).send("All fields required");
  }

  // Check if user exists
  const user = await db.get("SELECT * FROM users WHERE phone = ?", [phone]);
  if (!user) {
    await db.run("INSERT INTO users (name, phone, pin) VALUES (?, ?, ?)", [
      name,
      phone,
      pin,
    ]);
  } else if (user.pin !== pin) {
    return res.status(401).send("Incorrect PIN");
  }

  req.session.user = { name, phone };
  res.redirect("/index.html");
});

// Logout
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

// Protect main page
app.get("/index.html", (req, res, next) => {
  if (!req.session.user) return res.redirect("/");
  next();
});

// Start server
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
