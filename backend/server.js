// Petit serveur Node.js + MySQL (express + mysql2)

const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());

// Configuration via variables d'environnement
const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER || 'appuser',
  password: process.env.DB_PASSWORD || 'apppassword',
  database: process.env.DB_NAME || 'appdb',
  waitForConnections: true,
};

const PORT = process.env.PORT || 3000;

// Crée une connexion pool (meilleur pour les conteneurs)
let pool;

async function initDb() {
  // Création du pool de connexions
  pool = mysql.createPool(DB_CONFIG);

  // Créer la table si elle n'existe pas (simple table "books")
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS books (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      author VARCHAR(255),
      year INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;
  `;

  const conn = await pool.getConnection();
  try {
    await conn.query(createTableSQL);
    console.log('Table "books" ready.');
  } finally {
    conn.release();
  }
}

// Route de test
app.get('/', (req, res) => {
  res.json({ message: 'API Node.js + MySQL', status: 'ok' });
});

// Lister les livres
app.get('/books', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM books ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur lecture base' });
  }
});

// Ajouter un livre (body: { title, author, year })
app.post('/books', async (req, res) => {
  const { title, author, year } = req.body;
  if (!title) return res.status(400).json({ error: 'title requis' });
  try {
    const [result] = await pool.query('INSERT INTO books (title, author, year) VALUES (?, ?, ?)', [title, author || null, year || null]);
    const [rows] = await pool.query('SELECT * FROM books WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur insertion base' });
  }
});

// Supprimer un livre
app.delete('/books/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    await pool.query('DELETE FROM books WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur suppression' });
  }
});

// Démarrage : initialiser la DB puis écouter
(async () => {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Backend démarré sur le port ${PORT}`);
    });
  } catch (err) {
    console.error('Erreur démarrage:', err);
    process.exit(1);
  }
})();
