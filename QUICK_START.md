# 🚀 Quick Start Guide - Restaurant Management System

## ⚡ Fastest Setup (Using Docker)

### Option 1: Docker Compose (Recommended)

```bash
# 1. Start all three databases with Docker Compose
docker-compose up -d

# 2. Verify containers are running
docker-compose ps

# 3. Verify databases are healthy
# PostgreSQL: psql -h localhost -U postgres -d restaurant_db
# CouchDB: http://localhost:5984
# Neo4j: http://localhost:7474
```

### Option 2: Manual Database Setup

#### PostgreSQL
```bash
# macOS
brew install postgresql
brew services start postgresql

# Linux
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start

# Windows
# Download from https://www.postgresql.org/download/windows/
# Run installer and follow steps

# Create database
psql -U postgres -c "CREATE DATABASE restaurant_db;"
```

#### CouchDB
```bash
# macOS
brew install couchdb
brew services start couchdb

# Linux
sudo apt-get install couchdb
sudo service couchdb start

# Access at http://localhost:5984

# Set admin credentials (via Fauxton UI or curl)
curl -X PUT http://localhost:5984/_users/org.couchdb.user:admin \
  -H "Content-Type: application/json" \
  -d '{"type":"user","name":"admin","password":"password","roles":["_admin"],"_id":"org.couchdb.user:admin"}'
```

#### Neo4j
```bash
# macOS
brew install neo4j
brew services start neo4j

# Or download from https://neo4j.com/download/community/

# Access Neo4j Browser at http://localhost:7474
# Login with neo4j / neo4j (change password on first login)
```

---

## 📦 Backend Setup

### Step 1: Install Dependencies
```bash
cd restaurant-management-api
npm install
```

### Step 2: Configure Environment
```bash
# Copy example env file
cp .env.example .env

# Edit .env with your database credentials
cat > .env << EOF
# PostgreSQL Configuration
PG_USER=postgres
PG_PASSWORD=postgres_password_123
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=restaurant_db

# CouchDB Configuration
COUCHDB_URL=http://admin:couchdb_password_123@localhost:5984

# Neo4j Configuration
NEO4J_URL=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=neo4j_password_123

# Server Configuration
PORT=5000
NODE_ENV=development
EOF
```

### Step 3: Start Backend Server
```bash
# Development mode (with auto-reload)
npm run dev

# Or production mode
npm start
```

**Expected Output:**
```
Server running on port 5000
Connected to: PostgreSQL, CouchDB, and Neo4j
PostgreSQL initialized
CouchDB connected
Neo4j initialized
```

---

## 🎨 Frontend Setup

### Step 1: Install Dependencies
```bash
cd restaurant-management-frontend
npm install
```

### Step 2: Start Development Server
```bash
npm start
```

**Expected Output:**
```
Compiled successfully!

You can now view restaurant-management-frontend in the browser.
Local: http://localhost:3000
```

**Browser will open at:** `http://localhost:3000`

---

## ✅ Test the Application

### 1. Create a Restaurant
```bash
# Option A: Using Frontend UI
- Click "Restaurants" tab
- Click "+ Add Restaurant" button
- Fill in details:
  - Name: "The Italian Corner"
  - Cuisine: "Italian"
  - Rating: "4.7"
  - Address: "456 Main Street"
- Click "Create Restaurant"

# Option B: Using cURL
curl -X POST http://localhost:5000/api/restaurants \
  -H "Content-Type: application/json" \
  -d '{
    "name": "The Italian Corner",
    "cuisine": "Italian",
    "rating": 4.7,
    "address": "456 Main Street"
  }'
```

### 2. Add Menu Items
```bash
# Using Frontend:
- Select the restaurant from Restaurants tab
- Click "Menu" tab
- Click "+ Add Item"
- Fill in:
  - Item Name: "Spaghetti Carbonara"
  - Description: "Classic Italian pasta"
  - Price: "350"
  - Category: "Main"
- Click "Add Item"

# Using cURL:
curl -X POST http://localhost:5000/api/menu-items \
  -H "Content-Type: application/json" \
  -d '{
    "restaurantId": 1,
    "name": "Spaghetti Carbonara",
    "description": "Classic Italian pasta",
    "price": 350,
    "category": "Main"
  }'
```

### 3. Place an Order
```bash
# Using Frontend:
- In Menu tab, click "Add to Cart" for items
- View cart on the right sidebar
- Click "Proceed to Checkout"
- Enter customer name
- Click "Place Order"

# Using cURL:
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "restaurantId": 1,
    "customerName": "Rahul Kumar",
    "items": [
      {"menuItemId": 1, "quantity": 2}
    ]
  }'
```

### 4. View Orders
```bash
# Using Frontend:
- Click "Orders" tab
- View all orders and their statuses

# Using cURL:
curl http://localhost:5000/api/orders
```

### 5. Update Order Status
```bash
# Using Frontend:
- In Orders tab, click "Confirm" button

# Using cURL:
curl -X PUT http://localhost:5000/api/orders/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "confirmed"}'
```

### 6. View Analytics
```bash
# Using Frontend:
- Select a restaurant
- Click "Analytics" tab
- View statistics for that restaurant

# Using cURL:
curl http://localhost:5000/api/analytics/restaurant/1
```

