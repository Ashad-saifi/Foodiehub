import React, { useState } from 'react';
import { FaStore, FaUtensils, FaShoppingCart, FaUsers, FaChartBar, FaCog, FaEdit, FaTrash, FaPlus, FaArrowUp, FaDownload, FaPhone, FaEnvelope, FaCalendar, FaShieldAlt } from 'react-icons/fa';
import { useUser } from '../context/UserContext';
import { formatRupees } from '../utils/money';

const AdminPanelEnhanced = () => {
  const { user, userRole } = useUser();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAddRestaurantForm, setShowAddRestaurantForm] = useState(false);
  const [showAddMenuForm, setShowAddMenuForm] = useState(false);
  const [userFilter, setUserFilter] = useState('all');

  // Mock data
  const [restaurants, setRestaurants] = useState([
    { id: 1, name: 'Pizza Palace', location: 'Downtown', status: 'Active', rating: 4.5, revenue: 15000, orders: 245 },
    { id: 2, name: 'Burger Joint', location: 'Uptown', status: 'Active', rating: 4.2, revenue: 12000, orders: 198 },
    { id: 3, name: 'Sushi Express', location: 'Midtown', status: 'Inactive', rating: 4.7, revenue: 8000, orders: 132 },
  ]);

  const [menuItems, setMenuItems] = useState([
    { id: 1, name: 'Margherita Pizza', restaurant: 'Pizza Palace', price: 12.99, category: 'Pizza', available: true, orders: 342 },
    { id: 2, name: 'Classic Burger', restaurant: 'Burger Joint', price: 9.99, category: 'Burgers', available: true, orders: 289 },
    { id: 3, name: 'California Roll', restaurant: 'Sushi Express', price: 8.99, category: 'Sushi', available: false, orders: 156 },
  ]);

  const [orders, setOrders] = useState([
    { id: 1, customer: 'John Doe', restaurant: 'Pizza Palace', total: 27.98, status: 'Delivered', date: '2024-01-15', items: 2 },
    { id: 2, customer: 'Jane Smith', restaurant: 'Burger Joint', total: 15.99, status: 'In Progress', date: '2024-01-16', items: 1 },
    { id: 3, customer: 'Mike Johnson', restaurant: 'Sushi Express', total: 34.50, status: 'Pending', date: '2024-01-16', items: 3 },
  ]);

  const [users, setUsers] = useState([
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Customer', status: 'Active', joinDate: '2023-12-01', totalSpent: 1250 },
    { id: 2, name: 'Admin User', email: 'admin@example.com', role: 'Admin', status: 'Active', joinDate: '2023-11-01', totalSpent: 0 },
    { id: 3, name: 'Jane Smith', email: 'jane@example.com', role: 'Customer', status: 'Active', joinDate: '2024-01-01', totalSpent: 890 },
  ]);

  const [newRestaurant, setNewRestaurant] = useState({ name: '', location: '', cuisineType: '' });
  const [newMenuItem, setNewMenuItem] = useState({ name: '', restaurant: '', price: '', category: '' });

  // Add restaurant
  const addRestaurant = () => {
    if (newRestaurant.name && newRestaurant.location) {
      setRestaurants([...restaurants, {
        id: Date.now(),
        name: newRestaurant.name,
        location: newRestaurant.location,
        status: 'Active',
        rating: 0,
        revenue: 0,
        orders: 0
      }]);
      setNewRestaurant({ name: '', location: '', cuisineType: '' });
    }
  };

  // Add menu item
  const addMenuItem = () => {
    if (newMenuItem.name && newMenuItem.restaurant && newMenuItem.price) {
      setMenuItems([...menuItems, {
        id: Date.now(),
        name: newMenuItem.name,
        restaurant: newMenuItem.restaurant,
        price: parseFloat(newMenuItem.price),
        category: newMenuItem.category,
        available: true,
        orders: 0
      }]);
      setNewMenuItem({ name: '', restaurant: '', price: '', category: '' });
    }
  };

  const handleDelete = (type, id) => {
    if (type === 'restaurant') setRestaurants(restaurants.filter(r => r.id !== id));
    if (type === 'menu') setMenuItems(menuItems.filter(m => m.id !== id));
    if (type === 'order') setOrders(orders.filter(o => o.id !== id));
    if (type === 'user') setUsers(users.filter(u => u.id !== id));
  };

  // Calculate statistics
  const totalRevenue = restaurants.reduce((sum, r) => sum + r.revenue, 0);
  const totalOrders = orders.length;
  const totalUsers = users.filter(u => u.role === 'Customer').length;
  const avgOrderValue = totalOrders > 0 ? orders.reduce((sum, o) => sum + o.total, 0) / totalOrders : 0;

  // Additional analytics
  const activeRestaurants = restaurants.filter(r => r.status === 'Active').length;
  const topRestaurant = restaurants.reduce((max, r) => r.revenue > max.revenue ? r : max, restaurants[0]);
  const totalCustomersSpent = users.filter(u => u.role === 'Customer').reduce((sum, u) => sum + u.totalSpent, 0);

  const handleExportData = () => {
    const data = {
      restaurants,
      menuItems,
      orders,
      users,
      analytics: { totalRevenue, totalOrders, totalUsers, avgOrderValue }
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'foodiehub-data.json';
    a.click();
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: FaChartBar },
    { id: 'restaurants', label: 'Restaurants', icon: FaStore },
    { id: 'menu', label: 'Menu Items', icon: FaUtensils },
    { id: 'orders', label: 'Orders', icon: FaShoppingCart },
    { id: 'users', label: 'Users', icon: FaUsers },
    { id: 'analytics', label: 'Analytics', icon: FaArrowUp },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <FaShieldAlt className="text-3xl text-purple-600" />
              <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
            </div>
            <p className="text-gray-600">Full system management - View all restaurants, users, and activities</p>
            <p className="text-sm text-purple-600 mt-2">👤 Admin: {user?.name || 'Administrator'}</p>
          </div>
          <button
            onClick={handleExportData}
            className="mt-4 sm:mt-0 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
          >
            <FaDownload /> Export Data
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-4 sm:space-x-8 overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="text-lg" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Revenue</p>
                    <p className="text-3xl font-bold text-gray-900">{formatRupees(totalRevenue)}</p>
                  </div>
                  <FaArrowUp className="text-4xl text-green-500 opacity-20" />
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Active Restaurants</p>
                    <p className="text-3xl font-bold text-gray-900">{activeRestaurants}</p>
                  </div>
                  <FaStore className="text-4xl text-blue-500 opacity-20" />
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Customers</p>
                    <p className="text-3xl font-bold text-gray-900">{totalUsers}</p>
                  </div>
                  <FaUsers className="text-4xl text-purple-500 opacity-20" />
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Avg Order Value</p>
                    <p className="text-3xl font-bold text-gray-900">{formatRupees(avgOrderValue)}</p>
                  </div>
                  <FaChartBar className="text-4xl text-orange-500 opacity-20" />
                </div>
              </div>
            </div>

            {/* Top Performing Restaurants */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">🏆 Top Performing Restaurant</h2>
                {topRestaurant && (
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-700">Name:</span>
                      <span className="name-display font-semibold">{topRestaurant.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700">Revenue:</span>
                      <span className="font-semibold text-green-600">{formatRupees(topRestaurant.revenue)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700">Orders:</span>
                      <span className="font-semibold">{topRestaurant.orders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700">Rating:</span>
                      <span className="font-semibold text-yellow-600">⭐ {topRestaurant.rating}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">💰 Customer Spending Summary</h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-700">Total Customers Spend:</span>
                    <span className="font-semibold text-blue-600">{formatRupees(totalCustomersSpent)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Avg Spend per Customer:</span>
                    <span className="font-semibold">{formatRupees(totalCustomersSpent / totalUsers)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Total Orders Processed:</span>
                    <span className="font-semibold">{totalOrders}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Details Section */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">📊 Top Customers</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-2 text-left text-sm font-semibold">Customer Name</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Email</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Total Spent</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Join Date</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.filter(u => u.role === 'Customer').sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 5).map((user) => (
                      <tr key={user.id} className="border-t hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-semibold text-gray-900">{user.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{user.email}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-green-600">{formatRupees(user.totalSpent)}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{user.joinDate}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                            {user.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Restaurant Performance</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-2 text-left text-sm font-semibold">Restaurant</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Orders</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Revenue</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Rating</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {restaurants.map((restaurant) => (
                      <tr key={restaurant.id} className="border-t hover:bg-gray-50">
                        <td className="name-display px-4 py-3 text-sm font-semibold text-gray-900">{restaurant.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{restaurant.orders}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-green-600">{formatRupees(restaurant.revenue)}</td>
                        <td className="px-4 py-3 text-sm text-yellow-600">⭐ {restaurant.rating}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            restaurant.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {restaurant.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Orders</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-2 text-left text-sm font-semibold">Order ID</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Customer</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Restaurant</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Amount</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order.id} className="border-t hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-semibold">#{order.id}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{order.customer}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{order.restaurant}</td>
                        <td className="px-4 py-3 text-sm font-semibold">{formatRupees(order.total)}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                            order.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Restaurants Tab */}
        {activeTab === 'restaurants' && (
          <div className="space-y-6">
            {/* Add New Restaurant Form */}
            {showAddRestaurantForm && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Add New Restaurant</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Restaurant Name"
                    value={newRestaurant.name}
                    onChange={(e) => setNewRestaurant({ ...newRestaurant, name: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={newRestaurant.location}
                    onChange={(e) => setNewRestaurant({ ...newRestaurant, location: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Cuisine Type"
                    value={newRestaurant.cuisineType}
                    onChange={(e) => setNewRestaurant({ ...newRestaurant, cuisineType: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        addRestaurant();
                        setShowAddRestaurantForm(false);
                      }}
                      className="flex-1 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-semibold"
                    >
                      Add Restaurant
                    </button>
                    <button
                      onClick={() => setShowAddRestaurantForm(false)}
                      className="flex-1 bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!showAddRestaurantForm && (
              <button
                onClick={() => setShowAddRestaurantForm(true)}
                className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors font-semibold flex items-center gap-2"
              >
                <FaPlus /> Add New Restaurant
              </button>
            )}

            {/* Restaurants List */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Manage Restaurants</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-2 text-left text-sm font-semibold">Name</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Location</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Status</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Rating</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Revenue</th>
                      <th className="px-4 py-2 text-left text-sm font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {restaurants.map((restaurant) => (
                      <tr key={restaurant.id} className="border-t hover:bg-gray-50">
                        <td className="name-display px-4 py-3 text-sm font-semibold text-gray-900">{restaurant.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{restaurant.location}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            restaurant.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {restaurant.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-yellow-600">⭐ {restaurant.rating}</td>
                        <td className="px-4 py-3 text-sm font-semibold">{formatRupees(restaurant.revenue)}</td>
                        <td className="px-4 py-3 text-sm flex space-x-2">
                          <button className="text-blue-500 hover:text-blue-700"><FaEdit /></button>
                          <button onClick={() => handleDelete('restaurant', restaurant.id)} className="text-red-500 hover:text-red-700"><FaTrash /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Menu Items Tab */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            {/* Add New Menu Item Form */}
            {showAddMenuForm && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Add New Menu Item</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Item Name"
                    value={newMenuItem.name}
                    onChange={(e) => setNewMenuItem({ ...newMenuItem, name: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={newMenuItem.restaurant}
                    onChange={(e) => setNewMenuItem({ ...newMenuItem, restaurant: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Restaurant</option>
                    {restaurants.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                  </select>
                  <input
                    type="number"
                    placeholder="Price"
                    value={newMenuItem.price}
                    onChange={(e) => setNewMenuItem({ ...newMenuItem, price: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Category"
                    value={newMenuItem.category}
                    onChange={(e) => setNewMenuItem({ ...newMenuItem, category: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex gap-2 md:col-span-2">
                    <button
                      onClick={() => {
                        addMenuItem();
                        setShowAddMenuForm(false);
                      }}
                      className="flex-1 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-semibold"
                    >
                      Add Item
                    </button>
                    <button
                      onClick={() => setShowAddMenuForm(false)}
                      className="flex-1 bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!showAddMenuForm && (
              <button
                onClick={() => setShowAddMenuForm(true)}
                className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors font-semibold flex items-center gap-2"
              >
                <FaPlus /> Add New Menu Item
              </button>
            )}

            {/* Menu Items List */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full table-auto">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Item Name</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Restaurant</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Category</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Price</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Orders</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {menuItems.map((item) => (
                    <tr key={item.id} className="border-t hover:bg-gray-50">
                      <td className="name-display px-4 py-3 text-sm font-semibold text-gray-900">{item.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{item.restaurant}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{item.category}</td>
                      <td className="px-4 py-3 text-sm font-semibold">{formatRupees(item.price)}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{item.orders}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          item.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {item.available ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm flex space-x-2">
                        <button className="text-blue-500 hover:text-blue-700"><FaEdit /></button>
                        <button onClick={() => handleDelete('menu', item.id)} className="text-red-500 hover:text-red-700"><FaTrash /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full table-auto">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Order ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Customer</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Restaurant</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Items</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Total</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-semibold">#{order.id}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{order.customer}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{order.restaurant}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{order.items}</td>
                    <td className="px-4 py-3 text-sm font-semibold">{formatRupees(order.total)}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{order.date}</td>
                    <td className="px-4 py-3 text-sm flex space-x-2">
                      <button className="text-blue-500 hover:text-blue-700"><FaEdit /></button>
                      <button onClick={() => handleDelete('order', order.id)} className="text-red-500 hover:text-red-700"><FaTrash /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* User Filter */}
            <div className="bg-white rounded-lg shadow p-4 flex flex-wrap gap-2">
              {['all', 'customer', 'restaurant_owner', 'admin'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setUserFilter(filter)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    userFilter === filter
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {filter === 'all' && 'All Users'}
                  {filter === 'customer' && '👨‍💼 Customers'}
                  {filter === 'restaurant_owner' && '🏪 Owners'}
                  {filter === 'admin' && '⚙️ Admins'}
                </button>
              ))}
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-lg shadow overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Role</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Join Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Total Spent</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.filter(u => userFilter === 'all' || u.role.toLowerCase().replace(' ', '_') === userFilter).map((user) => (
                  <tr key={user.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      <div className="flex items-center space-x-2">
                        <span>
                          {user.role === 'Admin' && '⚙️'}
                          {user.role === 'Customer' && '👨‍💼'}
                          {user.role === 'Restaurant Owner' && '🏪'}
                        </span>
                        <span>{user.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{user.email}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        user.role === 'Admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{user.joinDate}</td>
                    <td className="px-4 py-3 text-sm font-semibold">{formatRupees(user.totalSpent)}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                        {user.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm flex space-x-2">
                      <button className="text-blue-500 hover:text-blue-700"><FaEdit /></button>
                      <button onClick={() => handleDelete('user', user.id)} className="text-red-500 hover:text-red-700"><FaTrash /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Growth Metrics</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Monthly Revenue Growth</span>
                  <span className="text-2xl font-bold text-green-600">+23%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">New Users This Month</span>
                  <span className="text-2xl font-bold text-blue-600">156</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Orders Completed</span>
                  <span className="text-2xl font-bold text-purple-600">1,250</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Avg Customer Rating</span>
                  <span className="text-2xl font-bold text-yellow-600">4.6 ⭐</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Customer Insights</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Total Customers</span>
                  <span className="text-2xl font-bold text-green-600">{totalUsers}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Active Users Today</span>
                  <span className="text-2xl font-bold text-blue-600">342</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Total Revenue from Users</span>
                  <span className="text-2xl font-bold text-purple-600">{formatRupees(orders.reduce((sum, o) => sum + o.total, 0))}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Customer Retention Rate</span>
                  <span className="text-2xl font-bold text-orange-600">78%</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanelEnhanced;
