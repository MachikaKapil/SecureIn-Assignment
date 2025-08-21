const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

// open DB (file recipes.db created in project folder)
let db = new sqlite3.Database('./recipes.db');

const data = JSON.parse(fs.readFileSync('US_recipes.json', 'utf-8'));

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cuisine TEXT,
    title TEXT,
    rating REAL,
    prep_time INTEGER,
    cook_time INTEGER,
    total_time INTEGER,
    description TEXT,
    nutrients TEXT,
    serves TEXT
  )`);

  let stmt = db.prepare(`
    INSERT INTO recipes 
    (cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves) 
    VALUES (?,?,?,?,?,?,?,?,?)
  `);

  Object.values(data).forEach(recipe => {
    recipe.rating = isNaN(recipe.rating) ? null : recipe.rating;
    recipe.prep_time = isNaN(recipe.prep_time) ? null : recipe.prep_time;
    recipe.cook_time = isNaN(recipe.cook_time) ? null : recipe.cook_time;
    recipe.total_time = isNaN(recipe.total_time) ? null : recipe.total_time;

    stmt.run([
      recipe.cuisine,
      recipe.title,
      recipe.rating,
      recipe.prep_time,
      recipe.cook_time,
      recipe.total_time,
      recipe.description,
      JSON.stringify(recipe.nutrients),
      recipe.serves
    ]);
  });

  stmt.finalize();
});

db.close();
console.log("✅ Recipes successfully imported into SQLite");