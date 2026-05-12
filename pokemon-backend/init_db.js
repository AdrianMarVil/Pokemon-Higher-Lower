require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
});

async function initDB() {
  try {
    console.log('Creando tablas...');
    await pool.query(`
      DROP TABLE IF EXISTS cards;
      DROP TABLE IF EXISTS leaderboard;
      
      CREATE TABLE cards (
        id SERIAL PRIMARY KEY,
        card_id VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        image_url TEXT NOT NULL,
        price DECIMAL(10, 2) NOT NULL
      );

      CREATE TABLE leaderboard (
        id SERIAL PRIMARY KEY,
        player_name VARCHAR(100) NOT NULL,
        score INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Tablas creadas correctamente.');

    console.log('Descargando cartas de Charizard desde la API de Pokémon TCG...');
    const response = await fetch('https://api.pokemontcg.io/v2/cards?q=name:charizard');
    const data = await response.json();
    
    // Filtrar las cartas que tienen datos de precio (cardmarket)
    const cards = data.data.filter(c => c.cardmarket && c.cardmarket.prices && c.cardmarket.prices.averageSellPrice);
    
    console.log(`Se encontraron ${cards.length} cartas de Charizard con precio.`);
    
    for (const card of cards) {
      const price = card.cardmarket.prices.averageSellPrice;
      await pool.query(
        'INSERT INTO cards (card_id, name, image_url, price) VALUES ($1, $2, $3, $4)',
        [card.id, card.name, card.images.large || card.images.small, price]
      );
    }
    
    console.log('¡Base de datos inicializada y poblada con éxito!');
  } catch (error) {
    console.error('Error inicializando la base de datos:', error);
  } finally {
    pool.end();
  }
}

initDB();
