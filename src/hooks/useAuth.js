import { useState } from 'react';
import { authAPI } from '../services/api';
import { setAuthCookie, removeAuthCookie, isAuthenticated } from '../utils/cookies';

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const register = async (userData) => {
    setLoading(true);
    setError('');
    
    try {
      await authAPI.register(userData);
      return true;
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await authAPI.login(credentials);
      const { accessToken, tokenType } = response.data;
      
      setAuthCookie(accessToken, tokenType);
      return true;
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    removeAuthCookie();
    window.location.href = '/login';
  };

  return {
    register,
    login,
    logout,
    loading,
    error,
    setError,
    isAuthenticated: isAuthenticated()
  };
};