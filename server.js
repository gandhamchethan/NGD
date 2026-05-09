const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Pool } = require('pg');
const nano = require('nano');
const neo4j = require('neo4j-driver');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ============= DATABASE CONNECTIONS =============

// PostgreSQL Connection
const pgPool = new Pool({
  user: process.env.PG_USER || 'postgres',
  password: process.env.PG_PASSWORD || 'password',
  host: process.env.PG_HOST || 'localhost',
  port: process.env.PG_PORT || 5432,
  database: process.env.PG_DATABASE || 'restaurant_db'
});

// CouchDB Connection
const couchdbURL = process.env.COUCHDB_URL || 'http://admin:password@localhost:5984';
const couchdbConnection = nano(couchdbURL);
let couchDB;

const initCouchDB = async () => {
  try {
    const dbList = await couchdbConnection.db.list();
    if (!dbList.includes('restaurant_db')) {
      await couchdbConnection.db.create('restaurant_db');
    }
    couchDB = couchdbConnection.db.use('restaurant_db');
    console.log('CouchDB connected');
  } catch (err) {
    console.error('CouchDB error:', err.message);
  }
};

// Neo4j Connection
const neo4jDriver = neo4j.driver(
  process.env.NEO4J_URL || 'bolt://localhost:7687',
  neo4j.auth.basic(
    process.env.NEO4J_USER || 'neo4j',
    process.env.NEO4J_PASSWORD || 'password'
  )
);

// ============= INITIALIZATION =============

