import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { FaSignOutAlt, FaUser, FaStore, FaShieldAlt, FaArrowRight } from 'react-icons/fa';
import { useUser } from '../context/UserContext';
import CustomerPanel from './CustomerPanel';
import RestaurantOwnerPanel from './RestaurantOwnerPanel';
import AdminPanelEnhanced from './AdminPanelNew';

const UnifiedPanel = () => {
  const { user, isLoggedIn, login, logout, userRole } = useUser();
  const [showRoleSelection, setShowRoleSelection] = useState(!isLoggedIn);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState(null);

  if (!isLoggedIn) return <Navigate to="/login" replace />;

  // Mock restaurants for demo
  const mockRestaurants = [
    { id: 1, name: 'Pizza Palace', owner: 'Owner1' },
    { id: 2, name: 'Burger Joint', owner: 'Owner2' },
    { id: 3, name: 'Sushi Express', owner: 'Owner3' },
  ];

  const handleRoleSelection = (role) => {
    if (!userName.trim() || !userEmail.trim()) {
      alert('Please enter your name and email');
      return;
    }

    if (role === 'restaurant_owner' && !selectedRole) {
      alert('Please select a restaurant');
      return;
    }

    const userData = {
      id: Math.random(),
      name: userName,
      email: userEmail,
      role: role,
      restaurantId: role === 'restaurant_owner' ? selectedRole : null,
      restaurantName: role === 'restaurant_owner'
        ? mockRestaurants.find(r => r.id === parseInt(selectedRole))?.name
        : null,
    };

    login(userData);
    setShowRoleSelection(false);
  };

  const handleLogout = () => {
    logout();
    setShowRoleSelection(true);
    setUserName('');
    setUserEmail('');
    setSelectedRole(null);
  };

  // If not logged in, show login screen
  if (showRoleSelection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-900 p-4 sm:p-6 lg:p-8 flex items-center justify-center">
        <div className="w-full max-w-2xl">
          {/* Login Card */}
          <div className="bg-white rounded-lg shadow-2xl p-8 sm:p-12">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">🍽️ Foodiehub</h1>
              <p className="text-gray-600 text-lg">Choose your role to continue</p>
            </div>

            {/* User Info Form */}
            <div className="space-y-4 mb-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Name</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Role Selection Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {/* Customer Option */}
              <button
                onClick={() => {
                  setSelectedRole(null);
                  handleRoleSelection('customer');
                }}
                className="relative p-6 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:shadow-lg transition-all group"
              >
                <div className="text-4xl mb-3">👨‍💼</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Customer</h3>
                <p className="text-sm text-gray-600 mb-4">Order delicious food from restaurants</p>
                <div className="flex items-center justify-center text-green-500 group-hover:translate-x-1 transition-transform">
                  <FaArrowRight />
                </div>
              </button>

              {/* Restaurant Owner Option */}
              <button
                onClick={() => setSelectedRole('open-restaurant')}
                className="relative p-6 border-2 border-gray-200 rounded-lg hover:border-orange-500 hover:shadow-lg transition-all"
              >
                <div className="text-4xl mb-3">🏪</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Restaurant Owner</h3>
                <p className="text-sm text-gray-600 mb-4">Manage your restaurant & orders</p>
              </button>

              {/* Admin Option */}
              <button
                onClick={() => {
                  setSelectedRole(null);
                  handleRoleSelection('admin');
                }}
                className="relative p-6 border-2 border-gray-200 rounded-lg hover:border-purple-500 hover:shadow-lg transition-all group"
              >
                <div className="text-4xl mb-3">⚙️</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Admin</h3>
                <p className="text-sm text-gray-600 mb-4">Manage all platforms & analytics</p>
                <div className="flex items-center justify-center text-purple-500 group-hover:translate-x-1 transition-transform">
                  <FaArrowRight />
                </div>
              </button>
            </div>

            {/* Restaurant Selection for Owner */}
            {selectedRole === 'open-restaurant' && (
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-3">Select Your Restaurant</label>
                <div className="space-y-2">
                  {mockRestaurants.map((restaurant) => (
                    <button
                      key={restaurant.id}
                      onClick={() => setSelectedRole(restaurant.id)}
                      className={`w-full p-4 border-2 rounded-lg text-left transition-colors ${
                        selectedRole === restaurant.id
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-200 hover:border-orange-300'
                      }`}
                    >
                      <div className="name-display font-semibold text-gray-900">{restaurant.name}</div>
                      <div className="text-sm text-gray-600">Manager: {restaurant.owner}</div>
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => handleRoleSelection('restaurant_owner')}
                  className="w-full mt-4 bg-orange-500 text-white py-3 rounded-lg font-bold hover:bg-orange-600 transition-colors"
                >
                  Continue as Restaurant Owner
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // If logged in, show appropriate panel
  if (isLoggedIn) {
    return (
      <div>
        {/* Top Navigation Bar */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4 sm:p-6">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-3xl">🍽️</div>
              <div>
                <h1 className="text-2xl font-bold">Foodiehub</h1>
                <p className="text-blue-100 text-sm">
                  {userRole === 'customer' && '👨‍💼 Customer Portal'}
                  {userRole === 'restaurant_owner' && `🏪 ${user?.restaurantName || 'Restaurant Owner Portal'}`}
                  {userRole === 'admin' && '⚙️ Admin Dashboard'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <div className="text-right hidden sm:block">
                <p className="font-semibold">{user?.name}</p>
                <p className="text-blue-100 text-sm">{user?.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold flex items-center space-x-2 transition-colors"
              >
                <FaSignOutAlt />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Panel Content */}
        <div>
          {userRole === 'customer' && <CustomerPanel />}
          {userRole === 'restaurant_owner' && <RestaurantOwnerPanel />}
          {userRole === 'admin' && <AdminPanelEnhanced />}
        </div>
      </div>
    );
  }

  return null;
};

export default UnifiedPanel;
