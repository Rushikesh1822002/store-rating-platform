const db = require('../config/db');

/**
 * Get all stores with Search, Sorting, Pagination and dynamic Average Rating calculation.
 * Also retrieves the logged-in user's individual rating if applicable.
 * GET /api/stores
 */
const getStores = async (req, res) => {
  let { page = 1, limit = 10, search = '', sort = 'name', order = 'asc' } = req.query;
  const userId = req.user ? req.user.id : null;

  page = parseInt(page) || 1;
  limit = parseInt(limit) || 10;
  const offset = (page - 1) * limit;

  // Validate sorting fields
  const allowedSortColumns = ['name', 'average_rating', 'created_at'];
  if (!allowedSortColumns.includes(sort)) {
    sort = 'name';
  }

  const sortOrder = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  try {
    let queryParams = [];
    let paramIndex = 1;

    // Subquery to include the logged-in user's rating for the stores
    let myRatingSql = 'NULL AS my_rating, NULL AS my_rating_id';
    if (userId) {
      myRatingSql = `(SELECT rating FROM ratings WHERE store_id = s.id AND user_id = $${paramIndex}) AS my_rating,
                     (SELECT id FROM ratings WHERE store_id = s.id AND user_id = $${paramIndex}) AS my_rating_id`;
      queryParams.push(userId);
      paramIndex++;
    }

    let filterSql = '';
    if (search.trim()) {
      const searchPattern = `%${search.toLowerCase().trim()}%`;
      filterSql += ` AND (LOWER(s.name) LIKE $${paramIndex} OR LOWER(s.address) LIKE $${paramIndex})`;
      queryParams.push(searchPattern);
      paramIndex++;
    }

    // Count query
    const countResult = await db.query(
      `SELECT COUNT(*) FROM stores s WHERE 1=1 ${filterSql}`,
      userId ? queryParams.slice(1) : queryParams // Exclude userId from count queries
    );
    const total = parseInt(countResult.rows[0].count);

    // Formulate sort order clause
    let sortClause = `ORDER BY s.name ${sortOrder}`;
    if (sort === 'average_rating') {
      sortClause = `ORDER BY average_rating ${sortOrder}`;
    } else if (sort === 'created_at') {
      sortClause = `ORDER BY s.created_at ${sortOrder}`;
    }

    const queryText = `
      SELECT s.id, s.name, s.email, s.address, s.owner_id, u.name AS owner_name, u.email AS owner_email,
             COALESCE(ROUND(AVG(r.rating), 2), 0) AS average_rating,
             ${myRatingSql}
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1 ${filterSql}
      GROUP BY s.id, u.id
      ${sortClause}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    const runParams = [...queryParams, limit, offset];
    const storesResult = await db.query(queryText, runParams);

    return res.status(200).json({
      stores: storesResult.rows.map(row => ({
        ...row,
        average_rating: parseFloat(row.average_rating),
        my_rating: row.my_rating ? parseInt(row.my_rating) : null,
        my_rating_id: row.my_rating_id ? parseInt(row.my_rating_id) : null
      })),
      total,
      page,
      limit
    });

  } catch (error) {
    console.error('getStores Error:', error);
    return res.status(500).json({ message: 'Internal server error while fetching stores' });
  }
};

/**
 * Get single Store by ID with average_rating and owner info
 * GET /api/stores/:id
 */
const getStoreById = async (req, res) => {
  const storeId = parseInt(req.params.id);

  try {
    const result = await db.query(
      `SELECT s.id, s.name, s.email, s.address, s.owner_id, u.name AS owner_name, u.email AS owner_email,
              COALESCE(ROUND(AVG(r.rating), 2), 0) AS average_rating
       FROM stores s
       LEFT JOIN users u ON s.owner_id = u.id
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.id = $1
       GROUP BY s.id, u.id`,
      [storeId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const store = result.rows[0];
    store.average_rating = parseFloat(store.average_rating);

    return res.status(200).json(store);

  } catch (error) {
    console.error('getStoreById Error:', error);
    return res.status(500).json({ message: 'Internal server error while fetching store details' });
  }
};

/**
 * Create a Store (Admin Only)
 * POST /api/stores
 */
const createStore = async (req, res) => {
  const { name, email, address, owner_id } = req.body;

  try {
    // Validate Owner Role
    const userCheck = await db.query('SELECT role FROM users WHERE id = $1', [owner_id]);
    if (userCheck.rows.length === 0) {
      return res.status(400).json({ errors: { owner_id: 'Selected owner user does not exist' } });
    }
    
    if (userCheck.rows[0].role !== 'STORE_OWNER') {
      return res.status(400).json({ errors: { owner_id: 'User must be a STORE_OWNER to own a store' } });
    }

    // Check if Owner already has a store
    const storeCheck = await db.query('SELECT id FROM stores WHERE owner_id = $1', [owner_id]);
    if (storeCheck.rows.length > 0) {
      return res.status(400).json({ errors: { owner_id: 'This store owner already owns a store' } });
    }

    const emailLower = email.toLowerCase().trim();

    // Check if email already in use
    const emailCheck = await db.query('SELECT id FROM stores WHERE email = $1', [emailLower]);
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ errors: { email: 'Store email is already in use' } });
    }

    const result = await db.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address, owner_id`,
      [name.trim(), emailLower, address.trim(), owner_id]
    );

    return res.status(201).json({
      message: 'Store created successfully',
      store: result.rows[0]
    });

  } catch (error) {
    console.error('createStore Error:', error);
    return res.status(500).json({ message: 'Internal server error while creating store' });
  }
};

