const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const PORT = 3001;

// Connect to DB
const db = new sqlite3.Database('./recipes.db');

// GET /api/recipes (Pagination + Sorted by Rating)
app.get('/api/recipes', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  db.all(`SELECT * FROM recipes ORDER BY rating DESC LIMIT ? OFFSET ?`,
    [limit, offset], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      
      db.get("SELECT COUNT(*) as total FROM recipes", (err, count) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ page, limit, total: count.total, data: rows });
      });
    });
});

// GET /api/recipes/search (filters)
app.get('/api/recipes/search', (req, res) => {
  let conditions = [];
  let values = [];

  if (req.query.title) {
    conditions.push("title LIKE ?");
    values.push(`%${req.query.title}%`);
  }
  if (req.query.cuisine) {
    conditions.push("cuisine = ?");
    values.push(req.query.cuisine);
  }
  if (req.query.total_time) {
    const operator = req.query.total_time.match(/<=|>=|=|<|>/);
    const val = parseInt(req.query.total_time.replace(operator, ''));
    conditions.push(`total_time ${operator} ?`);
    values.push(val);
  }
  if (req.query.rating) {
    const operator = req.query.rating.match(/<=|>=|=|<|>/);
    const val = parseFloat(req.query.rating.replace(operator, ''));
    conditions.push(`rating ${operator} ?`);
    values.push(val);
  }
  if (req.query.calories) {
    const operator = req.query.calories.match(/<=|>=|=|<|>/);
    const val = parseInt(req.query.calories.replace(operator, ''));
    conditions.push(`CAST(json_extract(nutrients, '$.calories') AS INT) ${operator} ?`);
    values.push(val);
  }

  const sql = `
    SELECT * FROM recipes 
    ${conditions.length ? "WHERE " + conditions.join(" AND ") : ""}
    ORDER BY rating DESC`;

  db.all(sql, values, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ data: rows });
  });
});

app.listen(PORT, () => console.log(`✅ API running at http://localhost:${PORT}`));