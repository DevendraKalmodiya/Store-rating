const bcrypt = require('bcrypt');
const db = require('../db');

const SALT_ROUNDS = 10;

const getDashboard = async (req, res) => {
  try {
    const [usersRes, storesRes, ratingsRes] = await Promise.all([
      db.query("SELECT COUNT(*) FROM users WHERE role != 'admin'"),
      db.query('SELECT COUNT(*) FROM stores'),
      db.query('SELECT COUNT(*) FROM ratings'),
    ]);
    res.json({
      totalUsers: parseInt(usersRes.rows[0].count),
      totalStores: parseInt(storesRes.rows[0].count),
      totalRatings: parseInt(ratingsRes.rows[0].count),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    const allowedSort = ['name', 'email', 'address', 'role', 'created_at'];
    const col = allowedSort.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let conditions = [];
    let params = [];
    let idx = 1;

    if (name) { conditions.push(`u.name ILIKE $${idx++}`); params.push(`%${name}%`); }
    if (email) { conditions.push(`u.email ILIKE $${idx++}`); params.push(`%${email}%`); }
    if (address) { conditions.push(`u.address ILIKE $${idx++}`); params.push(`%${address}%`); }
    if (role) { conditions.push(`u.role = $${idx++}`); params.push(role); }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const result = await db.query(
      `SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
         ROUND(AVG(r.rating), 2) AS avg_rating
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
       GROUP BY u.id
       ORDER BY u.${col} ${order}`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
         ROUND(AVG(r.rating), 2) AS avg_rating
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE u.id = $1
       GROUP BY u.id`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await db.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role`,
      [name, email, hashed, address, role || 'user']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getStores = async (req, res) => {
  try {
    const { name, email, address, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    const allowedSort = ['name', 'email', 'address', 'avg_rating', 'created_at'];
    const col = allowedSort.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let conditions = [];
    let params = [];
    let idx = 1;

    if (name) { conditions.push(`s.name ILIKE $${idx++}`); params.push(`%${name}%`); }
    if (email) { conditions.push(`s.email ILIKE $${idx++}`); params.push(`%${email}%`); }
    if (address) { conditions.push(`s.address ILIKE $${idx++}`); params.push(`%${address}%`); }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const result = await db.query(
      `SELECT s.id, s.name, s.email, s.address,
         u.name AS owner_name,
         ROUND(AVG(r.rating), 2) AS avg_rating,
         COUNT(r.id) AS rating_count
       FROM stores s
       LEFT JOIN users u ON u.id = s.owner_id
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
       GROUP BY s.id, u.name
       ORDER BY ${col === 'avg_rating' ? 'avg_rating' : `s.${col}`} ${order} NULLS LAST`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const createStore = async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    if (owner_id) {
      const ownerCheck = await db.query(
        "SELECT id FROM users WHERE id = $1 AND role = 'store_owner'",
        [owner_id]
      );
      if (ownerCheck.rows.length === 0) {
        return res.status(400).json({ message: 'Owner must be a user with store_owner role' });
      }
    }

    const existing = await db.query('SELECT id FROM stores WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Store email already in use' });
    }

    const result = await db.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, email, address, owner_id || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getDashboard, getUsers, getUserById, createUser, getStores, createStore };
