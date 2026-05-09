import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE = 'http://localhost:5000/api';

export default function RestaurantApp() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [activeTab, setActiveTab] = useState('restaurants');
  const [showNewRestaurantForm, setShowNewRestaurantForm] = useState(false);
  const [showNewMenuForm, setShowNewMenuForm] = useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch restaurants on mount
  useEffect(() => {
    fetchRestaurants();
    fetchOrders();
  }, []);

  // Fetch menu when restaurant is selected
  useEffect(() => {
    if (selectedRestaurant) {
      fetchMenu(selectedRestaurant.id);
      fetchAnalytics(selectedRestaurant.id);
    }
  }, [selectedRestaurant]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/restaurants`);
      const data = await response.json();
      setRestaurants(data);
    } catch (err) {
      console.error('Error fetching restaurants:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMenu = async (restaurantId) => {
    try {
      const response = await fetch(`${API_BASE}/restaurants/${restaurantId}/menu`);
      const data = await response.json();
      setMenuItems(data);
    } catch (err) {
      console.error('Error fetching menu:', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API_BASE}/orders`);
      const data = await response.json();
      setOrders(data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  const fetchAnalytics = async (restaurantId) => {
    try {
      const response = await fetch(`${API_BASE}/analytics/restaurant/${restaurantId}`);
      const data = await response.json();
      setAnalyticsData(data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    }
  };

  const handleAddRestaurant = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    try {
      const response = await fetch(`${API_BASE}/restaurants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(formData))
      });
      const newRestaurant = await response.json();
      setRestaurants([...restaurants, newRestaurant]);
      setShowNewRestaurantForm(false);
      e.target.reset();
    } catch (err) {
      console.error('Error adding restaurant:', err);
    }
  };

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      restaurantId: selectedRestaurant.id,
      ...Object.fromEntries(formData)
    };
    try {
      const response = await fetch(`${API_BASE}/menu-items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const newItem = await response.json();
      setMenuItems([...menuItems, newItem]);
      setShowNewMenuForm(false);
      e.target.reset();
    } catch (err) {
      console.error('Error adding menu item:', err);
    }
  };

  const handleAddToCart = (item) => {
    const existingItem = cart.find(ci => ci.menuItemId === item.id);
    if (existingItem) {
      setCart(cart.map(ci =>
        ci.menuItemId === item.id
          ? { ...ci, quantity: ci.quantity + 1 }
          : ci
      ));
    } else {
      setCart([...cart, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }]);
    }
  };

  const handleRemoveFromCart = (menuItemId) => {
    setCart(cart.filter(item => item.menuItemId !== menuItemId));
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const orderData = {
      restaurantId: selectedRestaurant.id,
      customerName: formData.get('customerName'),
      items: cart
    };
    try {
      const response = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      const newOrder = await response.json();
      setOrders([newOrder, ...orders]);
      setCart([]);
      setShowCheckoutForm(false);
      e.target.reset();
    } catch (err) {
      console.error('Error creating order:', err);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(`${API_BASE}/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const updatedOrder = await response.json();
      setOrders(orders.map(o => o.id === orderId ? updatedOrder : o));
    } catch (err) {
      console.error('Error updating order:', err);
    }
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">🍽️ RestaurantHub</h1>
          <p className="app-subtitle">Multi-Database Restaurant Management System</p>
        </div>
      </header>

      <nav className="tab-navigation">
        <button
          className={`tab-button ${activeTab === 'restaurants' ? 'active' : ''}`}
          onClick={() => setActiveTab('restaurants')}
        >
          Restaurants
        </button>
        <button
          className={`tab-button ${activeTab === 'menu' ? 'active' : ''}`}
          onClick={() => setActiveTab('menu')}
        >
          Menu
        </button>
        <button
          className={`tab-button ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Orders
        </button>
        {selectedRestaurant && (
          <button
            className={`tab-button ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            Analytics
          </button>
        )}
      </nav>

      <main className="app-main">
        {/* RESTAURANTS TAB */}
        {activeTab === 'restaurants' && (
          <section className="tab-content restaurants-section">
            <div className="section-header">
              <h2>Restaurants</h2>
              <button
                className="btn btn-primary"
                onClick={() => setShowNewRestaurantForm(!showNewRestaurantForm)}
              >
                {showNewRestaurantForm ? '✕ Cancel' : '+ Add Restaurant'}
              </button>
            </div>

            {showNewRestaurantForm && (
              <form className="form-card new-restaurant-form" onSubmit={handleAddRestaurant}>
                <h3>Create New Restaurant</h3>
                <div className="form-group">
                  <label>Restaurant Name</label>
                  <input type="text" name="name" required />
                </div>
                <div className="form-group">
                  <label>Cuisine Type</label>
                  <input type="text" name="cuisine" required />
                </div>
                <div className="form-group">
                  <label>Rating</label>
                  <input type="number" name="rating" step="0.1" min="0" max="5" />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <textarea name="address" rows="3"></textarea>
                </div>
                <button type="submit" className="btn btn-primary">Create Restaurant</button>
              </form>
            )}

            {loading ? (
              <div className="loading">Loading restaurants...</div>
            ) : (
              <div className="restaurants-grid">
                {restaurants.map(restaurant => (
                  <div
                    key={restaurant.id}
                    className={`restaurant-card ${selectedRestaurant?.id === restaurant.id ? 'selected' : ''}`}
                    onClick={() => setSelectedRestaurant(restaurant)}
                  >
                    <div className="restaurant-header">
                      <h3>{restaurant.name}</h3>
                      <span className="rating">⭐ {restaurant.rating || 'N/A'}</span>
                    </div>
                    <p className="cuisine">{restaurant.cuisine}</p>
                    <p className="address">{restaurant.address}</p>
                    <button className="btn btn-secondary">View Details</button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* MENU TAB */}
        {activeTab === 'menu' && (
          <section className="tab-content menu-section">
            {selectedRestaurant ? (
              <>
                <div className="section-header">
                  <div>
                    <h2>{selectedRestaurant.name} - Menu</h2>
                    <p className="section-subtitle">{selectedRestaurant.cuisine} Cuisine</p>
                  </div>
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowNewMenuForm(!showNewMenuForm)}
                  >
                    {showNewMenuForm ? '✕ Cancel' : '+ Add Item'}
                  </button>
                </div>

                {showNewMenuForm && (
                  <form className="form-card new-menu-form" onSubmit={handleAddMenuItem}>
                    <h3>Add Menu Item</h3>
                    <div className="form-group">
                      <label>Item Name</label>
                      <input type="text" name="name" required />
                    </div>
                    <div className="form-group">
                      <label>Description</label>
                      <textarea name="description" rows="3"></textarea>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Price (₹)</label>
                        <input type="number" name="price" step="0.01" required />
                      </div>
                      <div className="form-group">
                        <label>Category</label>
                        <input type="text" name="category" placeholder="e.g., Appetizer, Main, Dessert" />
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary">Add Item</button>
                  </form>
                )}

                <div className="menu-categories">
                  {['Appetizer', 'Main', 'Dessert', 'Beverage'].map(category => {
                    const categoryItems = menuItems.filter(item => item.category === category);
                    return categoryItems.length > 0 ? (
                      <div key={category} className="menu-category">
                        <h3>{category}</h3>
                        <div className="menu-items-list">
                          {categoryItems.map(item => (
                            <div key={item.id} className="menu-item-card">
                              <div className="menu-item-info">
                                <h4>{item.name}</h4>
                                <p>{item.description}</p>
                                <span className="price">₹{item.price}</span>
                              </div>
                              <button
                                className="btn btn-accent"
                                onClick={() => handleAddToCart(item)}
                              >
                                Add to Cart
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null;
                  })}
                </div>

                {/* SHOPPING CART */}
                {cart.length > 0 && (
                  <div className="cart-sidebar">
                    <h3>🛒 Shopping Cart</h3>
                    <div className="cart-items">
                      {cart.map(item => (
                        <div key={item.menuItemId} className="cart-item">
                          <div className="cart-item-info">
                            <p>{item.name}</p>
                            <span className="cart-item-qty">x{item.quantity}</span>
                          </div>
                          <div className="cart-item-actions">
                            <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                            <button
                              className="btn-remove"
                              onClick={() => handleRemoveFromCart(item.menuItemId)}
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="cart-total">
                      <h4>Total: ₹{getCartTotal()}</h4>
                      <button
                        className="btn btn-primary"
                        onClick={() => setShowCheckoutForm(!showCheckoutForm)}
                      >
                        Proceed to Checkout
                      </button>
                    </div>

                    {showCheckoutForm && (
                      <form className="checkout-form" onSubmit={handleCheckout}>
                        <h4>Customer Details</h4>
                        <input
                          type="text"
                          name="customerName"
                          placeholder="Your Name"
                          required
                        />
                        <button type="submit" className="btn btn-primary">
                          Place Order
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="empty-state">
                <p>Select a restaurant to view menu items</p>
              </div>
            )}
          </section>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <section className="tab-content orders-section">
            <div className="section-header">
              <h2>Orders</h2>
            </div>

            {orders.length === 0 ? (
              <div className="empty-state">
                <p>No orders yet</p>
              </div>
            ) : (
              <div className="orders-list">
                {orders.map(order => (
                  <div key={order.id} className="order-card">
                    <div className="order-header">
                      <div>
                        <h4>Order #{order.id}</h4>
                        <p className="customer-name">{order.customer_name}</p>
                      </div>
                      <span className={`status-badge status-${order.status}`}>
                        {order.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="order-details">
                      <p><strong>Items:</strong> {order.item_count}</p>
                      <p><strong>Total:</strong> ₹{parseFloat(order.total_amount).toFixed(2)}</p>
                      <p className="order-date">{new Date(order.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="status-actions">
                      {order.status === 'pending' && (
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleUpdateOrderStatus(order.id, 'confirmed')}
                        >
                          Confirm
                        </button>
                      )}
                      {order.status === 'confirmed' && (
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleUpdateOrderStatus(order.id, 'completed')}
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <section className="tab-content analytics-section">
            {selectedRestaurant ? (
              <>
                <div className="section-header">
                  <h2>{selectedRestaurant.name} - Analytics</h2>
                </div>

                {analyticsData ? (
                  <div className="analytics-grid">
                    <div className="analytics-card">
                      <h4>Total Orders</h4>
                      <p className="analytics-value">{analyticsData.total_orders || 0}</p>
                    </div>
                    <div className="analytics-card">
                      <h4>Total Revenue</h4>
                      <p className="analytics-value">₹{parseFloat(analyticsData.revenue || 0).toFixed(2)}</p>
                    </div>
                    <div className="analytics-card">
                      <h4>Average Order Value</h4>
                      <p className="analytics-value">₹{parseFloat(analyticsData.avg_order_value || 0).toFixed(2)}</p>
                    </div>
                    <div className="analytics-card">
                      <h4>Completed Orders</h4>
                      <p className="analytics-value">{analyticsData.completed_orders || 0}</p>
                    </div>
                  </div>
                ) : (
                  <div className="loading">Loading analytics...</div>
                )}
              </>
            ) : (
              <div className="empty-state">
                <p>Select a restaurant to view analytics</p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
