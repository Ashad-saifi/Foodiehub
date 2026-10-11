import React, { useState } from 'react';
import { FaStore, FaUtensils, FaShoppingCart, FaUsers, FaChartBar, FaCog } from 'react-icons/fa';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('restaurants');

  const tabs = [
    { id: 'restaurants', label: 'Restaurants', icon: FaStore },
    { id: 'menu', label: 'Menu Items', icon: FaUtensils },
    { id: 'orders', label: 'Orders', icon: FaShoppingCart },
    { id: 'users', label: 'Users', icon: FaUsers },
    { id: 'analytics', label: 'Analytics', icon: FaChartBar },
    { id: 'settings', label: 'Settings', icon: FaCog },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Panel</h1>

      {/* Tabs */}
      <div className="mb-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 overflow-x-auto">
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

      {/* Restaurants Tab */}
      {activeTab === 'restaurants' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Manage Restaurants</h2>
          <p className="text-gray-600 mb-4">Add, edit, or remove restaurants from the platform.</p>
          <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
            Add New Restaurant
          </button>
          {/* Placeholder for restaurant list */}
          <div className="mt-6">
            <p className="text-gray-500">Restaurant management interface will be implemented here.</p>
          </div>
        </div>
      )}

      {/* Menu Items Tab */}
      {activeTab === 'menu' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Manage Menu Items</h2>
          <p className="text-gray-600 mb-4">Update menus, prices, and availability.</p>
          <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
            Add New Menu Item
          </button>
          {/* Placeholder for menu management */}
          <div className="mt-6">
            <p className="text-gray-500">Menu item management interface will be implemented here.</p>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">View Orders</h2>
          <p className="text-gray-600 mb-4">Monitor and manage customer orders.</p>
          {/* Placeholder for orders list */}
          <div className="mt-6">
            <p className="text-gray-500">Order management interface will be implemented here.</p>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">User Management</h2>
          <p className="text-gray-600 mb-4">Manage user accounts and permissions.</p>
          {/* Placeholder for user management */}
          <div className="mt-6">
            <p className="text-gray-500">User management interface will be implemented here.</p>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Analytics</h2>
          <p className="text-gray-600 mb-4">View sales reports and platform statistics.</p>
          {/* Placeholder for analytics */}
          <div className="mt-6">
            <p className="text-gray-500">Analytics dashboard will be implemented here.</p>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Settings</h2>
          <p className="text-gray-600 mb-4">Configure platform settings and preferences.</p>
          {/* Placeholder for settings */}
          <div className="mt-6">
            <p className="text-gray-500">Settings interface will be implemented here.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;