const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

const db = new sqlite3.Database(':memory:'); 

db.serialize(() => {
    db.run("CREATE TABLE IF NOT EXISTS drivers (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE NOT NULL)");
});

app.post('/api/drivers', (req, res) => {
    const { name } = req.body;
    const stmt = db.prepare("INSERT INTO drivers (name) VALUES (?)");
    stmt.run(name, function(err) {
        if (err) {
            return res.status(400).send({ error: err.message });
        }
        res.status(201).send({ id: this.lastID, name });
    });
    stmt.finalize();
});

app.get('/api/drivers', (req, res) => {
    db.all("SELECT * FROM drivers", [], (err, rows) => {
        if (err) {
            return res.status(500).send({ error: err.message });
        }
        res.send(rows);
    });
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
