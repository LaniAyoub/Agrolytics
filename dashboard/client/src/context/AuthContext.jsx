import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const API_URL = 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  console.log('🔐 AuthProvider State:', { user, token: token ? 'exists' : 'null', loading });

  // Define logout first so it can be used in fetchUserProfile
  const logout = () => {
    console.log('👋 Logging out...');
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const fetchUserProfile = async () => {
    console.log('🔍 Fetching user profile with token:', token ? 'exists' : 'null');
    try {
      const response = await axios.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ User profile fetched:', response.data.user);
      setUser(response.data.user);
    } catch (error) {
      console.error('❌ Failed to fetch user profile:', error.message);
      // Token is invalid, clear it
      logout();
    } finally {
      console.log('✅ Setting loading to false');
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('🚀 useEffect triggered - token:', token ? 'exists' : 'null');
    // Check if user is logged in on mount
    if (token) {
      fetchUserProfile();
    } else {
      console.log('⚠️ No token found, setting loading to false');
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password
      });

      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      setToken(token);
      setUser(user);

      return { success: true, user };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      return { success: false, error: message };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, userData);

      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      setToken(token);
      setUser(user);

      return { success: true, user };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      return { success: false, error: message };
    }
  };

  const updateProfile = async (updates) => {
    try {
      await axios.put(`${API_URL}/auth/profile`, updates, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh user profile
      await fetchUserProfile();
      
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      return { success: false, error: message };
    }
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