---

## 🔍 Verify Database Entries

### PostgreSQL
```bash
psql -U postgres -d restaurant_db

# View restaurants
SELECT * FROM restaurants;

# View orders
SELECT * FROM orders;

# View menu items
SELECT * FROM menu_items;

# Exit
\q
```

### CouchDB
```bash
# Access Fauxton UI
# Go to: http://localhost:5984/_utils
# Click on "restaurant_db" database
# View all documents

# Or use curl:
curl http://admin:password@localhost:5984/restaurant_db/_all_docs?include_docs=true
```

### Neo4j
```bash
# Access Neo4j Browser
# Go to: http://localhost:7474

# Run query to see all nodes
MATCH (n) RETURN n LIMIT 25

# View restaurants
MATCH (r:Restaurant) RETURN r

# View relationships
MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN c, o
```

---

## 🛠️ Useful Commands

### Stop All Services
```bash
# If using Docker
docker-compose down

# Stop individual services
docker stop restaurant_postgres
docker stop restaurant_couchdb
docker stop restaurant_neo4j
```

### View Logs
```bash
# Docker logs
docker-compose logs -f postgres
docker-compose logs -f couchdb
docker-compose logs -f neo4j

# Backend logs
npm run dev  # Shows logs in console

# Frontend logs
npm start    # Shows logs in console and browser
```

### Reset Databases (Clean Start)
```bash
# Docker
docker-compose down -v
docker-compose up -d

# Manual - PostgreSQL
psql -U postgres -c "DROP DATABASE IF EXISTS restaurant_db;"
psql -U postgres -c "CREATE DATABASE restaurant_db;"

# Manual - CouchDB (delete via Fauxton or use curl)
curl -X DELETE http://admin:password@localhost:5984/restaurant_db

# Manual - Neo4j
# Visit http://localhost:7474
# Run: MATCH (n) DETACH DELETE n
```

### Watch Files (Auto Reload)
```bash
# Backend (requires nodemon)
npm run dev

# Frontend
npm start  # Already has auto-reload
```

---

## 📊 Database Schema Quick Reference

### PostgreSQL Tables
```sql
-- Restaurants
CREATE TABLE restaurants (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255),
  cuisine VARCHAR(100),
  rating DECIMAL(3,2),
  address TEXT,
  created_at TIMESTAMP
);

-- Menu Items
CREATE TABLE menu_items (
  id SERIAL PRIMARY KEY,
  restaurant_id INTEGER REFERENCES restaurants(id),
  name VARCHAR(255),
  description TEXT,
  price DECIMAL(10,2),
  category VARCHAR(100),
  created_at TIMESTAMP
);

-- Orders
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  restaurant_id INTEGER REFERENCES restaurants(id),
  customer_name VARCHAR(255),
  total_amount DECIMAL(10,2),
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP
);

-- Order Items
CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id),
  menu_item_id INTEGER REFERENCES menu_items(id),
  quantity INTEGER,
  price DECIMAL(10,2)
);
```

### Neo4j Nodes & Relationships
```cypher
-- Nodes
:Restaurant {id, name, cuisine, rating}
:MenuItem {id, name, price}
:Customer {email, name}
:Order {id, customerName, total}

-- Relationships
(Restaurant)-[:HAS_MENU_ITEM]->(MenuItem)
(Customer)-[:PLACED]->(Order)
(Order)-[:FOR]->(Restaurant)
```

---

## 🐛 Troubleshooting Common Issues

### Port Already in Use
```bash
# Kill process on port
# macOS/Linux
lsof -ti:5000 | xargs kill -9
lsof -ti:3000 | xargs kill -9
lsof -ti:5432 | xargs kill -9
lsof -ti:5984 | xargs kill -9
lsof -ti:7687 | xargs kill -9

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Module Not Found
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Database Connection Error
```bash
# Check if databases are running
docker ps

# Verify connection strings in .env
cat .env

# Test PostgreSQL connection
psql -U postgres -h localhost -d restaurant_db

# Test CouchDB
curl http://admin:password@localhost:5984

# Test Neo4j
curl http://localhost:7474
```

### CORS Error
```bash
# Already configured in server.js
# Make sure frontend is on http://localhost:3000
# And backend is on http://localhost:5000
```

---

## 📚 File Reference

| File | Purpose |
|------|---------|
| `server.js` | Express backend server |
| `App.jsx` | React main component |
| `App.css` | Styling and animations |
| `package.json` | Backend dependencies |
| `.env` | Environment configuration |
| `docker-compose.yml` | Database services |
| `README.md` | Full documentation |

---

## 🎉 You're All Set!

Your restaurant management system is now ready to use!

**Access:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- CouchDB UI: http://localhost:5984/_utils
- Neo4j Browser: http://localhost:7474

**Start building!** 🚀

---

## 💡 Next Steps

1. **Explore the UI** - Create restaurants and place orders
2. **Check the database** - Verify data in each database
3. **Modify the code** - Customize for your needs
4. **Add features** - Implement additional functionality
5. **Deploy** - Move to production when ready

Happy coding! 🍽️
