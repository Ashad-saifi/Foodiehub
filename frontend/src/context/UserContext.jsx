import React, { createContext, useContext, useState } from 'react';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('foodiehub_session'));
    } catch {
      return null;
    }
  });
  const isLoggedIn = Boolean(user?.token);
  const userRole = user?.role || null;
  const restaurantId = user?.restaurantId || null;

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('foodiehub_session', JSON.stringify(userData));
    localStorage.setItem('foodiehub_token', userData.token || '');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('foodiehub_session');
    localStorage.removeItem('foodiehub_token');
  };

  return (
    <UserContext.Provider value={{
      user,
      isLoggedIn,
      login,
      logout,
      userRole,
      restaurantId,
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    return {
      user: null,
      isLoggedIn: false,
      login: () => {},
      logout: () => {},
      userRole: null,
      restaurantId: null,
    };
  }
  return context;
};