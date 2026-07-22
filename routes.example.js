// Add this into your server.js (or import as a router)
// Requires: const mysql = require('mysql2/promise');  db pool using promise API

const express = require('express');
const router = express.Router();
const { calculateExpenses } = require('./calculate');

// POST /api/calculate
router.post('/api/calculate', async (req, res) => {
  try {
    const db = req.app.locals.db; // mysql2/promise pool, set this up in server.js
    const input = req.body;

    const result = await calculateExpenses(db, input);

    // Save transaction + result for later (PDF, history, etc.)
    await db.query(
      `INSERT INTO transactions
        (transaction_type, sub_type, property_type, plot_value, building_value,
         building_map_approved, payer_a_status, payer_b_status, total_valuation, result_json)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [
        input.transaction_type,
        input.sub_type || null,
        input.property_type,
        input.plot_value || 0,
        input.building_value || 0,
        input.building_map_approved ?? true,
        input.payer_a_status || null,
        input.payer_b_status || null,
        result.total_valuation,
        JSON.stringify(result)
      ]
    );

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Calculation failed', details: err.message });
  }
});

module.exports = router;
