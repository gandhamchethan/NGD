# 🍽️ RestaurantHub - Multi-Database Restaurant Management System

A comprehensive restaurant management application built with **React**, **Node.js/Express**, and three powerful databases: **PostgreSQL**, **CouchDB**, and **Neo4j**.

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Database Architecture](#database-architecture)
4. [Setup Instructions](#setup-instructions)
5. [API Endpoints](#api-endpoints)
6. [Frontend Features](#frontend-features)
7. [Project Structure](#project-structure)

---

## 🎯 Project Overview

RestaurantHub is a full-stack web application that demonstrates how to integrate multiple database systems in a single application. Each database serves a specific purpose:

- **PostgreSQL**: Structured data (restaurants, menus, orders)
- **CouchDB**: Document storage and caching
- **Neo4j**: Graph-based relationships (customer-restaurant connections, recommendations)

### Key Features

✅ Multi-database integration  
✅ Real-time order management  
✅ Restaurant menu management  
✅ Analytics & insights  
✅ Customer relationship tracking  
✅ Responsive, modern UI/UX  
✅ REST API with CORS support  
✅ Interactive shopping cart  

---

## 🛠️ Technology Stack

### Backend
- **Node.js** (Runtime)
- **Express.js** (Web framework)
- **PostgreSQL** (Relational database)
- **CouchDB** (Document database)
- **Neo4j** (Graph database)
- **CORS** (Cross-Origin Resource Sharing)

### Frontend
- **React 18** (UI library)
- **CSS3** (Styling with variables & animations)
- **Fetch API** (HTTP requests)
- **Modern Browser APIs**

---

## 🗄️ Database Architecture

### PostgreSQL (Relational Data)
Stores structured, normalized data:
```
Restaurants → Menu Items → Orders → Order Items
```

**Tables:**
- `restaurants`: Restaurant details
- `menu_items`: Food items with prices
- `orders`: Order records
- `order_items`: Order line items

**Best For:** ACID compliance, complex relationships, transactions

### CouchDB (Document Storage)
Stores denormalized JSON documents:
```
{
  "type": "restaurant",
  "name": "...",
  "cuisine": "...",
  "pgId": 123
}
```

**Best For:** Caching, offline sync, document flexibility

### Neo4j (Graph Database)
Models relationships between entities:
```
(Customer)-[:PLACED]->(Order)-[:FOR]->(Restaurant)
(Restaurant)-[:HAS_MENU_ITEM]->(MenuItem)
```

**Best For:** Recommendations, relationship queries, pattern matching

---

## 🚀 Setup Instructions

### Prerequisites

- Node.js 14+ installed
- PostgreSQL 12+ running
- CouchDB 3.0+ running
- Neo4j 4.0+ running
- npm or yarn

### Step 1: PostgreSQL Setup

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE restaurant_db;

# Switch to database
\c restaurant_db

# Tables will be created automatically by the server
```

### Step 2: CouchDB Setup

```bash
# CouchDB usually runs at http://localhost:5984

# Create admin user (if not exists)
# Access Fauxton UI: http://localhost:5984/_utils

# Or use curl:
curl -X PUT http://localhost:5984/_users/org.couchdb.user:admin \
  -H "Content-Type: application/json" \
  -d '{"type":"user","name":"admin","password":"password","roles":["_admin"],"_id":"org.couchdb.user:admin"}'
```

### Step 3: Neo4j Setup

```bash
# Neo4j typically runs at http://localhost:7687

# Access Neo4j Browser: http://localhost:7474

# Set password on first login (default: neo4j/neo4j)
```

### Step 4: Backend Setup

```bash
# Clone/create project directory
cd restaurant-management-api

# Install dependencies
npm install

# Create .env file from template
cp .env.example .env

# Edit .env with your database credentials
nano .env

# Start the server
npm start
# OR for development with auto-reload
npm run dev
```

The backend will:
- ✅ Create PostgreSQL tables automatically
- ✅ Initialize CouchDB database
- ✅ Set up Neo4j constraints
- Run on: `http://localhost:5000`

### Step 5: Frontend Setup

```bash
# In a new terminal
cd restaurant-management-frontend

# Install dependencies (rename frontend-package.json to package.json)
cp ../frontend-package.json package.json
npm install

# Start development server
npm start
```

Frontend runs on: `http://localhost:3000`

---

## 📡 API Endpoints

### Restaurants
```
GET    /api/restaurants              # Get all restaurants
POST   /api/restaurants              # Create restaurant
```

**POST /api/restaurants Body:**
```json
{
  "name": "Restaurant Name",
  "cuisine": "Italian",
  "rating": 4.5,
  "address": "123 Main St"
}
```

### Menu Items
```
GET    /api/restaurants/:id/menu     # Get menu items
POST   /api/menu-items               # Add menu item
```

**POST /api/menu-items Body:**
```json
{
  "restaurantId": 1,
  "name": "Pasta Carbonara",
  "description": "Classic Italian pasta",
  "price": 350.00,
  "category": "Main"
}
```

### Orders
```
GET    /api/orders                   # Get all orders
POST   /api/orders                   # Create order
PUT    /api/orders/:id               # Update order status
```

**POST /api/orders Body:**
```json
{
  "restaurantId": 1,
  "customerName": "John Doe",
  "items": [
    { "menuItemId": 1, "quantity": 2 },
    { "menuItemId": 2, "quantity": 1 }
  ]
}
```

**PUT /api/orders/:id Body:**
```json
{
  "status": "confirmed"  // pending, confirmed, completed
}
```

### Analytics
```
GET    /api/analytics/restaurant/:id # Get restaurant analytics
GET    /api/recommendations/customer/:email
```

---

## 💻 Frontend Features

### Restaurants Tab
- 📋 Browse all restaurants
- ⭐ View ratings and cuisine types
- ➕ Add new restaurants
- 🎯 Select restaurant for ordering

### Menu Tab
- 🍽️ View categorized menu items
- 💰 See prices and descriptions
- 🛒 Add items to shopping cart
- 📊 Organized by category (Appetizer, Main, Dessert, Beverage)

### Orders Tab
- 📦 View all orders
- 🔄 Update order status
- 📅 See order history
- 👤 Customer information

### Analytics Tab
- 📈 Total orders count
- 💵 Revenue tracking
- 📊 Average order value
- ✅ Completed orders metrics

---

## 📁 Project Structure

```
restaurant-management/
│
├── Backend (Node.js/Express)
│   ├── server.js                 # Main Express server
│   ├── package.json              # Dependencies
│   ├── .env.example              # Environment template
│   └── .env                       # Your credentials (not in git)
│
├── Frontend (React)
│   ├── App.jsx                   # Main React component
│   ├── App.css                   # Styling
│   ├── package.json              # Frontend dependencies
│   └── public/
│       └── index.html            # HTML entry point
│
└── docs/
    └── DATABASE_SCHEMA.md        # Schema details
```

---

## 🔗 Database Integration Flow

### Creating a Restaurant

```
1. REST API receives POST /api/restaurants
   ↓
2. Backend inserts into PostgreSQL
   ├─ Stores structured restaurant data
   └─ Gets auto-generated ID
   ↓
3. Backend inserts into CouchDB
   ├─ Stores document with reference to PostgreSQL ID
   └─ Enables caching and offline sync
   ↓
4. Backend creates in Neo4j
   ├─ Creates :Restaurant node
   └─ Enables relationship queries
   ↓
5. Response sent to frontend
```

### Creating an Order

```
1. Customer submits order with items
   ↓
2. PostgreSQL: Create order record
   └─ Calculate totals
   ↓
3. PostgreSQL: Insert order items
   └─ Create foreign key relationships
   ↓
4. CouchDB: Store document
   └─ Backup and caching
   ↓
5. Neo4j: Create relationships
   ├─ (Customer)-[:PLACED]->(Order)
   ├─ (Order)-[:FOR]->(Restaurant)
   └─ Track customer patterns
```

---

## 🎨 UI/UX Highlights

- **Modern Design**: Gradient backgrounds, smooth animations
- **Responsive Layout**: Mobile, tablet, and desktop support
- **Interactive Components**: Hover effects, transitions, scale transforms
- **Visual Hierarchy**: Color-coded status badges, emphasis on key data
- **Accessibility**: Clear typography, good contrast ratios
- **Performance**: CSS animations (no JavaScript overhead)

---

## 🔐 Security Best Practices

1. **Environment Variables**: Sensitive credentials in .env
2. **CORS**: Configured for your frontend domain
3. **Input Validation**: Server-side validation on all endpoints
4. **Database Permissions**: Use principle of least privilege
5. **API Limits**: Consider adding rate limiting for production

---

## 📊 Sample Data to Test

### Add Restaurant
```json
{
  "name": "The Italian Corner",
  "cuisine": "Italian",
  "rating": 4.7,
  "address": "456 Main Street, Downtown"
}
```

### Add Menu Item
```json
{
  "restaurantId": 1,
  "name": "Spaghetti Aglio e Olio",
  "description": "Classic pasta with garlic and olive oil",
  "price": 320,
  "category": "Main"
}
```

### Create Order
```json
{
  "restaurantId": 1,
  "customerName": "Rahul Kumar",
  "items": [
    { "menuItemId": 1, "quantity": 2 },
    { "menuItemId": 2, "quantity": 1 }
  ]
}
```

---

## 🐛 Troubleshooting

### Issue: Cannot connect to PostgreSQL
```
Solution: Check credentials in .env
- Verify PostgreSQL is running: psql -U postgres
- Ensure database 'restaurant_db' exists
```

### Issue: CouchDB connection error
```
Solution: 
- Check CouchDB is running on port 5984
- Verify admin credentials
- Visit http://localhost:5984/_utils to manage users
```

### Issue: Neo4j authentication failed
```
Solution:
- Visit http://localhost:7474
- Change default password if needed
- Update credentials in .env
```

### Issue: Frontend cannot reach backend
```
Solution:
- Verify backend is running on port 5000
- Check CORS is enabled in server.js
- Check browser console for exact error
```

---

## 📚 Advanced Topics

### Database Replication
- **PostgreSQL**: Use WAL, streaming replication
- **CouchDB**: Built-in bidirectional replication
- **Neo4j**: Enterprise clustering available

### Performance Optimization
- Add indexes to PostgreSQL tables
- Cache frequently accessed data in CouchDB
- Use Neo4j Cypher query optimization

### Scaling Strategy
- PostgreSQL: Sharding, read replicas
- CouchDB: Horizontal scalability built-in
- Neo4j: Graph scaling patterns

---

## 📝 License

This project is open source and available for educational purposes.

---

## 🤝 Contributing

Feel free to fork, modify, and improve this project!

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API endpoint documentation
3. Inspect browser console for errors
4. Check server logs for detailed messages

---

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [CouchDB Documentation](https://docs.couchdb.org/)
- [Neo4j Documentation](https://neo4j.com/docs/)
- [React Documentation](https://react.dev/)

---

**Happy coding! 🚀**
