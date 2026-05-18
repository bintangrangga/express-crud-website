const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

// Koneksi database
const dbPath = path.join(__dirname, 'carsweb.db');
const db = new Database(dbPath);

// Debug (boleh dihapus nanti)
console.log("DB path:", dbPath);
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log("Tables:", tables);

// ====================
// READ
// ====================
app.get('/', (req, res) => {
    const search = req.query.search;

    let cars;

    if (search) {
        cars = db.prepare(`
            SELECT * FROM tbcars
            WHERE carname LIKE ? OR carbrand LIKE ? OR carmodel LIKE ?
        `).all(`%${search}%`, `%${search}%`, `%${search}%`);
    } else {
        cars = db.prepare('SELECT * FROM tbcars').all();
    }

    res.render('index', { cars });
});

// ====================
// CREATE (FORM)
// ====================
app.get('/add', (req, res) => {
    res.render('add');
});

// ====================
// CREATE (PROSES)
// ====================
app.post('/add', (req, res) => {
    const { carname, carbrand, carmodel, carprice } = req.body;

    db.prepare(`
        INSERT INTO tbcars (carname, carbrand, carmodel, carprice)
        VALUES (?, ?, ?, ?)
    `).run(carname, carbrand, carmodel, carprice);

    res.redirect('/');
});

// ====================
// UPDATE (FORM EDIT)
// ====================
app.get('/edit/:id', (req, res) => {
    const id = req.params.id;

    const car = db.prepare('SELECT * FROM tbcars WHERE id = ?').get(id);

    res.render('edit', { car });
});

// ====================
// UPDATE (PROSES)
// ====================
app.post('/edit/:id', (req, res) => {
    const id = req.params.id;
    const { carname, carbrand, carmodel, carprice } = req.body;

    db.prepare(`
        UPDATE tbcars
        SET carname = ?, carbrand = ?, carmodel = ?, carprice = ?
        WHERE id = ?
    `).run(carname, carbrand, carmodel, carprice, id);

    res.redirect('/');
});

// ====================
// DELETE
// ====================
app.get('/delete/:id', (req, res) => {
    const id = req.params.id;

    db.prepare('DELETE FROM tbcars WHERE id = ?').run(id);

    res.redirect('/');
});

// ====================
// RUN SERVER
// ====================
app.listen(3000, () => {
    console.log('Server jalan di http://localhost:3000');
});