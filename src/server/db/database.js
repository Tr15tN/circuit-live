import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('src/server/db/racetrack.db', (err) => {
    if (err) {
        console.error('Could not connect to database', err);
    } else {
        console.log('Connected to SQLite database');
    }
});

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS drivers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL
        )
    `, (err) => {
        if (err) {
            console.error('Error creating drivers table:', err.message);
        }
    });

    db.run(`
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            race_time TEXT NOT NULL
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS session_drivers (
            session_id INTEGER,
            driver_id INTEGER,
            driver_name TEXT,
            car_number INTEGER,
            FOREIGN KEY(session_id) REFERENCES sessions(id),
            FOREIGN KEY(driver_id) REFERENCES drivers(id),
            PRIMARY KEY (session_id, driver_id)
        )
    `);
});

export default db; 