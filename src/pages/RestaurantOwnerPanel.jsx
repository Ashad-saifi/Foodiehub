import React, { useState } from 'react';
import { FaCheckCircle, FaHourglassHalf, FaTruck, FaTimesCircle, FaUtensils, FaChartLine, FaBell, FaClock, FaUser, FaPhone, FaMapMarkerAlt, FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import { useUser } from '../context/UserContext';

const RestaurantOwnerPanel = () => {
  const { user, restaurantId } = useUser();
  const [activeTab, setActiveTab] = useState('orders');
  const [filterStatus, setFilterStatus] = useState('all');
  const [orders, setOrders] = useState([
    {
      id: 101,
      customerName: 'John Doe',
      customerPhone: '+1-234-567-8900',
      address: '123 Main St, Apt 4B',
      items: [
        { name: 'Margherita Pizza', quantity: 2, price: 12.99 },
        { name: 'Garlic Bread', quantity: 1, price: 4.99 }
      ],
      status: 'pending',
      total: 40.97,
      orderTime: '14:30',
      priority: 'normal'
    },
    {
      id: 102,
      customerName: 'Jane Smith',
      customerPhone: '+1-234-567-8901',
      address: '456 Oak Ave, Suite 100',
      items: [
        { name: 'Pepperoni Pizza', quantity: 1, price: 14.99 }
      ],
      status: 'preparing',
      total: 14.99,
      orderTime: '14:45',
      priority: 'high'
    },
  ]);

  const [menu, setMenu] = useState([
    { id: 1, name: 'Margherita Pizza', price: 12.99, category: 'Pizza', available: true, prepTime: 15 },
    { id: 2, name: 'Pepperoni Pizza', price: 14.99, category: 'Pizza', available: true, prepTime: 15 },
    { id: 3, name: 'Garlic Bread', price: 4.99, category: 'Appetizer', available: true, prepTime: 5 },
  ]);

  const [newMenuItem, setNewMenuItem] = useState({ name: '', price: '', category: '', prepTime: '' });
  const [stats] = useState({
    totalOrders: 156,
    completedToday: 24,
    revenue: 3456.78,
    avgRating: 4.6
  });

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(orders.map(order =>
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  const addMenuItem = () => {
    if (newMenuItem.name && newMenuItem.price && newMenuItem.category) {
      setMenu([...menu, {
        id: Date.now(),
        name: newMenuItem.name,
        price: parseFloat(newMenuItem.price),
        category: newMenuItem.category,
        available: true,
        prepTime: parseInt(newMenuItem.prepTime) || 15
      }]);
      setNewMenuItem({ name: '', price: '', category: '', prepTime: '' });
    }
  };

  const toggleMenuAvailability = (itemId) => {
    setMenu(menu.map(item =>
      item.id === itemId ? { ...item, available: !item.available } : item
    ));
  };

  const deleteMenuItem = (itemId) => {
    setMenu(menu.filter(item => item.id !== itemId));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'preparing': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'ready': return 'bg-green-100 text-green-800 border-green-300';
      case 'delivered': return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <FaBell className="text-yellow-600" />;
      case 'preparing': return <FaUtensils className="text-blue-600" />;
      case 'ready': return <FaCheckCircle className="text-green-600" />;
      case 'delivered': return <FaTruck className="text-gray-600" />;
      case 'cancelled': return <FaTimesCircle className="text-red-600" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header - Show only this restaurant's info */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">🏪 {user?.restaurantName || 'Restaurant'}</h1>
            <p className="text-gray-600">Manage orders and menu for your restaurant</p>
            <p className="text-sm text-blue-600 mt-2">Restaurant ID: {restaurantId}</p>
          </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Orders</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
              </div>
              <FaChartLine className="text-4xl text-blue-500 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Completed Today</p>
                <p className="text-3xl font-bold text-gray-900">{stats.completedToday}</p>
              </div>
              <FaCheckCircle className="text-4xl text-green-500 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Revenue Today</p>
                <p className="text-3xl font-bold text-gray-900">₹{stats.revenue}</p>
              </div>
              <FaChartLine className="text-4xl text-green-500 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Avg Rating</p>
                <p className="text-3xl font-bold text-gray-900">{stats.avgRating} ⭐</p>
              </div>
              <FaChartLine className="text-4xl text-yellow-500 opacity-20" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-6 overflow-x-auto">
              {['orders', 'menu', 'analytics'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-3 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === tab
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {/* Status Filter */}
            <div className="bg-white rounded-lg shadow p-4 flex flex-wrap gap-2">
              {['all', 'pending', 'preparing', 'ready', 'delivered', 'cancelled'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filterStatus === status
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>

            {/* Orders List */}
            {orders.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <p className="text-gray-500">No orders at the moment</p>
              </div>
            ) : (
              orders.filter(order => filterStatus === 'all' || order.status === filterStatus).map((order) => (
                <div key={order.id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Order Details */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold text-gray-900">Order #{order.id}</h3>
                        <span className={`flex items-center space-x-2 px-3 py-1 rounded-full border ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)}
                          <span className="font-semibold capitalize">{order.status}</span>
                        </span>
                      </div>

                      <div className="space-y-3 mb-4">
                        <div className="flex items-center space-x-2 text-gray-700">
                          <FaUser className="text-gray-400" />
                          <span>{order.customerName}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-gray-700">
                          <FaPhone className="text-gray-400" />
                          <span>{order.customerPhone}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-gray-700">
                          <FaMapMarkerAlt className="text-gray-400" />
                          <span>{order.address}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-gray-700">
                          <FaClock className="text-gray-400" />
                          <span>Ordered at {order.orderTime}</span>
                        </div>
                      </div>
                    </div>

                    {/* Items & Actions */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Items:</h4>
                      <div className="bg-gray-50 rounded p-3 mb-4">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm mb-2">
                            <span>{item.quantity}x {item.name}</span>
                            <span className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                        <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                          <span>Total:</span>
                          <span className="text-green-600">₹{order.total.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Status Update Buttons */}
                      <div className="flex flex-wrap gap-2">
                        {order.status === 'pending' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'preparing')}
                            className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm font-semibold"
                          >
                            Start Preparing
                          </button>
                        )}
                        {order.status === 'preparing' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'ready')}
                            className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition-colors text-sm font-semibold"
                          >
                            Mark Ready
                          </button>
                        )}
                        {order.status === 'ready' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'delivered')}
                            className="flex-1 bg-purple-500 text-white py-2 rounded-lg hover:bg-purple-600 transition-colors text-sm font-semibold"
                          >
                            Picked Up
                          </button>
                        )}
                        <button
                          onClick={() => updateOrderStatus(order.id, 'cancelled')}
                          className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition-colors text-sm font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Menu Tab */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            {/* Add New Item */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Menu Item</h3>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                <input
                  type="text"
                  placeholder="Item name"
                  value={newMenuItem.name}
                  onChange={(e) => setNewMenuItem({ ...newMenuItem, name: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={newMenuItem.price}
                  onChange={(e) => setNewMenuItem({ ...newMenuItem, price: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={newMenuItem.category}
                  onChange={(e) => setNewMenuItem({ ...newMenuItem, category: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="number"
                  placeholder="Prep time (mins)"
                  value={newMenuItem.prepTime}
                  onChange={(e) => setNewMenuItem({ ...newMenuItem, prepTime: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={addMenuItem}
                  className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors font-semibold"
                >
                  Add Item
                </button>
              </div>
            </div>

            {/* Menu Items */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Item Name</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Category</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Price</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Prep Time</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {menu.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900 font-medium">{item.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{item.category}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">₹{item.price}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{item.prepTime} mins</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          item.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {item.available ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm flex gap-2">
                        <button
                          onClick={() => toggleMenuAvailability(item.id)}
                          className={`px-3 py-1 rounded text-sm font-semibold text-white ${
                            item.available ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
                          }`}
                        >
                          {item.available ? 'Hide' : 'Show'}
                        </button>
                        <button
                          onClick={() => deleteMenuItem(item.id)}
                          className="px-3 py-1 rounded text-sm font-semibold bg-gray-500 text-white hover:bg-gray-600 flex items-center gap-1"
                        >
                          <FaTrash size={12} /> Delete
                        </button>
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
              <h3 className="text-xl font-bold text-gray-900 mb-4">Order Statistics</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Pending Orders</span>
                  <span className="text-2xl font-bold text-yellow-600">{orders.filter(o => o.status === 'pending').length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Preparing</span>
                  <span className="text-2xl font-bold text-blue-600">{orders.filter(o => o.status === 'preparing').length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Ready</span>
                  <span className="text-2xl font-bold text-green-600">{orders.filter(o => o.status === 'ready').length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Delivered Today</span>
                  <span className="text-2xl font-bold text-gray-600">{orders.filter(o => o.status === 'delivered').length}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Revenue Insights</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Today's Revenue</span>
                  <span className="text-2xl font-bold text-green-600">₹{orders.reduce((sum, o) => sum + o.total, 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Avg Order Value</span>
                  <span className="text-2xl font-bold text-blue-600">₹{(orders.reduce((sum, o) => sum + o.total, 0) / orders.length).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Total Orders</span>
                  <span className="text-2xl font-bold text-purple-600">{orders.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Monthly Target</span>
                  <span className="text-2xl font-bold text-orange-600">₹15,000</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantOwnerPanel;
