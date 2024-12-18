import express from 'express';
import db from '../db/database.js';

const router = express.Router();

router.post('/sessions', (req, res) => {
    const { raceTime, drivers } = req.body;

    db.run("INSERT INTO sessions (race_time) VALUES (?)", [raceTime], function(err) {
        if (err) {
            return res.status(400).send({ error: err.message });
        }

        const sessionId = this.lastID;
        const stmt = db.prepare("INSERT INTO session_drivers (session_id, driver_id, driver_name, car_number) VALUES (?, ?, ?, ?)");
        let errors = [];
        let completed = 0;

        drivers.forEach(({ driverId, carNumber }) => {
            db.get("SELECT name FROM drivers WHERE id = ?", [driverId], (err, row) => {
                if (err) {
                    errors.push(err.message);
                } else {
                    const driverName = row.name;
                    stmt.run(sessionId, driverId, driverName, carNumber, (err) => {
                        if (err) {
                            errors.push(err.message);
                        }
                    });
                }

                completed++;
                if (completed === drivers.length) {
                    stmt.finalize((err) => {
                        if (err) {
                            errors.push(err.message);
                        }
                        if (errors.length > 0) {
                            return res.status(400).send({ errors });
                        }
                        res.status(201).send({ sessionId });
                    });
                }
            });
        });
    });
});

router.get('/sessions', (req, res) => {
    db.all(`
        SELECT sessions.id, sessions.race_time, session_drivers.driver_name, session_drivers.car_number
        FROM sessions
        LEFT JOIN session_drivers ON sessions.id = session_drivers.session_id
    `, [], (err, rows) => {
        if (err) {
            return res.status(500).send({ error: err.message });
        }

        const sessions = rows.reduce((acc, row) => {
            let session = acc.find(s => s.id === row.id);
            if (!session) {
                session = { id: row.id, race_time: row.race_time, drivers: [] };
                acc.push(session);
            }
            session.drivers.push({ driver_name: row.driver_name, car_number: row.car_number });
            return acc;
        }, []);

        res.send(sessions);
    });
});

router.delete('/sessions/:id', (req, res) => {
    const sessionId = req.params.id;

    db.run("DELETE FROM sessions WHERE id = ?", [sessionId], function(err) {
        if (err) {
            return res.status(400).send({ error: err.message });
        }
        db.run("DELETE FROM session_drivers WHERE session_id = ?", [sessionId], function(err) {
            if (err) {
                return res.status(400).send({ error: err.message });
            }
            res.status(204).send();
        });
    });
});

export default router;