/**
 * Update a Store (Admin Only)
 * PUT /api/stores/:id
 */
const updateStore = async (req, res) => {
  const storeId = parseInt(req.params.id);
  const { name, email, address, owner_id } = req.body;

  try {
    // Check if store exists
    const storeResult = await db.query('SELECT id, owner_id FROM stores WHERE id = $1', [storeId]);
    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Validate Owner Role
    const userCheck = await db.query('SELECT role FROM users WHERE id = $1', [owner_id]);
    if (userCheck.rows.length === 0) {
      return res.status(400).json({ errors: { owner_id: 'Selected owner user does not exist' } });
    }

    if (userCheck.rows[0].role !== 'STORE_OWNER') {
      return res.status(400).json({ errors: { owner_id: 'User must be a STORE_OWNER to own a store' } });
    }

    // Check if Owner already has a store (excluding this store)
    const storeCheck = await db.query('SELECT id FROM stores WHERE owner_id = $1 AND id <> $2', [owner_id, storeId]);
    if (storeCheck.rows.length > 0) {
      return res.status(400).json({ errors: { owner_id: 'This store owner already owns another store' } });
    }

    const emailLower = email.toLowerCase().trim();

    // Check if email already in use by another store
    const emailCheck = await db.query('SELECT id FROM stores WHERE email = $1 AND id <> $2', [emailLower, storeId]);
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ errors: { email: 'Store email is already in use by another store' } });
    }

    const result = await db.query(
      `UPDATE stores 
       SET name = $1, email = $2, address = $3, owner_id = $4
       WHERE id = $5
       RETURNING id, name, email, address, owner_id`,
      [name.trim(), emailLower, address.trim(), owner_id, storeId]
    );

    return res.status(200).json({
      message: 'Store updated successfully',
      store: result.rows[0]
    });

  } catch (error) {
    console.error('updateStore Error:', error);
    return res.status(500).json({ message: 'Internal server error while updating store' });
  }
};

/**
 * Delete a Store (Admin Only)
 * DELETE /api/stores/:id
 */
const deleteStore = async (req, res) => {
  const storeId = parseInt(req.params.id);

  try {
    const result = await db.query('DELETE FROM stores WHERE id = $1 RETURNING id', [storeId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    return res.status(200).json({ message: 'Store deleted successfully' });

  } catch (error) {
    console.error('deleteStore Error:', error);
    return res.status(500).json({ message: 'Internal server error while deleting store' });
  }
};

module.exports = {
  getStores,
  getStoreById,
  createStore,
  updateStore,
  deleteStore,
};
