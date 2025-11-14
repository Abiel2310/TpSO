require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const {
  DB_HOST = 'localhost',
  DB_PORT = 3306,
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = 'container_db',
  PORT = 3000
} = process.env;

// Pool de conexiones
const pool = mysql.createPool({
  host: DB_HOST,
  port: DB_PORT,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Ruta principal para devolver la tabla en JSON
app.get('/archivo_rows', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, `row` FROM archivo_rows ORDER BY id ASC');
    // rows es un array de objetos { id: 1, row: "..." }
    res.json(rows);
  } catch (err) {
    console.error('DB error:', err);
    res.status(500).json({ error: 'Error al leer la base de datos' });
  }
});

// salud / root
app.get('/', (req, res) => res.send('Servicio activo. Ir a /archivo_rows para JSON.'));

// arrancar servidor
app.listen(Number(PORT), () => {
  console.log(`API escuchando en http://localhost:${PORT} - BD: ${DB_NAME}@${DB_HOST}:${DB_PORT}`);
});
