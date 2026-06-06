const fs = require('fs');
const path = require('path');
const { Client } = require('pg'); // Use raw Client for database creation checks
const db = require('./config/db');
const bcrypt = require('bcryptjs');

const ensureDatabaseExists = async () => {
  const client = new Client({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    password: process.env.DB_PASSWORD || '1234',
    port: process.env.DB_PORT || 5432,
    database: 'postgres', // Connect to default database
  });

  await client.connect();
  try {
    const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'storerating'");
    if (res.rows.length === 0) {
      console.log("Database 'storerating' does not exist. Creating database...");
      await client.query("CREATE DATABASE storerating");
      console.log("Database 'storerating' created successfully.");
    } else {
      console.log("Database 'storerating' already exists.");
    }
  } catch (err) {
    console.error('Error checking/creating database:', err);
    throw err;
  } finally {
    await client.end();
  }
};

const seed = async () => {
  console.log('Starting database seeding with Indian localization...');
  try {
    // 0. Ensure target database exists
    await ensureDatabaseExists();

    // 1. Read and run schema.sql to clear and build tables
    console.log('Resetting schema...');
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await db.query(schemaSql);
    console.log('Schema reset complete.');

    // 2. Generate hashed passwords
    const adminPass = await bcrypt.hash('Admin@1234', 10);
    const ownerPass = await bcrypt.hash('Owner@1234', 10);
    const userPass = await bcrypt.hash('User@1234', 10);

    // 3. Create Users
    console.log('Creating users...');
    
    // Admin (Rushikesh Kulkarni)
    const adminResult = await db.query(
      `INSERT INTO users (name, email, password, address, role) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      ['Rushikesh Kulkarni', 'admin@storerating.com', adminPass, 'Baner, Pune, Maharashtra', 'ADMIN']
    );
    const adminId = adminResult.rows[0].id;

    // Store Owners (5 owners for 5 stores)
    const ownerIds = [];
    const ownerEmails = [
      'amit.patil@gmail.com',
      'snehal.deshmukh@gmail.com',
      'pratik.joshi@gmail.com',
      'rohit.shinde@gmail.com',
      'vaibhav.jadhav@gmail.com'
    ];
    const ownerNames = [
      'Amit Patil',
      'Snehal Deshmukh',
      'Pratik Joshi',
      'Rohit Shinde',
      'Vaibhav Jadhav'
    ];
    const ownerAddresses = [
      'Kothrud, Pune',
      'Wakad, Pune',
      'Hinjewadi, Pune',
      'Aundh, Pune',
      'Pimple Saudagar, Pune'
    ];

    for (let i = 0; i < 5; i++) {
      const result = await db.query(
        `INSERT INTO users (name, email, password, address, role) 
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [ownerNames[i], ownerEmails[i], ownerPass, ownerAddresses[i], 'STORE_OWNER']
      );
      ownerIds.push(result.rows[0].id);
    }

    // Normal Users (10 users)
    const userIds = [];
    const userEmails = [
      'aditya.pawar@gmail.com',
      'omkar.kulkarni@gmail.com',
      'saurabh.patil@gmail.com',
      'shubham.jagtap@gmail.com',
      'akash.more@gmail.com',
      'sneha.joshi@gmail.com',
      'pooja.deshmukh@gmail.com',
      'priya.shinde@gmail.com',
      'tejas.patil@gmail.com',
      'rutuja.kulkarni@gmail.com'
    ];
    const userNames = [
      'Aditya Pawar',
      'Omkar Kulkarni',
      'Saurabh Patil',
      'Shubham Jagtap',
      'Akash More',
      'Sneha Joshi',
      'Pooja Deshmukh',
      'Priya Shinde',
      'Tejas Patil',
      'Rutuja Kulkarni'
    ];
    const userAddresses = [
      'Baner Road, Pune',
      'Kothrud, Pune',
      'Hinjewadi Phase 2, Pune',
      'Pimple Saudagar, Pune',
      'Katraj, Pune',
      'FC Road, Pune',
      'Aundh, Pune',
      'Hadapsar, Pune',
      'Erandwane, Pune',
      'Wakad, Pune'
    ];

    for (let i = 0; i < 10; i++) {
      const result = await db.query(
        `INSERT INTO users (name, email, password, address, role) 
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [userNames[i], userEmails[i], userPass, userAddresses[i], 'USER']
      );
      userIds.push(result.rows[0].id);
    }

    console.log(`Created: 1 Admin, 5 Store Owners, 10 Normal Users.`);

    // 4. Create 5 Stores
    console.log('Creating stores...');
    const storeIds = [];
    const storeNames = [
      'Chitale Bandhu Mithaiwale',
      'Vaishali Restaurant',
      'Pune Mobile Hub',
      'Fashion Point FC Road',
      'Shree Ganesh Super Market'
    ];
    const storeEmails = [
      'info@chitalebandhu.in',
      'contact@vaishalipune.com',
      'sales@punemobilehub.com',
      'fcroad@fashionpoint.in',
      'hello@shreeganeshmarket.com'
    ];
    const storeAddresses = [
      'FC Road, Pune',
      'JM Road, Pune',
      'Baner Road, Pune',
      'Kothrud, Pune',
      'Hinjewadi Phase 1, Pune'
    ];

    for (let i = 0; i < 5; i++) {
      const result = await db.query(
        `INSERT INTO stores (name, email, address, owner_id) 
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [storeNames[i], storeEmails[i], storeAddresses[i], ownerIds[i]]
      );
      storeIds.push(result.rows[0].id);
    }

    console.log(`Created 5 Stores.`);

    // 5. Create 20 Ratings
    // Distributed across the 5 stores from different normal users, UNIQUE(user_id, store_id)
    console.log('Creating ratings...');
    const ratingsData = [
      { userIdIndex: 0, storeIdIndex: 0, rating: 5 }, 
      { userIdIndex: 0, storeIdIndex: 1, rating: 4 }, 
      { userIdIndex: 0, storeIdIndex: 2, rating: 3 }, 
      
      { userIdIndex: 1, storeIdIndex: 0, rating: 4 }, 
      { userIdIndex: 1, storeIdIndex: 3, rating: 5 }, 
      
      { userIdIndex: 2, storeIdIndex: 1, rating: 5 }, 
      { userIdIndex: 2, storeIdIndex: 4, rating: 4 }, 
      
      { userIdIndex: 3, storeIdIndex: 2, rating: 2 }, 
      { userIdIndex: 3, storeIdIndex: 4, rating: 5 }, 
      
      { userIdIndex: 4, storeIdIndex: 0, rating: 3 }, 
      { userIdIndex: 4, storeIdIndex: 3, rating: 4 }, 
      
      { userIdIndex: 5, storeIdIndex: 1, rating: 3 }, 
      { userIdIndex: 5, storeIdIndex: 2, rating: 4 }, 
      { userIdIndex: 5, storeIdIndex: 4, rating: 4 }, 
      
      { userIdIndex: 6, storeIdIndex: 0, rating: 5 }, 
      { userIdIndex: 6, storeIdIndex: 3, rating: 3 }, 
      
      { userIdIndex: 7, storeIdIndex: 1, rating: 2 }, 
      { userIdIndex: 7, storeIdIndex: 4, rating: 3 }, 
      
      { userIdIndex: 8, storeIdIndex: 2, rating: 5 }, 
      
      { userIdIndex: 9, storeIdIndex: 3, rating: 4 }, 
    ];

    for (const r of ratingsData) {
      await db.query(
        `INSERT INTO ratings (user_id, store_id, rating) 
         VALUES ($1, $2, $3)`,
        [userIds[r.userIdIndex], storeIds[r.storeIdIndex], r.rating]
      );
    }

    console.log(`Seeded ${ratingsData.length} Ratings successfully.`);
    console.log('Database Seeding finished successfully!');
    process.exit(0);

  } catch (error) {
    console.error('Seeding Failed:', error);
    process.exit(1);
  }
};

seed();
