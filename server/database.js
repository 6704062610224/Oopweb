// server/database.js
const sqlite3 = require('sqlite3').verbose();
const DBSOURCE = "bisection.sqlite";

const db = new sqlite3.Database(DBSOURCE, (err) => {
    if (err) {
        console.error(err.message);
        throw err;
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS problems (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            equation TEXT NOT NULL,
            xl REAL NOT NULL,
            xr REAL NOT NULL,
            error REAL NOT NULL,
            root REAL NULL
        )`, (err) => {
            if (err) {
                // table already created
            } else {
                console.log('Table "problems" is ready.');
            }
        });
    }
});

module.exports = db;