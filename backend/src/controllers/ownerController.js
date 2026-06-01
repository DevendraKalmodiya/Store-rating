const db = require('../db');

const getDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const storeRes = await db.query(
      `SELECT s.id, s.name, s.email, s.address,
         ROUND(AVG(r.rating), 2) AS avg_rating,
         COUNT(r.id) AS rating_count
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = $1
       GROUP BY s.id`,
      [ownerId]
    );

    if (storeRes.rows.length === 0) {
      return res.status(404).json({ message: 'No store found for this owner' });
    }

    const store = storeRes.rows[0];

    const ratingsRes = await db.query(
      `SELECT u.id, u.name, u.email, r.rating, r.created_at
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = $1
       ORDER BY r.created_at DESC`,
      [store.id]
    );

    res.json({
      store,
      ratings: ratingsRes.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getDashboard };
