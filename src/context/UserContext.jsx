<<<<<<< HEAD
import React, { createContext, useContext, useState } from 'react';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null); // 'customer', 'restaurant_owner', 'admin'
  const [restaurantId, setRestaurantId] = useState(null); // For restaurant owners to track their restaurant

  const login = (userData) => {
    setUser(userData);
    setUserRole(userData?.role || 'customer');
    setRestaurantId(userData?.restaurantId || null);
    setIsLoggedIn(true);
  };

  const logout = () => {
    setUser(null);
    setUserRole(null);
    setRestaurantId(null);
    setIsLoggedIn(false);
  };

  const switchRole = (role) => {
    setUserRole(role);
  };

  const updateRestaurantId = (id) => {
    setRestaurantId(id);
  };

  return (
    <UserContext.Provider value={{
      user,
      isLoggedIn,
      login,
      logout,
      userRole,
      switchRole,
      restaurantId,
      updateRestaurantId
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
=======
import React, { createContext, useContext, useState } from 'react';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const login = (userData) => {
    setUser(userData);
    setIsLoggedIn(true);
  };

  const logout = () => {
    setUser(null);
    setIsLoggedIn(false);
  };

  return (
    <UserContext.Provider value={{ user, isLoggedIn, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
>>>>>>> origin/db-day1-design
};