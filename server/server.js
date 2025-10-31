// server/server.js
const express = require('express');
const cors = require('cors');
const db = require('./database.js');
const BisectionSolver = require('./BisectionSolver.js');
const FalsePositionSolver = require('./FalsePositionSolver.js');

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 8000;

app.post("/api/solve", (req, res) => {
    const { equation, xl, xr, error, method } = req.body;
    try {
        let solver;
        if (method === 'bisection') {
            solver = new BisectionSolver(equation);
        } else if (method === 'false_position') {
            solver = new FalsePositionSolver(equation);
        } else {
            return res.status(400).json({ error: "Invalid method specified." });
        }
        
        const result = solver.solve(parseFloat(xl), parseFloat(xr), parseFloat(error));

        const sql = `INSERT INTO problems (equation, xl, xr, error, root) VALUES (?,?,?,?,?)`;
        db.run(sql, [equation, xl, xr, error, result.root], function(dbErr) {
             if (dbErr) {
                console.error("Could not save result to DB:", dbErr.message);
             }
        });

        res.json(result);

    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.get("/api/problems", (req, res) => {
    const sql = "SELECT * FROM problems ORDER BY id DESC";
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});


app.put("/api/problems/:id", (req, res) => {
    const { equation, xl, xr, error } = req.body;
    const sql = `UPDATE problems set equation = ?, xl = ?, xr = ?, error = ?, root = NULL WHERE id = ?`;
    db.run(sql, [equation, xl, xr, error, req.params.id], function (err) {
        if (err) {
            res.status(400).json({ "error": err.message }); // แก้ไข res.message เป็น err.message
            return;
        }
        res.json({ message: "success" });
    });
});

// DELETE: ลบข้อมูล (ยังคงเดิม)
app.delete("/api/problems/:id", (req, res) => {
    const sql = 'DELETE FROM problems WHERE id = ?';
    db.run(sql, req.params.id, function (err) {
        if (err) {
            res.status(400).json({ "error": err.message }); // แก้ไข res.message เป็น err.message
            return;
        }
        res.json({ "message": "deleted", changes: this.changes });
    });
});


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});