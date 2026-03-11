import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Проверяем, есть ли сохраненная сессия
    const savedAuth = localStorage.getItem('mercury_auth');
    if (savedAuth) {
      try {
        const authData = JSON.parse(savedAuth);
        // Проверяем, не истекла ли сессия (например, через 8 часов)
        const now = new Date().getTime();
        if (now - authData.timestamp < 8 * 60 * 60 * 1000) {
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('mercury_auth');
        }
      } catch (error) {
        localStorage.removeItem('mercury_auth');
      }
    }
    setIsLoading(false);
  }, []);

  const login = (success) => {
    if (success) {
      setIsAuthenticated(true);
      // Сохраняем сессию
      localStorage.setItem('mercury_auth', JSON.stringify({
        timestamp: new Date().getTime()
      }));
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('mercury_auth');
  };

  const value = {
    isAuthenticated,
    isLoading,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};


