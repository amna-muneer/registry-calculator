const express = require('express');
const mysql = require('mysql2/promise');
require('dotenv').config();

const { calculateExpenses } = require('./calculate');

const app = express();
app.use(express.static('public'));
app.use(express.json());

// ---------- DATABASE ----------
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'registry_calc',
  waitForConnections: true,
  connectionLimit: 10
});

db.getConnection()
  .then(conn => { console.log('MySQL connected'); conn.release(); })
  .catch(err => {
    console.error('MySQL connection failed. Full details:');
    console.error('DB_HOST env:', process.env.DB_HOST);
    console.error('DB_PORT env:', process.env.DB_PORT);
    console.error('DB_USER env:', process.env.DB_USER);
    console.error('DB_NAME env:', process.env.DB_NAME);
    console.error('Error object:', JSON.stringify(err, Object.getOwnPropertyNames(err)));
  });

// ============================================================
// PUBLIC CALCULATOR ROUTES
// ============================================================

app.post('/api/calculate', async (req, res) => {
  try {
    const input = req.body;
    if (!input.transaction_type || !input.property_type) {
      return res.status(400).json({ error: 'transaction_type and property_type are required' });
    }
    const result = await calculateExpenses(db, input);

    await db.query(
      `INSERT INTO transactions
        (transaction_type, sub_type, property_type, plot_value, building_value,
         building_map_approved, payer_a_status, payer_b_status, total_valuation, result_json)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [
        input.transaction_type, input.sub_type || null, input.property_type,
        input.plot_value || 0, input.building_value || 0,
        input.building_map_approved ?? true,
        input.payer_a_status || null, input.payer_b_status || null,
        result.total_valuation, JSON.stringify(result)
      ]
    );

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Calculation failed', details: err.message });
  }
});

app.get('/api/fee-rules', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM fee_rules ORDER BY transaction_type, sub_type, fee_name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// ADMIN AUTH
// ============================================================
// Simple shared-password auth: the admin panel sends the password
// as a header on every request; we check it against .env ADMIN_PASSWORD.
// Good enough for a single-admin internal tool. Not meant for multi-user
// role-based access - upgrade to real sessions/JWT if you add more admins.

function requireAdmin(req, res, next) {
  const key = req.headers['x-admin-key'];
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(500).json({ error: 'ADMIN_PASSWORD is not set in .env' });
  }
  if (key !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Invalid admin key' });
  }
  next();
}

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(500).json({ error: 'ADMIN_PASSWORD is not set in .env' });
  }
  if (password === process.env.ADMIN_PASSWORD) {
    res.json({ ok: true });
  } else {
    res.status(401).json({ error: 'Wrong password' });
  }
});

// ============================================================
// ADMIN CRUD ROUTES (all protected by requireAdmin)
// ============================================================

app.get('/api/admin/fee-rules', requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM fee_rules ORDER BY transaction_type, sub_type, fee_name, payer_role');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/fee-rules/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      transaction_type, sub_type, property_type, fee_name, payer_role,
      calc_type, rate_filer, rate_non_filer, flat_amount, min_amount,
      is_exempt, condition_notes
    } = req.body;

    await db.query(
      `UPDATE fee_rules SET
        transaction_type=?, sub_type=?, property_type=?, fee_name=?, payer_role=?,
        calc_type=?, rate_filer=?, rate_non_filer=?, flat_amount=?, min_amount=?,
        is_exempt=?, condition_notes=?
       WHERE id=?`,
      [transaction_type, sub_type || null, property_type || null, fee_name, payer_role,
       calc_type, rate_filer ?? null, rate_non_filer ?? null, flat_amount ?? null,
       min_amount ?? null, !!is_exempt, condition_notes || null, id]
    );

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/fee-rules', requireAdmin, async (req, res) => {
  try {
    const {
      transaction_type, sub_type, property_type, fee_name, payer_role,
      calc_type, rate_filer, rate_non_filer, flat_amount, min_amount,
      is_exempt, condition_notes
    } = req.body;

    const [result] = await db.query(
      `INSERT INTO fee_rules
        (transaction_type, sub_type, property_type, fee_name, payer_role,
         calc_type, rate_filer, rate_non_filer, flat_amount, min_amount, is_exempt, condition_notes)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [transaction_type, sub_type || null, property_type || null, fee_name, payer_role,
       calc_type, rate_filer ?? null, rate_non_filer ?? null, flat_amount ?? null,
       min_amount ?? null, !!is_exempt, condition_notes || null]
    );

    res.json({ ok: true, id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/fee-rules/:id', requireAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM fee_rules WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
