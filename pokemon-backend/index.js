require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
});

// Obtener 2 cartas aleatorias para iniciar
app.get('/api/game/start', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM cards ORDER BY RANDOM() LIMIT 2');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtener 1 nueva carta aleatoria
app.get('/api/game/next', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM cards ORDER BY RANDOM() LIMIT 1');
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Guardar puntuación
app.post('/api/leaderboard', async (req, res) => {
  const { player_name, score } = req.body;
  if (!player_name) return res.status(400).json({ error: "Nombre requerido" });
  
  try {
    await pool.query('INSERT INTO leaderboard (player_name, score) VALUES ($1, $2)', [player_name, score]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtener top 10
app.get('/api/leaderboard', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM leaderboard ORDER BY score DESC, created_at ASC LIMIT 10');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT} 🚀`);
});
