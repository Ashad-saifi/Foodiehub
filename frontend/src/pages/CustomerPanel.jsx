import React, { useState } from 'react';
import { FaShoppingCart, FaSearch, FaFilter, FaStar, FaPlus, FaMinus, FaHistory, FaHeart, FaTruck, FaClock } from 'react-icons/fa';
import { useUser } from '../context/UserContext';
import { formatRupees } from '../utils/money';

const CustomerPanel = () => {
  const { user } = useUser();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [cart, setCart] = useState([]);
  const [activeView, setActiveView] = useState('browse');
  const [favorites, setFavorites] = useState([]);

  const [orderHistory, setOrderHistory] = useState([
    {
      id: 1001,
      restaurantName: 'Pizza Palace',
      items: ['Margherita Pizza x2', 'Garlic Bread x1'],
      total: 40.97,
      status: 'Delivered',
      date: '2024-01-15',
      rating: 5,
      review: 'Great pizza!'
    },
    {
      id: 1002,
      restaurantName: 'Burger Joint',
      items: ['Classic Burger x1', 'French Fries x2'],
      total: 23.97,
      status: 'Delivered',
      date: '2024-01-14',
      rating: 4,
      review: 'Good burgers'
    },
  ]);

  // Mock restaurant data with menu items
  const [restaurants] = useState([
    {
      id: 1,
      name: 'Pizza Palace',
      rating: 4.5,
      delivery: '30 mins',
      items: [
        { id: 1, name: 'Margherita Pizza', price: 12.99, category: 'Pizza', image: '🍕' },
        { id: 2, name: 'Pepperoni Pizza', price: 14.99, category: 'Pizza', image: '🍕' },
        { id: 3, name: 'Garlic Bread', price: 4.99, category: 'Appetizer', image: '🍞' },
      ]
    },
    {
      id: 2,
      name: 'Burger Joint',
      rating: 4.2,
      delivery: '25 mins',
      items: [
        { id: 4, name: 'Classic Burger', price: 9.99, category: 'Burgers', image: '🍔' },
        { id: 5, name: 'Cheese Burger', price: 10.99, category: 'Burgers', image: '🍔' },
        { id: 6, name: 'French Fries', price: 3.99, category: 'Sides', image: '🍟' },
      ]
    },
    {
      id: 3,
      name: 'Sushi Express',
      rating: 4.7,
      delivery: '35 mins',
      items: [
        { id: 7, name: 'California Roll', price: 8.99, category: 'Sushi', image: '🍣' },
        { id: 8, name: 'Dragon Roll', price: 12.99, category: 'Sushi', image: '🍣' },
        { id: 9, name: 'Edamame', price: 5.99, category: 'Appetizer', image: '🫘' },
      ]
    },
  ]);

  // Flatten all items from restaurants
  const allItems = restaurants.flatMap(restaurant => 
    restaurant.items.map(item => ({ ...item, restaurantId: restaurant.id, restaurantName: restaurant.name }))
  );

  const categories = ['all', ...new Set(allItems.map(item => item.category))];

  const filteredItems = allItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (item) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      setCart(cart.map(cartItem =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const removeFromCart = (itemId) => {
    const existingItem = cart.find(cartItem => cartItem.id === itemId);
    if (existingItem.quantity === 1) {
      setCart(cart.filter(cartItem => cartItem.id !== itemId));
    } else {
      setCart(cart.map(cartItem =>
        cartItem.id === itemId
          ? { ...cartItem, quantity: cartItem.quantity - 1 }
          : cartItem
      ));
    }
  };

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  const toggleFavorite = (itemId) => {
    setFavorites(favorites.includes(itemId)
      ? favorites.filter(id => id !== itemId)
      : [...favorites, itemId]
    );
  };

  const handleCheckout = () => {
    if (cart.length > 0) {
      const newOrder = {
        id: 1000 + Math.floor(Math.random() * 1000),
        restaurantName: cart[0].restaurantName,
        items: cart.map(item => `${item.name} x${item.quantity}`),
        total: cartTotal + 40,
        status: 'Confirmed',
        date: new Date().toLocaleDateString(),
        rating: 0,
        review: ''
      };
      setOrderHistory([newOrder, ...orderHistory]);
      setCart([]);
      alert('Order placed successfully! Expected delivery in 30 minutes.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header with View Switcher */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-3xl">👨‍💼</span>
              <h1 className="text-4xl font-bold text-gray-900">Order Your Food</h1>
            </div>
            <p className="text-gray-600">Hi {user?.name}! Browse restaurants and order your favorite meals</p>
            <p className="text-sm text-blue-600 mt-2">📧 {user?.email}</p>
          </div>
          <div className="flex gap-2 mt-4 sm:mt-0">
            <button
              onClick={() => setActiveView('browse')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeView === 'browse'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 border border-gray-300'
              }`}
            >
              Browse
            </button>
            <button
              onClick={() => setActiveView('history')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                activeView === 'history'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 border border-gray-300'
              }`}
            >
              <FaHistory /> Orders
            </button>
            <button
              onClick={() => setActiveView('favorites')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                activeView === 'favorites'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 border border-gray-300'
              }`}
            >
              <FaHeart /> Favorites
            </button>
          </div>
        </div>

        {/* Browse View */}
        {activeView === 'browse' && (

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Search Bar */}
            <div className="mb-6">
              <div className="relative">
                <FaSearch className="absolute left-3 top-3 text-gray-400 text-lg" />
                <input
                  type="text"
                  placeholder="Search for food..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="mb-6 flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setFilterCategory(category)}
                  className={`px-4 py-2 rounded-full font-medium transition-colors ${
                    filterCategory === category
                      ? 'bg-blue-500 text-white'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              ))}
            </div>

            {/* Food Items Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredItems.map((item) => (
                <div key={item.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-4 relative">
                  <button
                    onClick={() => toggleFavorite(item.id)}
                    className="absolute top-4 right-4 text-2xl"
                  >
                    {favorites.includes(item.id) ? '❤️' : '🤍'}
                  </button>
                  <div className="text-5xl mb-3">{item.image}</div>
                  <h3 className="name-display text-lg font-bold text-gray-900 mb-1">{item.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{item.restaurantName}</p>
                  <p className="text-sm text-blue-600 font-semibold mb-4">{formatRupees(item.price)}</p>
                  <button
                    onClick={() => addToCart(item)}
                    className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center space-x-2"
                  >
                    <FaPlus />
                    <span>Add to Cart</span>
                  </button>
                </div>
              ))}
            </div>

            {filteredItems.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No items found. Try adjusting your filters.</p>
              </div>
            )}
          </div>

          {/* Cart Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg sticky top-20 p-6">
              <div className="flex items-center space-x-2 mb-6">
                <FaShoppingCart className="text-2xl text-blue-500" />
                <h2 className="text-2xl font-bold text-gray-900">Your Cart</h2>
              </div>

              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Your cart is empty</p>
              ) : (
                <>
                  <div className="mb-6 space-y-3 max-h-64 overflow-y-auto">
                    {cart.map((item) => (
                      <div key={item.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                        <div className="flex-1">
                          <p className="name-display font-semibold text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-600">{formatRupees(item.price)} x {item.quantity}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="bg-red-100 text-red-600 p-1 rounded hover:bg-red-200"
                          >
                            <FaMinus size={12} />
                          </button>
                          <span className="w-8 text-center font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => addToCart(item)}
                            className="bg-green-100 text-green-600 p-1 rounded hover:bg-green-200"
                          >
                            <FaPlus size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Subtotal:</span>
                      <span className="font-semibold">{formatRupees(cartTotal)}</span>
                    </div>
                    <div className="flex justify-between mb-4">
                      <span className="text-gray-600">Delivery:</span>
                      <span className="font-semibold">{formatRupees(40)}</span>
                    </div>
                    <div className="flex justify-between mb-4 text-lg font-bold">
                      <span>Total:</span>
                      <span className="text-blue-600">{formatRupees(cartTotal + 40)}</span>
                    </div>
                    <button onClick={handleCheckout} className="w-full bg-green-500 text-white py-3 rounded-lg font-bold hover:bg-green-600 transition-colors">
                      Checkout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        )}

        {/* Order History View */}
        {activeView === 'history' && (
          <div className="space-y-4">
            {orderHistory.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <FaHistory className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No orders yet. Start ordering!</p>
              </div>
            ) : (
              orderHistory.map((order) => (
                <div key={order.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Order #{order.id}</h3>
                      <p className="text-gray-600">{order.restaurantName}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                      order.status === 'Confirmed' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-2">Items:</p>
                      <div className="space-y-1">
                        {order.items.map((item, idx) => (
                          <p key={idx} className="text-sm text-gray-600">• {item}</p>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-2"><FaClock className="inline mr-2" />Order Date: {order.date}</p>
                      <p className="text-2xl font-bold text-blue-600 mb-4">{formatRupees(order.total)}</p>
                      {order.rating > 0 && (
                        <p className="text-yellow-500">⭐ {order.rating}/5 - {order.review}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Favorites View */}
        {activeView === 'favorites' && (
          <div className="space-y-4">
            {favorites.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <FaHeart className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No favorites yet. Add some items!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.filter(item => favorites.includes(item.id)).map((item) => (
                  <div key={item.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-4 relative">
                    <button
                      onClick={() => toggleFavorite(item.id)}
                      className="absolute top-4 right-4 text-2xl"
                    >
                      ❤️
                    </button>
                    <div className="text-5xl mb-3">{item.image}</div>
                    <h3 className="name-display text-lg font-bold text-gray-900 mb-1">{item.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{item.restaurantName}</p>
                    <p className="text-sm text-blue-600 font-semibold mb-4">{formatRupees(item.price)}</p>
                    <button
                      onClick={() => addToCart(item)}
                      className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center space-x-2"
                    >
                      <FaPlus />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerPanel;
