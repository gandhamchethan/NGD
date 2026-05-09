# 🏗️ RestaurantHub - System Architecture

## 📐 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                    React Frontend                          │ │
│  │  - Interactive UI with Modern Design                       │ │
│  │  - Real-time Cart Management                               │ │
│  │  - Restaurant & Menu Browsing                              │ │
│  │  - Order Management & Analytics Dashboard                  │ │
│  │                                                             │ │
│  │  Technologies: React 18, CSS3, Fetch API                  │ │
│  │  Port: http://localhost:3000                              │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↕ (HTTP/REST)
┌─────────────────────────────────────────────────────────────────┐
│                      API LAYER (Backend)                         │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │           Express.js REST API Server                       │ │
│  │                                                             │ │
│  │  Endpoints:                                                │ │
│  │  ├─ /api/restaurants          [GET, POST]                │ │
│  │  ├─ /api/restaurants/:id/menu [GET]                      │ │
│  │  ├─ /api/menu-items           [POST]                     │ │
│  │  ├─ /api/orders               [GET, POST, PUT]           │ │
│  │  └─ /api/analytics/...        [GET]                      │ │
│  │                                                             │ │
│  │  Technologies: Node.js, Express.js, CORS                  │ │
│  │  Port: http://localhost:5000                              │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
       ↕                          ↕                          ↕
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│   DATABASE 1     │  │   DATABASE 2     │  │   DATABASE 3     │
│   PostgreSQL     │  │    CouchDB       │  │      Neo4j       │
│                  │  │                  │  │                  │
│ Structured Data  │  │ Document Store   │  │ Graph Database   │
│ ACID Compliance  │  │ Flexible Schema  │  │ Relationships    │
│                  │  │                  │  │                  │
│ Tables:          │  │ Collections:     │  │ Nodes:           │
│ ├─ restaurants   │  │ ├─ restaurants   │  │ ├─ Restaurant    │
│ ├─ menu_items    │  │ ├─ menu_items    │  │ ├─ MenuItem      │
│ ├─ orders        │  │ ├─ orders        │  │ ├─ Customer      │
│ └─ order_items   │  │ └─ (custom)      │  │ └─ Order         │
│                  │  │                  │  │                  │
│ Port: 5432       │  │ Port: 5984       │  │ Port: 7687       │
│ Admin: postgres  │  │ Admin: admin     │  │ Admin: neo4j     │
└──────────────────┘  └──────────────────┘  └──────────────────┘
```

---

## 🔄 Data Flow Diagram

### Creating a Restaurant

```
Frontend (Add Restaurant Form)
         ↓
POST /api/restaurants
         ↓
    Express Route Handler
         ↓
    ┌────────────────────────┐
    │                        │
    ↓                        ↓
PostgreSQL              CouchDB              Neo4j
│                           │                    │
├─ INSERT restaurants   ├─ insert() doc      ├─ CREATE node
├─ Return restaurant   ├─ return ID         ├─ Set properties
│   with auto ID       └─ Document stored   └─ Node created
└─ ID = 1
    │                       │                    │
    ↓                       ↓                    ↓
Response with ID: 1
         ↓
Frontend Updates UI
```

### Placing an Order

```
Frontend (Checkout Form)
    Items: [
      {menuItemId: 1, qty: 2},
      {menuItemId: 2, qty: 1}
    ]
         ↓
POST /api/orders
         ↓
    Express Handler
         ↓
    ┌─ Validate items
    ├─ Calculate total
    ├─ Get menu prices
    │
    ↓
    ┌────────────────────────────────────────────┐
    │                                            │
    ↓                                            ↓
PostgreSQL                              CouchDB
│                                        │
├─ CREATE order record              ├─ Store full order
│  ├─ restaurant_id                 │  ├─ items array
│  ├─ customer_name                 │  ├─ total_amount
│  ├─ total_amount                  │  └─ timestamp
│  └─ status = 'pending'            │
│                                    │
├─ INSERT order_items (relationships)
│  ├─ order_id → menu_item_id
│  ├─ quantity
│  └─ price snapshot
│
├─ Return Order #123
│  ├─ id: 123
│  ├─ total_amount: 1200
│  └─ status: pending
└─ Database saved
         ↓
         ├──────────────────┐
         ↓                  ↓
    Neo4j Graph        Frontend Updates
    ├─ CREATE (c:Customer) 
    ├─ (c)-[:PLACED]->(o:Order)
    ├─ (o)-[:FOR]->(r:Restaurant)
    └─ Relationships tracked
         │
         ↓
    Order Created Successfully
```

---

## 🗄️ Database Schema Relationships

### PostgreSQL (Relational)

```
┌──────────────────┐
│  restaurants     │
├──────────────────┤
│ id (PK)          │
│ name             │
│ cuisine          │
│ rating           │
│ address          │
│ created_at       │
└──────────────────┘
        ↑
        │ (FK: restaurant_id)
        │
