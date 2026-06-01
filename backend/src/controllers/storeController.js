const db = require('../db');

const getStores = async (req, res) => {
  try {
    const { name, address, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    const userId = req.user.id;
    const allowedSort = ['name', 'address', 'avg_rating'];
    const col = allowedSort.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let conditions = [];
    let params = [userId];
    let idx = 2;

    if (name) { conditions.push(`s.name ILIKE $${idx++}`); params.push(`%${name}%`); }
    if (address) { conditions.push(`s.address ILIKE $${idx++}`); params.push(`%${address}%`); }

    const where = conditions.length ? 'AND ' + conditions.join(' AND ') : '';

    const result = await db.query(
      `SELECT s.id, s.name, s.email, s.address,
         ROUND(AVG(r.rating), 2) AS avg_rating,
         COUNT(r.id) AS rating_count,
         ur.rating AS user_rating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
       ${where}
       GROUP BY s.id, ur.rating
       ORDER BY ${col === 'avg_rating' ? 'avg_rating' : `s.${col}`} ${order} NULLS LAST`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const submitRating = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    const storeCheck = await db.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (storeCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const result = await db.query(
      `INSERT INTO ratings (store_id, user_id, rating)
       VALUES ($1, $2, $3)
       ON CONFLICT (store_id, user_id) DO UPDATE SET rating = $3, updated_at = NOW()
       RETURNING *`,
      [storeId, userId, rating]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getStores, submitRating };
