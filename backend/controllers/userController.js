const db = require('../config/db');
const bcrypt = require('bcryptjs');

/**
 * Get all users with Search, Filter, Sort, Pagination
 * GET /api/users
 */
const getUsers = async (req, res) => {
  let { page = 1, limit = 10, search = '', role = '', sort = 'name', order = 'asc' } = req.query;

  page = parseInt(page) || 1;
  limit = parseInt(limit) || 10;
  const offset = (page - 1) * limit;

  // SQL Injection prevention: whitelist sorting columns
  const allowedSortColumns = ['name', 'email', 'address', 'role', 'created_at'];
  if (!allowedSortColumns.includes(sort)) {
    sort = 'name';
  }

  const sortOrder = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  try {
    let queryText = 'SELECT id, name, email, address, role, created_at FROM users WHERE 1=1';
    let countText = 'SELECT COUNT(*) FROM users WHERE 1=1';
    const queryParams = [];
    let paramIndex = 1;

    // Search filter
    if (search.trim()) {
      const searchPattern = `%${search.toLowerCase().trim()}%`;
      queryText += ` AND (LOWER(name) LIKE $${paramIndex} OR LOWER(email) LIKE $${paramIndex} OR LOWER(address) LIKE $${paramIndex})`;
      countText += ` AND (LOWER(name) LIKE $${paramIndex} OR LOWER(email) LIKE $${paramIndex} OR LOWER(address) LIKE $${paramIndex})`;
      queryParams.push(searchPattern);
      paramIndex++;
    }

    // Role filter
    if (role.trim()) {
      queryText += ` AND role = $${paramIndex}`;
      countText += ` AND role = $${paramIndex}`;
      queryParams.push(role);
      paramIndex++;
    }

    // Add sort and pagination
    queryText += ` ORDER BY ${sort} ${sortOrder} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    const runParams = [...queryParams, limit, offset];

    const usersResult = await db.query(queryText, runParams);
    const countResult = await db.query(countText, queryParams);

    const total = parseInt(countResult.rows[0].count);

    return res.status(200).json({
      users: usersResult.rows,
      total,
      page,
      limit
    });

  } catch (error) {
    console.error('getUsers error:', error);
    return res.status(500).json({ message: 'Internal server error while fetching users' });
  }
};

/**
 * Get User by ID
 * Shows extra store and rating info if user is a STORE_OWNER
 * GET /api/users/:id
 */
const getUserById = async (req, res) => {
  const userId = parseInt(req.params.id);

  try {
    const userResult = await db.query(
      'SELECT id, name, email, address, role, created_at FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = userResult.rows[0];

    // If role is STORE_OWNER, attach store info and dynamically calculated store average rating
    if (user.role === 'STORE_OWNER') {
      const storeResult = await db.query(
        `SELECT s.id AS store_id, s.name AS store_name, 
                COALESCE(ROUND(AVG(r.rating), 2), 0) AS store_average_rating
         FROM stores s
         LEFT JOIN ratings r ON s.id = r.store_id
         WHERE s.owner_id = $1
         GROUP BY s.id`,
        [userId]
      );

      if (storeResult.rows.length > 0) {
        user.store = {
          id: storeResult.rows[0].store_id,
          name: storeResult.rows[0].store_name,
          average_rating: parseFloat(storeResult.rows[0].store_average_rating)
        };
      } else {
        user.store = null; // No store owned yet
      }
    }

    return res.status(200).json(user);

  } catch (error) {
    console.error('getUserById error:', error);
    return res.status(500).json({ message: 'Internal server error while fetching user profile' });
  }
};

/**
 * Create User (Admin Feature)
 * POST /api/users
 */
const createUser = async (req, res) => {
  const { name, email, password, address, role } = req.body;

  try {
    const emailLower = email.toLowerCase().trim();

    // Check existing email
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [emailLower]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ errors: { email: 'Email is already in use' } });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const result = await db.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role, created_at`,
      [name.trim(), emailLower, hashedPassword, address.trim(), role]
    );

    return res.status(201).json({
      message: 'User created successfully',
      user: result.rows[0]
    });

  } catch (error) {
    console.error('createUser error:', error);
    return res.status(500).json({ message: 'Internal server error while creating user' });
  }
};

/**
 * Update User (Admin Feature)
 * PUT /api/users/:id
 */
const updateUser = async (req, res) => {
  const userId = parseInt(req.params.id);
  const { name, email, address, role, password } = req.body;

  try {
    // Check if user exists
    const userResult = await db.query('SELECT id, password FROM users WHERE id = $1', [userId]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const emailLower = email.toLowerCase().trim();

    // Check if email belongs to someone else
    const emailConflict = await db.query('SELECT id FROM users WHERE email = $1 AND id <> $2', [emailLower, userId]);
    if (emailConflict.rows.length > 0) {
      return res.status(400).json({ errors: { email: 'Email is already in use by another user' } });
    }

    let queryText = '';
    let params = [];

    if (password) {
      // Admin updating user profile and password
      const hashedPassword = await bcrypt.hash(password, 10);
      queryText = `UPDATE users 
                   SET name = $1, email = $2, address = $3, role = $4, password = $5
                   WHERE id = $6
                   RETURNING id, name, email, address, role`;
      params = [name.trim(), emailLower, address.trim(), role, hashedPassword, userId];
    } else {
      // Admin updating user profile only
      queryText = `UPDATE users 
                   SET name = $1, email = $2, address = $3, role = $4
                   WHERE id = $5
                   RETURNING id, name, email, address, role`;
      params = [name.trim(), emailLower, address.trim(), role, userId];
    }

    const result = await db.query(queryText, params);

    return res.status(200).json({
      message: 'User updated successfully',
      user: result.rows[0]
    });

  } catch (error) {
    console.error('updateUser error:', error);
    return res.status(500).json({ message: 'Internal server error while updating user' });
  }
};

/**
 * Delete User (Admin Feature)
 * DELETE /api/users/:id
 */
const deleteUser = async (req, res) => {
  const userId = parseInt(req.params.id);

  try {
    const result = await db.query('DELETE FROM users WHERE id = $1 RETURNING id', [userId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ message: 'User deleted successfully' });

  } catch (error) {
    console.error('deleteUser error:', error);
    return res.status(500).json({ message: 'Internal server error while deleting user' });
  }
};

/**
 * Get Admin Dashboard Stats (totalUsers, totalStores, totalRatings)
 * GET /api/admin/stats
 */
const getAdminStats = async (req, res) => {
  try {
    const usersCount = await db.query('SELECT COUNT(*) FROM users');
    const storesCount = await db.query('SELECT COUNT(*) FROM stores');
    const ratingsCount = await db.query('SELECT COUNT(*) FROM ratings');

    return res.status(200).json({
      totalUsers: parseInt(usersCount.rows[0].count),
      totalStores: parseInt(storesCount.rows[0].count),
      totalRatings: parseInt(ratingsCount.rows[0].count),
    });
  } catch (error) {
    console.error('getAdminStats error:', error);
    return res.status(500).json({ message: 'Internal server error while fetching stats' });
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getAdminStats,
};