┌──────────────────────────┐
│  menu_items              │
├──────────────────────────┤
│ id (PK)                  │
│ restaurant_id (FK)       │
│ name                     │
│ description              │
│ price                    │
│ category                 │
│ created_at               │
└──────────────────────────┘
        ↑
        │ (FK: menu_item_id)
        │
┌───────────────────────────────┐
│  order_items                  │
├───────────────────────────────┤
│ id (PK)                       │
│ order_id (FK)                 │
│ menu_item_id (FK)             │
│ quantity                      │
│ price (snapshot)              │
└───────────────────────────────┘
        ↑
        │ (FK: order_id)
        │
┌──────────────────┐
│  orders          │
├──────────────────┤
│ id (PK)          │
│ restaurant_id    │
│ customer_name    │
│ total_amount     │
│ status           │
│ created_at       │
└──────────────────┘
```

### Neo4j (Graph)

```
                    ┌─────────────────────────┐
                    │    Restaurant Node      │
                    │  {id, name, cuisine}    │
                    └─────────────────────────┘
                             ↑ │ ↓
                    HAS_MENU_ITEM
                             ↑ │ ↓
                    ┌─────────────────────────┐
                    │   MenuItem Node         │
                    │  {id, name, price}      │
                    └─────────────────────────┘


    ┌──────────────────────────────────────────────────────┐
    │                                                      │
    ↓                                                      ↓
Customer Node                                        Order Node
{email, name}                                    {id, customerName}
    │                                                      │
    └──────────────── PLACED ───────────────────────────→ │
                                                           │
    ┌──────────────────────────────────────────────────────┤
    │                                                      │
    └─────────────────── FOR ──────────────────────────→ Restaurant
```

### CouchDB (Document)

```
{
  "_id": "uuid-1",
  "_rev": "1-abc",
  "type": "restaurant",
  "name": "The Italian Corner",
  "cuisine": "Italian",
  "rating": 4.7,
  "address": "456 Main St",
  "pgId": 1,
  "created_at": "2024-01-15T10:30:00Z"
}

{
  "_id": "uuid-2",
  "_rev": "1-def",
  "type": "order",
  "orderId": 123,
  "restaurantId": 1,
  "customerName": "Rahul Kumar",
  "items": [
    {
      "menuItemId": 5,
      "name": "Spaghetti Carbonara",
      "quantity": 2,
      "price": 350
    }
  ],
  "totalAmount": 700,
  "status": "pending",
  "created_at": "2024-01-15T11:45:00Z"
}
```

---

## 🔌 API Request/Response Examples

### 1. GET Restaurants

**Request:**
```
GET /api/restaurants
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "The Italian Corner",
    "cuisine": "Italian",
    "rating": 4.7,
    "address": "456 Main Street",
    "created_at": "2024-01-15T10:30:00Z"
  }
]
```

### 2. POST Order

**Request:**
```
POST /api/orders
Content-Type: application/json

{
  "restaurantId": 1,
  "customerName": "Rahul Kumar",
  "items": [
    {
      "menuItemId": 5,
      "quantity": 2
    },
    {
      "menuItemId": 7,
      "quantity": 1
    }
  ]
}
```

**Processing:**
```
1. Fetch menu item prices from PostgreSQL
2. Calculate total: (price1 * qty1) + (price2 * qty2)
3. Insert order record in PostgreSQL
4. Insert order items relationships
5. Store document in CouchDB
6. Create Neo4j relationships
```

**Response:**
```json
{
  "id": 123,
  "restaurant_id": 1,
  "customer_name": "Rahul Kumar",
  "total_amount": 850.00,
  "status": "pending",
  "created_at": "2024-01-15T11:45:00Z"
}
```

### 3. PUT Order Status

**Request:**
```
PUT /api/orders/123
Content-Type: application/json

{
  "status": "confirmed"
}
```

**Response:**
```json
{
  "id": 123,
  "restaurant_id": 1,
  "customer_name": "Rahul Kumar",
  "total_amount": 850.00,
  "status": "confirmed",
  "created_at": "2024-01-15T11:45:00Z"
}
```

---

## 🎯 Why Three Databases?

### PostgreSQL ✅ Best For:
- **Structured Data**: Restaurants, menus, orders
- **Relationships**: Foreign keys, constraints
- **ACID Properties**: Data consistency
- **Queries**: Complex JOINs, aggregations
- **Example**: "Find all orders for restaurant X with status Y"

### CouchDB ✅ Best For:
- **Document Storage**: Flexible JSON format
- **Caching**: Quick access to recent orders
- **Replication**: Offline-first sync
- **Scalability**: Horizontal scaling
- **Example**: "Cache popular restaurant details"

### Neo4j ✅ Best For:
- **Relationships**: Customer-restaurant connections
- **Recommendations**: "Find similar restaurants"
- **Graph Queries**: Complex pattern matching
- **Network Analysis**: Who ordered what
- **Example**: "Recommend restaurants based on purchase history"

---

## 🔐 Data Consistency Strategy

```
Write Operation Flow:

