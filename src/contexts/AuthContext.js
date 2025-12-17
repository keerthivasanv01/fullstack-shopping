import React, { createContext, useState, useEffect, useContext } from 'react';
import { authAPI, cartAPI } from '../api/apiClient.js';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);

  const fetchCartCount = async () => {
    try {
      if (currentUser) {
        const response = await cartAPI.getCart();
        const count = response.cart?.items?.reduce((total, item) => total + item.quantity, 0) || 0;
        setCartCount(count);
        return count;
      }
      return 0;
    } catch (error) {
      console.error('Error fetching cart count:', error);
      return 0;
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await authAPI.getCurrentUser();
        setCurrentUser(user);
        if (user) {
          await fetchCartCount();
        }
      } catch (error) {
        setCurrentUser(null);
        setCartCount(0);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const login = async (email, password) => {
    const user = await authAPI.login(email, password);
    setCurrentUser(user);
    if (user) {
      await fetchCartCount();
    }
    return user;
  };

  const register = async (name, email, password, confirmPassword) => {
    const user = await authAPI.signup(name, email, password, confirmPassword);
    return user;
  };

  const logout = async () => {
    await authAPI.logout();
    setCurrentUser(null);
    setCartCount(0);
  };

  const updateCartCount = (count) => {
    setCartCount(count);
  };

  const value = {
    currentUser: currentUser ? { ...currentUser, cartCount } : null,
    login,
    register,
    logout,
    isAuthenticated: !!currentUser,
    loading,
    updateCartCount,
    fetchCartCount
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};

export default AuthContext;
