import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('database.sqlite');

// Initialize database tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    company TEXT,
    role TEXT DEFAULT 'user',
    preferences TEXT
  );
  
  CREATE TABLE IF NOT EXISTS itineraries (
    id TEXT PRIMARY KEY,
    user_email TEXT NOT NULL,
    data TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post('/api/signup', (req, res) => {
    const { name, email, password, company, preferences } = req.body;
    try {
      const stmt = db.prepare('INSERT INTO users (name, email, password, company, preferences) VALUES (?, ?, ?, ?, ?)');
      stmt.run(name, email, password, company, JSON.stringify(preferences || {}));
      res.json({ success: true, user: { name, email, company, role: 'user' } });
    } catch (error: any) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        res.status(400).json({ error: 'Email already exists' });
      } else {
        res.status(500).json({ error: 'Database error' });
      }
    }
  });

  app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    // Admin login bypass
    if (email === 'admin@overnoe.com' && password === 'man8899ish@') {
      return res.json({ success: true, user: { name: 'Admin', email, company: 'Overnoe', role: 'admin' } });
    }

    try {
      const stmt = db.prepare('SELECT * FROM users WHERE email = ? AND password = ?');
      const user = stmt.get(email, password) as any;
      
      if (user) {
        res.json({ success: true, user: { name: user.name, email: user.email, company: user.company, role: user.role } });
      } else {
        res.status(401).json({ error: 'Invalid email or password' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Database error' });
    }
  });

  app.get('/api/users', (req, res) => {
    try {
      const stmt = db.prepare('SELECT id, name, email, company, role, preferences FROM users');
      const users = stmt.all() as any[];
      // Parse preferences
      const parsedUsers = users.map(u => ({
        ...u,
        preferences: u.preferences ? JSON.parse(u.preferences) : {}
      }));
      res.json(parsedUsers);
    } catch (error) {
      res.status(500).json({ error: 'Database error' });
    }
  });

  // Itinerary routes
  app.get('/api/itineraries', (req, res) => {
    const { email } = req.query;
    try {
      let stmt;
      let itineraries;
      if (email) {
        stmt = db.prepare('SELECT * FROM itineraries WHERE user_email = ? ORDER BY created_at DESC');
        itineraries = stmt.all(email) as any[];
      } else {
        stmt = db.prepare('SELECT * FROM itineraries ORDER BY created_at DESC');
        itineraries = stmt.all() as any[];
      }
      
      const parsedItineraries = itineraries.map(i => JSON.parse(i.data));
      res.json(parsedItineraries);
    } catch (error) {
      res.status(500).json({ error: 'Database error' });
    }
  });

  app.post('/api/itineraries', (req, res) => {
    const itinerary = req.body;
    const email = itinerary.userEmail; // Assuming the client sends this
    try {
      const stmt = db.prepare('INSERT OR REPLACE INTO itineraries (id, user_email, data) VALUES (?, ?, ?)');
      stmt.run(itinerary.id, email, JSON.stringify(itinerary));
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Database error' });
    }
  });

  app.delete('/api/itineraries/:id', (req, res) => {
    const { id } = req.params;
    try {
      const stmt = db.prepare('DELETE FROM itineraries WHERE id = ?');
      stmt.run(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Database error' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
