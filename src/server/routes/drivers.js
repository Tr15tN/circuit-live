import express from 'express';
import db from '../db/database.js';

const router = express.Router();

router.post('/drivers', (req, res) => {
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

router.get('/drivers', (req, res) => {
    db.all("SELECT * FROM drivers", [], (err, rows) => {
        if (err) {
            return res.status(500).send({ error: err.message });
        }
        res.send(rows);
    });
});

router.put('/drivers/:id', (req, res) => {
    const { id } = req.params;
    const { name } = req.body;
    const stmt = db.prepare("UPDATE drivers SET name = ? WHERE id = ?");
    stmt.run(name, id, function(err) {
        if (err) {
            return res.status(400).send({ error: err.message });
        }
        res.send({ id, name });
    });
    stmt.finalize();
});

router.delete('/drivers/:id', (req, res) => {
    const { id } = req.params;
    const stmt = db.prepare("DELETE FROM drivers WHERE id = ?");
    stmt.run(id, function(err) {
        if (err) {
            return res.status(400).send({ error: err.message });
        }
        res.send({ id });
    });
    stmt.finalize();
});

export default router;