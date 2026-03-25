import express from "express";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize SQLite Database
const dbPath = path.join(process.cwd(), "usage.db");
console.log("Initializing database at:", dbPath);
let db: any;
try {
  if (typeof Database !== 'function') {
    throw new Error("Database is not a constructor. Check better-sqlite3 import.");
  }
  db = new Database(dbPath);
  
  // Check if we need to migrate from 'email' to 'uid'
  const tableInfo = db.prepare("PRAGMA table_info(usage)").all() as any[];
  const hasEmail = tableInfo.some(col => col.name === 'email');
  const hasUid = tableInfo.some(col => col.name === 'uid');

  if (hasEmail && !hasUid) {
    console.log("Migrating database: dropping old 'usage' table with 'email' column");
    db.exec("DROP TABLE usage");
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS usage (
      uid TEXT PRIMARY KEY,
      count INTEGER DEFAULT 0,
      last_reset_time INTEGER
    )
  `);
} catch (err) {
  console.error("Failed to initialize database:", err);
  // Fallback to in-memory or mock if needed, but for now just log
}

// Fallback in-memory store
const memoryUsage: Record<string, { count: number, last_reset_time: number }> = {};

async function startServer() {
  const app = express();
  const PORT = 3000;

  // 1. ABSOLUTELY FIRST: Google Verification & Bot Bypass
  app.use((req, res, next) => {
    const urlPath = req.path || '';
    const ua = (req.headers['user-agent'] || '').toLowerCase();
    
    // Serve verification files immediately with EXACT content Google expects
    if (urlPath.includes('google4aa2914151e618b2.html')) {
      console.log(`[VERIFICATION] Serving HTML file to: ${ua}`);
      return res.status(200).type('text/plain').send("google-site-verification: google4aa2914151e618b2.html");
    }
    if (urlPath.includes('googleQ05QZCQg1URtWremzLb0KeS-zkdkzTOuRdTIWGLqSqc.html')) {
      console.log(`[VERIFICATION] Serving Meta file to: ${ua}`);
      return res.status(200).type('text/plain').send("google-site-verification: googleQ05QZCQg1URtWremzLb0KeS-zkdkzTOuRdTIWGLqSqc.html");
    }

    // Aggressive bot detection to bypass platform interstitials
    const isBot = ua.includes('google') || 
                  ua.includes('bot') || 
                  ua.includes('inspection') || 
                  ua.includes('verification') ||
                  ua.includes('crawler') ||
                  ua.includes('lighthouse') ||
                  ua.includes('chrome-lighthouse') ||
                  ua.includes('gsa-crawler');

    // If it's a bot requesting the homepage, serve a MINIMAL page with ONLY the meta tag
    if (isBot && (urlPath === '/' || urlPath === '/index.html')) {
      console.log(`[VERIFICATION] Serving minimal HTML to bot: ${ua}`);
      res.status(200).type('text/html');
      return res.send(`<!DOCTYPE html><html><head><meta name="google-site-verification" content="Q05QZCQg1URtWremzLb0KeS-zkdkzTOuRdTIWGLqSqc" /><title>Verification</title></head><body>Verification Page</body></html>`);
    }

    if (urlPath.includes('robots.txt')) {
      return res.status(200).setHeader('Content-Type', 'text/plain').send("User-agent: *\nAllow: /\nSitemap: https://ais-pre-kuzfvx22cpzrfdtmwyf7lw-423931554082.asia-southeast1.run.app/sitemap.xml");
    }
    if (urlPath.includes('sitemap.xml')) {
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://ais-pre-kuzfvx22cpzrfdtmwyf7lw-423931554082.asia-southeast1.run.app/</loc>
    <lastmod>2026-03-18</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;
      return res.status(200).setHeader('Content-Type', 'application/xml').send(sitemap);
    }
    
    next();
  });

  app.use(cors());
  app.use(express.json());

  // Request Logger
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/ping", (req, res) => {
    res.json({ pong: true });
  });

  // Explicitly serve Google Verification file
  app.get("/google4aa2914151e618b2.html", (req, res) => {
    res.type('text/plain').send("google-site-verification: google4aa2914151e618b2.html");
  });

  app.get("/googleQ05QZCQg1URtWremzLb0KeS-zkdkzTOuRdTIWGLqSqc.html", (req, res) => {
    res.type('text/html').send("google-site-verification: googleQ05QZCQg1URtWremzLb0KeS-zkdkzTOuRdTIWGLqSqc.html");
  });

  // API Endpoint for Usage Checking (No Increment)
  app.post("/api/v1/usage/check", async (req, res) => {
    const { uid, plan } = req.body;

    if (!uid) {
      return res.status(401).json({ error: "Please login" });
    }

    if (plan === 'pro' || plan === 'business') {
      return res.json({ allowed: true });
    }

    try {
      const now = Date.now();
      const twentyFourHours = 24 * 60 * 60 * 1000;
      let userUsage: any;

      if (db) {
        userUsage = db.prepare("SELECT * FROM usage WHERE uid = ?").get(uid);
      } else {
        userUsage = memoryUsage[uid];
      }

      if (userUsage) {
        if (now - userUsage.last_reset_time > twentyFourHours) {
          return res.json({ allowed: true, count: 0 });
        }

        if (userUsage.count >= 2) {
          const timeLeft = twentyFourHours - (now - userUsage.last_reset_time);
          return res.json({ 
            allowed: false,
            error: "Daily limit reached (2 images/24h).",
            timeLeft: timeLeft,
            resetTime: userUsage.last_reset_time + twentyFourHours
          });
        }
        return res.json({ allowed: true, count: userUsage.count });
      } else {
        return res.json({ allowed: true, count: 0 });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // API Endpoint for Usage Increment
  app.post("/api/v1/usage/increment", async (req, res) => {
    const { uid, plan } = req.body;

    if (!uid || plan === 'pro' || plan === 'business') {
      return res.json({ success: true });
    }

    try {
      const now = Date.now();
      const twentyFourHours = 24 * 60 * 60 * 1000;
      let userUsage: any;

      if (db) {
        userUsage = db.prepare("SELECT * FROM usage WHERE uid = ?").get(uid);
      } else {
        userUsage = memoryUsage[uid];
      }

      if (userUsage) {
        if (now - userUsage.last_reset_time > twentyFourHours) {
          if (db) {
            db.prepare("UPDATE usage SET count = 1, last_reset_time = ? WHERE uid = ?").run(now, uid);
          } else {
            memoryUsage[uid] = { count: 1, last_reset_time: now };
          }
        } else {
          if (db) {
            db.prepare("UPDATE usage SET count = count + 1 WHERE uid = ?").run(uid);
          } else {
            memoryUsage[uid].count += 1;
          }
        }
      } else {
        if (db) {
          db.prepare("INSERT INTO usage (uid, count, last_reset_time) VALUES (?, 1, ?)").run(uid, now);
        } else {
          memoryUsage[uid] = { count: 1, last_reset_time: now };
        }
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // API Endpoint for AI Editing (DEPRECATED: Moving to frontend)
  app.post("/api/edit", async (req, res) => {
    res.status(410).json({ error: "Please use frontend Gemini API calls directly." });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
