import React, { useEffect, useState } from 'react';
import { FaCheckCircle, FaHourglassHalf, FaTruck, FaTimesCircle, FaUtensils, FaChartLine, FaBell, FaClock, FaUser, FaPhone, FaMapMarkerAlt, FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import { useUser } from '../context/UserContext';
import { addMenuItemAPI, deleteMenuItemAPI, fetchRestaurantDetails, getMenuByRestaurant, getRestaurantOrdersAPI, updateMenuItemAPI, updateOrderStatusAPI, updateRestaurantAPI } from '../services/api';
import { io } from 'socket.io-client';
import { formatRupees } from '../utils/money';

const RestaurantOwnerPanel = () => {
  const { user, restaurantId } = useUser();
  const [activeTab, setActiveTab] = useState('orders');
  const [filterStatus, setFilterStatus] = useState('all');
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [profile, setProfile] = useState({});
  const [error, setError] = useState('');
  const [newMenuItem, setNewMenuItem] = useState({ name: '', price: '', category: '' });

  const refreshDashboard = async () => {
    if (!restaurantId) return;
    const [orderData, menuData, restaurantData] = await Promise.all([
      getRestaurantOrdersAPI(restaurantId),
      getMenuByRestaurant(restaurantId),
      fetchRestaurantDetails(restaurantId),
    ]);
    setOrders(orderData.map(order => ({
      ...order,
      id: order._id,
      address: order.customerAddress,
      total: order.totalAmount,
      orderTime: new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    })));
    setMenu(menuData.map(item => ({ ...item, id: item._id || item.id, available: item.isAvailable ?? item.available })));
    setRestaurant(restaurantData);
    if (restaurantData) {
      setProfile({
        name: restaurantData.name || '',
        phone: restaurantData.phone || '',
        address: restaurantData.address || '',
        city: restaurantData.city || '',
        pincode: restaurantData.pincode || '',
        cuisine: restaurantData.cuisine || '',
        description: restaurantData.description || '',
        servingArea: restaurantData.servingArea || '',
        speciality: restaurantData.speciality || '',
        openingTime: restaurantData.openingTime || '',
        closingTime: restaurantData.closingTime || '',
        priceRange: restaurantData.priceRange || '',
        deliveryTime: restaurantData.deliveryTime || '',
        distance: restaurantData.distance || '',
        capacity: restaurantData.capacity ?? 20,
        image: restaurantData.image || '',
        isOpen: restaurantData.isOpen !== false,
      });
    }
  };

  useEffect(() => {
    refreshDashboard();
    const socket = io('http://localhost:5000', {
      auth: { token: localStorage.getItem('foodiehub_token') },
    });
    socket.emit('join_restaurant', restaurantId);
    socket.on('new_order', refreshDashboard);
    socket.on('order_status_changed', refreshDashboard);
    socket.on('menu_updated', refreshDashboard);
    socket.on('restaurant_updated', refreshDashboard);
    const interval = setInterval(refreshDashboard, 15000);
    return () => {
      clearInterval(interval);
      socket.disconnect();
    };
  }, [restaurantId]);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateOrderStatusAPI(orderId, newStatus);
      await refreshDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const addMenuItem = async () => {
    if (!newMenuItem.name.trim() || !newMenuItem.price || !newMenuItem.category.trim()) return;
    try {
      await addMenuItemAPI({
        ...newMenuItem,
        price: Number(newMenuItem.price),
        restaurantId,
        restaurantName: restaurant?.name || user?.restaurantName,
      });
      setNewMenuItem({ name: '', price: '', category: '' });
      await refreshDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleMenuAvailability = async (item) => {
    try {
      await updateMenuItemAPI(item.id, { isAvailable: !item.available });
      await refreshDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteMenuItem = async (itemId) => {
    try {
      await deleteMenuItemAPI(itemId);
      await refreshDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const saveRestaurantProfile = async (event) => {
    event.preventDefault();
    try {
      const updated = await updateRestaurantAPI(restaurantId, profile);
      setRestaurant(updated);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRestaurantImageChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Choose an image smaller than 10 MB.');
      return;
    }

    try {
      const image = await createImageBitmap(file);
      const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      image.close();

      const compressedImage = await new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image could not be processed.')), 'image/jpeg', 0.82);
      });
      if (compressedImage.size > 1_400_000) {
        throw new Error('This image is too large after compression. Choose another image.');
      }

      const imageData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Image could not be read.'));
        reader.readAsDataURL(compressedImage);
      });
      setProfile(previous => ({ ...previous, image: imageData }));
      setError('');
    } catch (uploadError) {
      setError(uploadError.message || 'Image upload failed.');
    }
  };

  const stats = {
    totalOrders: orders.length,
    completedToday: orders.filter(order => order.status === 'delivered').length,
    revenue: orders.filter(order => order.status !== 'cancelled').reduce((sum, order) => sum + Number(order.total || 0), 0),
    avgRating: restaurant?.rating || 0,
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'placed': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'confirmed': return 'bg-cyan-100 text-cyan-800 border-cyan-300';
      case 'preparing': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'out_for_delivery': return 'bg-green-100 text-green-800 border-green-300';
      case 'delivered': return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'placed': return <FaBell className="text-yellow-600" />;
      case 'confirmed': return <FaCheckCircle className="text-cyan-600" />;
      case 'preparing': return <FaUtensils className="text-blue-600" />;
      case 'out_for_delivery': return <FaTruck className="text-green-600" />;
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
            <h1 className="text-4xl font-bold text-gray-900 mb-2">🏪 {restaurant?.name || user?.restaurantName || 'Restaurant'}</h1>
            <p className="text-gray-600">{restaurant?.cuisine || 'Restaurant orders and menu'}</p>
            <p className="text-sm text-blue-600 mt-2">Restaurant ID: {restaurantId}</p>
            {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
          </div>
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
                <p className="text-3xl font-bold text-gray-900">{formatRupees(stats.revenue)}</p>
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
              {['orders', 'menu', 'restaurant', 'analytics'].map((tab) => (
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
              {['all', 'placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'].map((status) => (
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
                            <span className="name-display">{item.quantity}x {item.name}</span>
                            <span className="font-semibold">{formatRupees(item.price * item.quantity)}</span>
                          </div>
                        ))}
                        <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                          <span>Total:</span>
                          <span className="text-green-600">{formatRupees(order.total)}</span>
                        </div>
                      </div>

                      {/* Status Update Buttons */}
                      <div className="flex flex-wrap gap-2">
                        {order.status === 'placed' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'confirmed')}
                            className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm font-semibold"
                          >
                            Confirm Order
                          </button>
                        )}
                        {order.status === 'confirmed' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'preparing')}
                            className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm font-semibold"
                          >
                            Start Preparing
                          </button>
                        )}
                        {order.status === 'preparing' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'out_for_delivery')}
                            className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition-colors text-sm font-semibold"
                          >
                            Send for Delivery
                          </button>
                        )}
                        {order.status === 'out_for_delivery' && (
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
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">{formatRupees(item.price)}</td>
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
                          onClick={() => toggleMenuAvailability(item)}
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

        {activeTab === 'restaurant' && (
          <form onSubmit={saveRestaurantProfile} className="bg-white rounded-lg shadow p-6 space-y-4">
            <h3 className="text-xl font-bold text-gray-900">Restaurant Profile</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                ['name', 'Restaurant name'], ['phone', 'Phone'], ['address', 'Full address'],
                ['city', 'City'], ['pincode', 'PIN code'], ['cuisine', 'Cuisine'],
                ['servingArea', 'Delivery area'], ['speciality', 'Speciality dishes'],
                ['openingTime', 'Opening time'], ['closingTime', 'Closing time'],
                ['deliveryTime', 'Delivery time'], ['distance', 'Distance'],
              ].map(([field, label]) => (
                <label key={field} className="block text-sm font-medium text-gray-700">
                  {label}
                  <input
                    value={profile[field] || ''}
                    onChange={event => setProfile(previous => ({ ...previous, [field]: event.target.value }))}
                    className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                    required={['name', 'address', 'city', 'cuisine'].includes(field)}
                  />
                </label>
              ))}
              <label className="block text-sm font-medium text-gray-700">
                Price range
                <select
                  value={profile.priceRange || '₹₹'}
                  onChange={event => setProfile(previous => ({ ...previous, priceRange: event.target.value }))}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                >
                  <option value="₹">Budget</option>
                  <option value="₹₹">Mid-range</option>
                  <option value="₹₹₹">Premium</option>
                </select>
              </label>
              <div className="md:col-span-2 grid grid-cols-[96px_1fr] items-center gap-4">
                {profile.image ? (
                  <img src={profile.image} alt="Restaurant preview" className="h-24 w-24 rounded-lg object-cover" />
                ) : (
                  <div className="h-24 w-24 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-500">No photo</div>
                )}
                <label className="block text-sm font-medium text-gray-700">
                  Restaurant photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleRestaurantImageChange}
                    className="mt-1 block w-full text-sm text-gray-600 file:mr-3 file:rounded file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:font-semibold file:text-gray-700 hover:file:bg-gray-200"
                  />
                  <span className="mt-1 block text-xs text-gray-500">JPEG, PNG, or WebP; max 10 MB before resizing.</span>
                </label>
              </div>
              <label className="block text-sm font-medium text-gray-700">
                Seating capacity (guests)
                <input
                  type="number"
                  min="1"
                  value={profile.capacity ?? 20}
                  onChange={event => setProfile(previous => ({ ...previous, capacity: Number(event.target.value) || 1 }))}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Description
                <textarea
                  rows="3"
                  value={profile.description || ''}
                  onChange={event => setProfile(previous => ({ ...previous, description: event.target.value }))}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                />
              </label>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={Boolean(profile.isOpen)}
                  onChange={event => setProfile(previous => ({ ...previous, isOpen: event.target.checked }))}
                />
                Accepting orders
              </label>
            </div>
            <button type="submit" className="rounded bg-orange-600 px-5 py-2 font-semibold text-white hover:bg-orange-700">
              Save restaurant details
            </button>
          </form>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Order Statistics</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">New Orders</span>
                  <span className="text-2xl font-bold text-yellow-600">{orders.filter(o => o.status === 'placed').length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Confirmed</span>
                  <span className="text-2xl font-bold text-cyan-600">{orders.filter(o => o.status === 'confirmed').length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Preparing</span>
                  <span className="text-2xl font-bold text-blue-600">{orders.filter(o => o.status === 'preparing').length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Out for delivery</span>
                  <span className="text-2xl font-bold text-green-600">{orders.filter(o => o.status === 'out_for_delivery').length}</span>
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
                  <span className="text-2xl font-bold text-green-600">{formatRupees(orders.reduce((sum, o) => sum + o.total, 0))}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Avg Order Value</span>
                  <span className="text-2xl font-bold text-blue-600">{formatRupees(orders.length ? orders.reduce((sum, o) => sum + o.total, 0) / orders.length : 0)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Total Orders</span>
                  <span className="text-2xl font-bold text-purple-600">{orders.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-gray-700">Monthly Target</span>
                  <span className="text-2xl font-bold text-orange-600">{formatRupees(15000)}</span>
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