const initializeDatabases = async () => {
  // PostgreSQL setup
  try {
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS restaurants (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        cuisine VARCHAR(100),
        rating DECIMAL(3,2),
        address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS menu_items (
        id SERIAL PRIMARY KEY,
        restaurant_id INTEGER REFERENCES restaurants(id),
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10,2),
        category VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        restaurant_id INTEGER REFERENCES restaurants(id),
        customer_name VARCHAR(255),
        total_amount DECIMAL(10,2),
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES orders(id),
        menu_item_id INTEGER REFERENCES menu_items(id),
        quantity INTEGER,
        price DECIMAL(10,2)
      );
    `);
    console.log('PostgreSQL initialized');
  } catch (err) {
    console.error('PostgreSQL init error:', err.message);
  }

  // CouchDB setup
  await initCouchDB();

  // Neo4j setup
  const session = neo4jDriver.session();
  try {
    await session.run(`
      CREATE CONSTRAINT IF NOT EXISTS ON (r:Restaurant) ASSERT r.id IS UNIQUE;
      CREATE CONSTRAINT IF NOT EXISTS ON (c:Customer) ASSERT c.email IS UNIQUE;
      CREATE CONSTRAINT IF NOT EXISTS ON (m:MenuItem) ASSERT m.id IS UNIQUE;
    `);
    console.log('Neo4j initialized');
  } catch (err) {
    console.error('Neo4j init error:', err.message);
  } finally {
    await session.close();
  }
};

// ============= RESTAURANT ROUTES =============

// Get all restaurants
app.get('/api/restaurants', async (req, res) => {
  try {
    const result = await pgPool.query('SELECT * FROM restaurants');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create restaurant
app.post('/api/restaurants', async (req, res) => {
  const { name, cuisine, rating, address } = req.body;
  try {
    // PostgreSQL
    const pgResult = await pgPool.query(
      'INSERT INTO restaurants (name, cuisine, rating, address) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, cuisine, rating, address]
    );
    const restaurantId = pgResult.rows[0].id;

    // CouchDB
    await couchDB.insert({
      type: 'restaurant',
      name,
      cuisine,
      rating,
      address,
      pgId: restaurantId,
      created_at: new Date()
    });

    // Neo4j
    const session = neo4jDriver.session();
    try {
      await session.run(
        `CREATE (r:Restaurant {id: $id, name: $name, cuisine: $cuisine, rating: $rating})`,
        { id: restaurantId, name, cuisine, rating }
      );
    } finally {
      await session.close();
    }

    res.json(pgResult.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============= MENU ITEMS ROUTES =============

// Get menu items by restaurant
app.get('/api/restaurants/:restaurantId/menu', async (req, res) => {
  const { restaurantId } = req.params;
  try {
    const result = await pgPool.query(
      'SELECT * FROM menu_items WHERE restaurant_id = $1',
      [restaurantId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add menu item
app.post('/api/menu-items', async (req, res) => {
  const { restaurantId, name, description, price, category } = req.body;
  try {
    // PostgreSQL
    const pgResult = await pgPool.query(
      'INSERT INTO menu_items (restaurant_id, name, description, price, category) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [restaurantId, name, description, price, category]
    );
    const itemId = pgResult.rows[0].id;

    // CouchDB
    await couchDB.insert({
      type: 'menu_item',
      restaurantId,
      name,
      description,
      price,
      category,
      pgId: itemId
    });

    // Neo4j
    const session = neo4jDriver.session();
    try {
      await session.run(
        `MATCH (r:Restaurant {id: $restaurantId})
         CREATE (m:MenuItem {id: $id, name: $name, price: $price})
         CREATE (r)-[:HAS_MENU_ITEM]->(m)`,
        { restaurantId, id: itemId, name, price }
      );
    } finally {
      await session.close();
    }

    res.json(pgResult.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============= ORDER ROUTES =============

// Create order
app.post('/api/orders', async (req, res) => {
  const { restaurantId, customerName, items } = req.body;
  try {
    // PostgreSQL
    let totalAmount = 0;
    const itemsWithPrices = [];
    
    for (const item of items) {
      const menuItemResult = await pgPool.query(
        'SELECT price FROM menu_items WHERE id = $1',
        [item.menuItemId]
      );
      if (menuItemResult.rows.length > 0) {
        const price = menuItemResult.rows[0].price;
        totalAmount += price * item.quantity;
        itemsWithPrices.push({ ...item, price });
      }
    }

    const orderResult = await pgPool.query(
      'INSERT INTO orders (restaurant_id, customer_name, total_amount, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [restaurantId, customerName, totalAmount, 'pending']
    );
    const orderId = orderResult.rows[0].id;

    // Insert order items
    for (const item of itemsWithPrices) {
      await pgPool.query(
        'INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [orderId, item.menuItemId, item.quantity, item.price]
      );
    }

    // CouchDB
    await couchDB.insert({
      type: 'order',
      orderId,
      restaurantId,
      customerName,
      items: itemsWithPrices,
      totalAmount,
      status: 'pending',
      created_at: new Date()
    });

    // Neo4j
    const session = neo4jDriver.session();
    try {
      await session.run(
        `MATCH (r:Restaurant {id: $restaurantId})
         CREATE (o:Order {id: $orderId, customerName: $customerName, total: $total})
         CREATE (c:Customer {email: $email, name: $customerName})
         CREATE (c)-[:PLACED]->(o)
         CREATE (o)-[:FOR]->(r)`,
        { restaurantId, orderId, customerName, total: totalAmount, email: `${customerName.replace(/\s+/g, '.')}@customer.com` }
      );
    } finally {
      await session.close();
    }

    res.json(orderResult.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all orders
app.get('/api/orders', async (req, res) => {
  try {
    const result = await pgPool.query(`
      SELECT o.*, COUNT(oi.id) as item_count
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update order status
app.put('/api/orders/:orderId', async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;
  try {
    const result = await pgPool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, orderId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============= ANALYTICS ROUTES =============

// Get restaurant analytics
app.get('/api/analytics/restaurant/:restaurantId', async (req, res) => {
  const { restaurantId } = req.params;
  try {
    const result = await pgPool.query(`
      SELECT 
        COUNT(DISTINCT o.id) as total_orders,
        SUM(o.total_amount) as revenue,
        AVG(o.total_amount) as avg_order_value,
        COUNT(DISTINCT CASE WHEN o.status = 'completed' THEN o.id END) as completed_orders
      FROM orders o
      WHERE o.restaurant_id = $1
    `, [restaurantId]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get customer recommendations using Neo4j
app.get('/api/recommendations/customer/:email', async (req, res) => {
  const { email } = req.params;
  const session = neo4jDriver.session();
  try {
    const result = await session.run(
      `MATCH (c:Customer {email: $email})-[:PLACED]->(:Order)-[:FOR]->(r:Restaurant)
       MATCH (r)-[:HAS_MENU_ITEM]->(m:MenuItem)
       WITH m, r, COUNT(*) as order_count
       RETURN r.name as restaurant, COLLECT(m.name) as items
       ORDER BY order_count DESC
       LIMIT 5`,
      { email }
    );
    res.json(result.records.map(record => ({
      restaurant: record.get('restaurant'),
      items: record.get('items')
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await session.close();
  }
});

// ============= SERVER START =============

const PORT = process.env.PORT || 5000;

initializeDatabases().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('Connected to: PostgreSQL, CouchDB, and Neo4j');
  });
});

process.on('SIGINT', async () => {
  await pgPool.end();
  await neo4jDriver.close();
  process.exit(0);
});
