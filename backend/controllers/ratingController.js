const db = require('../config/db');

/**
 * Submit a rating for a store (Normal Users only)
 * POST /api/ratings
 */
const submitRating = async (req, res) => {
  const { store_id, rating } = req.body;
  const userId = req.user.id; // From authenticate middleware

  // Enforce rating is between 1 and 5
  const ratingInt = parseInt(rating);
  if (isNaN(ratingInt) || ratingInt < 1 || ratingInt > 5) {
    return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
  }

  try {
    // Verify store exists
    const storeCheck = await db.query('SELECT id FROM stores WHERE id = $1', [store_id]);
    if (storeCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if user has already rated this store (unique constraint check)
    const ratingCheck = await db.query(
      'SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, store_id]
    );

    if (ratingCheck.rows.length > 0) {
      return res.status(400).json({ 
        message: 'You have already rated this store. Please update your existing rating instead.' 
      });
    }

    // Insert new rating
    const result = await db.query(
      `INSERT INTO ratings (user_id, store_id, rating)
       VALUES ($1, $2, $3)
       RETURNING id, user_id, store_id, rating, created_at`,
      [userId, store_id, ratingInt]
    );

    return res.status(201).json({
      message: 'Rating submitted successfully',
      rating: result.rows[0]
    });

  } catch (error) {
    console.error('submitRating Error:', error);
    return res.status(500).json({ message: 'Internal server error while submitting rating' });
  }
};

/**
 * Update an existing rating (Rating Owner only)
 * PUT /api/ratings/:id
 */
const updateRating = async (req, res) => {
  const ratingId = parseInt(req.params.id);
  const { rating } = req.body;
  const userId = req.user.id;

  const ratingInt = parseInt(rating);
  if (isNaN(ratingInt) || ratingInt < 1 || ratingInt > 5) {
    return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
  }

  try {
    // Check if rating exists and is owned by the user
    const ratingResult = await db.query('SELECT id, user_id FROM ratings WHERE id = $1', [ratingId]);
    if (ratingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    if (ratingResult.rows[0].user_id !== userId) {
      return res.status(403).json({ message: 'Forbidden: You can only update your own rating' });
    }

    // Update rating
    const result = await db.query(
      `UPDATE ratings 
       SET rating = $1
       WHERE id = $2
       RETURNING id, user_id, store_id, rating, updated_at`,
      [ratingInt, ratingId]
    );

    return res.status(200).json({
      message: 'Rating updated successfully',
      rating: result.rows[0]
    });

  } catch (error) {
    console.error('updateRating Error:', error);
    return res.status(500).json({ message: 'Internal server error while updating rating' });
  }
};

/**
 * Get all ratings for a store (e.g. for display or detail page)
 * GET /api/ratings/store/:storeId
 */
const getRatingsByStoreId = async (req, res) => {
  const storeId = parseInt(req.params.storeId);

  try {
    const result = await db.query(
      `SELECT r.id, r.rating, r.created_at, u.name AS user_name, u.email AS user_email
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = $1
       ORDER BY r.created_at DESC`,
      [storeId]
    );

    return res.status(200).json(result.rows);

  } catch (error) {
    console.error('getRatingsByStoreId Error:', error);
    return res.status(500).json({ message: 'Internal server error while fetching store ratings' });
  }
};

/**
 * Get ratings of the store owned by the logged-in Store Owner
 * Supports search (by user name/email), sorting, and pagination
 * GET /api/owner/ratings
 */
const getOwnerStoreRatings = async (req, res) => {
  const ownerId = req.user.id;
  let { page = 1, limit = 10, search = '', sort = 'created_at', order = 'desc' } = req.query;

  page = parseInt(page) || 1;
  limit = parseInt(limit) || 10;
  const offset = (page - 1) * limit;

  // Sorting columns
  const allowedSortFields = ['name', 'email', 'rating', 'created_at'];
  let sortCol = 'r.created_at';
  if (sort === 'name') sortCol = 'u.name';
  else if (sort === 'email') sortCol = 'u.email';
  else if (sort === 'rating') sortCol = 'r.rating';

  const sortOrder = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  try {
    // 1. Find store owned by this Store Owner
    const storeCheck = await db.query(
      `SELECT s.id, s.name, COALESCE(ROUND(AVG(r.rating), 2), 0) AS average_rating
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.owner_id = $1
       GROUP BY s.id`,
      [ownerId]
    );

    if (storeCheck.rows.length === 0) {
      return res.status(200).json({
        ratings: [],
        total: 0,
        page,
        limit,
        store: null
      });
    }

    const store = storeCheck.rows[0];

    // 2. Query count and records
    let queryParams = [store.id];
    let filterSql = '';
    let paramIndex = 2;

    if (search.trim()) {
      const searchPattern = `%${search.toLowerCase().trim()}%`;
      filterSql += ` AND (LOWER(u.name) LIKE $${paramIndex} OR LOWER(u.email) LIKE $${paramIndex})`;
      queryParams.push(searchPattern);
      paramIndex++;
    }

    // Count
    const countResult = await db.query(
      `SELECT COUNT(*) 
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = $1 ${filterSql}`,
      queryParams
    );
    const total = parseInt(countResult.rows[0].count);

    // Dynamic Select query
    const queryText = `
      SELECT r.id, r.rating, r.created_at, u.name AS user_name, u.email AS user_email
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = $1 ${filterSql}
      ORDER BY ${sortCol} ${sortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    const runParams = [...queryParams, limit, offset];
    const ratingsResult = await db.query(queryText, runParams);

    return res.status(200).json({
      ratings: ratingsResult.rows,
      total,
      page,
      limit,
      store: {
        id: store.id,
        name: store.name,
        average_rating: parseFloat(store.average_rating)
      }
    });

  } catch (error) {
    console.error('getOwnerStoreRatings Error:', error);
    return res.status(500).json({ message: 'Internal server error while fetching store ratings' });
  }
};

module.exports = {
  submitRating,
  updateRating,
  getRatingsByStoreId,
  getOwnerStoreRatings,
};
