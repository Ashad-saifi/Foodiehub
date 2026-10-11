import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import CustomerPanel from './CustomerPanel';
import RestaurantOwnerPanel from './RestaurantOwnerPanel';
import AdminPanelEnhanced from './AdminPanelNew';

const RoleBasedDashboard = () => {
  const { user, userRole, switchRole, isLoggedIn, login } = useUser();
  const [displayRole, setDisplayRole] = useState(userRole || null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [showLoginOptions, setShowLoginOptions] = useState(!userRole);

  useEffect(() => {
    if (userRole) {
      setDisplayRole(userRole);
      setShowLoginOptions(false);
    }
  }, [userRole]);

  // Check if current user can access a specific panel
  const canAccessPanel = (panelRole) => {
    if (!displayRole) return false;
    if (displayRole === 'admin') return true; // Admin can access all
    return displayRole === panelRole;
  };

  // Handle role login/selection
  const handleRoleLogin = (role) => {
    const userData = {
      id: Math.random(),
      name: role === 'customer' ? 'John Doe' : 
            role === 'restaurant_owner' ? 'Restaurant Owner' : 'Admin User',
      email: `${role}@example.com`,
      role: role
    };
    login(userData);
    setDisplayRole(role);
    setShowLoginOptions(false);
  };

  const renderPanel = () => {
    if (!displayRole) {
      return null; // Show login options instead
    }

    switch (displayRole) {
      case 'customer':
        if (canAccessPanel('customer')) {
          return <CustomerPanel />;
        }
        break;
      case 'restaurant_owner':
        if (canAccessPanel('restaurant_owner')) {
          return <RestaurantOwnerPanel />;
        }
        break;
      case 'admin':
        if (canAccessPanel('admin')) {
          return <AdminPanelEnhanced />;
        }
        break;
      default:
        return null;
    }

    // Access Denied
    return (
      <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
        <div className="max-w-md mx-auto mt-20 bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="text-5xl mb-4">🚫</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-6">You don't have permission to access this panel.</p>
          <button
            onClick={() => {
              setDisplayRole(null);
              setShowLoginOptions(true);
            }}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
          >
            Switch Role
          </button>
        </div>
      </div>
    );
  };

  const handleRoleSwitch = (role) => {
    setDisplayRole(role);
    switchRole(role);
  };

  return (
    <div>
      {/* Demo Mode Role Switcher */}
      {isDemoMode && (
        <div className="bg-blue-600 text-white px-4 py-3 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-semibold">Demo Mode - Switch Role:</span>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleRoleSwitch('customer')}
                  className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${
                    displayRole === 'customer'
                      ? 'bg-white text-blue-600'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  👨 Customer
                </button>
                <button
                  onClick={() => handleRoleSwitch('restaurant_owner')}
                  className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${
                    displayRole === 'restaurant_owner'
                      ? 'bg-white text-blue-600'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  🏪 Restaurant Owner
                </button>
                <button
                  onClick={() => handleRoleSwitch('admin')}
                  className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${
                    displayRole === 'admin'
                      ? 'bg-white text-blue-600'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  ⚙️ Admin
                </button>
              </div>
            </div>
            <button
              onClick={() => setIsDemoMode(false)}
              className="text-xs px-2 py-1 bg-red-500 hover:bg-red-600 rounded"
            >
              Hide Demo
            </button>
          </div>
        </div>
      )}

      {/* Main Panel */}
      {renderPanel()}

      {/* Show Demo Mode Toggle */}
      {!isDemoMode && (
        <button
          onClick={() => setIsDemoMode(true)}
          className="fixed bottom-8 right-8 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700 transition-colors text-sm font-semibold z-40"
        >
          Show Demo Controls
        </button>
      )}
    </div>
  );
};

export default RoleBasedDashboard;