Frontend Request
    ↓
API Route Handler
    ↓
┌───────────────────────────────────┐
│ PostgreSQL (Primary)              │
│ - Single source of truth          │
│ - Generate ID                     │
│ - Validate constraints            │
└───────────────────────────────────┘
    ↓
    ├─→ CouchDB (Backup/Cache)
    │   - Store document
    │   - Caching layer
    │
    ├─→ Neo4j (Relationships)
    │   - Create relationships
    │   - Track connections
    │
    └─→ Response to Client

Read Operation Flow:

┌─────────────────────────────────┐
│ Try Neo4j (Fast for patterns)   │
│ If relationship query           │
└─────────────────────────────────┘
    ↓ (if relationship query)
PostgreSQL (Fallback)
    - Get canonical data
    - Ensure consistency

┌─────────────────────────────────┐
│ Try CouchDB (Cache)             │
│ If recent data query            │
└─────────────────────────────────┘
    ↓ (if not in cache)
PostgreSQL
    - Get fresh data
    - Update cache
```

---

## 📊 Transaction Flow for Order Creation

```
START TRANSACTION
    │
    ├─ 1. INSERT into orders table
    │      └─ Success → continue
    │      └─ Fail → ROLLBACK & return error
    │
    ├─ 2. INSERT into order_items (loop for each item)
    │      └─ Success → continue
    │      └─ Fail → ROLLBACK & return error
    │
    ├─ 3. INSERT document into CouchDB
    │      └─ Success → continue
    │      └─ Fail → Log warning (non-blocking)
    │
    ├─ 4. CREATE relationships in Neo4j
    │      └─ Success → continue
    │      └─ Fail → Log warning (non-blocking)
    │
    └─ 5. COMMIT & return success
         with order ID

All PostgreSQL operations must succeed (transactional)
CouchDB & Neo4j failures are logged but don't fail the request
```

---

## 🚀 Performance Optimization Opportunities

### 1. Database Indexing
```sql
-- PostgreSQL
CREATE INDEX idx_restaurant_id ON menu_items(restaurant_id);
CREATE INDEX idx_order_created ON orders(created_at);
CREATE INDEX idx_order_status ON orders(status);
```

### 2. Caching Strategy
```
- Cache restaurant list in CouchDB (24 hour TTL)
- Cache menu items per restaurant (12 hour TTL)
- Cache analytics results (1 hour TTL)
```

### 3. Query Optimization
```
- Neo4j: Use EXPLAIN to optimize graph queries
- PostgreSQL: Use EXPLAIN ANALYZE for slow queries
- CouchDB: Use views for common queries
```

### 4. Connection Pooling
```javascript
// PostgreSQL Pool (already implemented)
const pgPool = new Pool({
  max: 20,                  // Maximum connections
  idleTimeoutMillis: 30000, // 30s idle timeout
  connectionTimeoutMillis: 2000,
});
```

---

## 📈 Scaling Strategy

### Horizontal Scaling
```
Load Balancer
    ├─ API Server 1
    ├─ API Server 2
    └─ API Server 3
         ↓
    PostgreSQL (Read Replica)
    CouchDB (Clustered)
    Neo4j (Sharded)
```

### Vertical Scaling
```
Single Server → Multiple Servers → Cloud Infrastructure
- Increase RAM
- More CPU cores
- Faster storage
- CDN for assets
```

---

## 🔍 Monitoring & Debugging

### Database Health Checks

**PostgreSQL:**
```bash
psql -U postgres -c "SELECT now();"
```

**CouchDB:**
```bash
curl http://localhost:5984/_up
```

**Neo4j:**
```bash
curl -X POST http://localhost:7474/db/neo4j/cypher \
  -H "Content-Type: application/json" \
  -d '{"query": "RETURN 1"}'
```

### Application Logs
```
Backend:
- console.log for general info
- console.error for errors
- Implement Winston or Bunyan for production

Frontend:
- Browser console (F12)
- React DevTools extension
- Network tab for API calls
```

---

This architecture ensures:
✅ **Reliability**: Normalized data in PostgreSQL  
✅ **Performance**: Cached documents in CouchDB  
✅ **Intelligence**: Relationship tracking in Neo4j  
✅ **Scalability**: Each database can scale independently  
✅ **Flexibility**: Choose the right database for each use case  

---
