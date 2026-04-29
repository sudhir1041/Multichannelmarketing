import React, { createContext, useState, useContext, useEffect } from 'react';
import { API_BASE_URL } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      const savedUser = localStorage.getItem('user_data');
      
      if (token && savedUser) {
        setUser(JSON.parse(savedUser));
        
        // Fetch fresh user data in background to sync permissions and status
        try {
          const response = await fetch(`${API_BASE_URL}/accounts/me/`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (response.ok) {
            const freshUser = await response.json();
            setUser(freshUser);
            localStorage.setItem('user_data', JSON.stringify(freshUser));
          }
        } catch(e) {
          console.error('Background user sync failed', e);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const refreshToken = async () => {
    const refresh = localStorage.getItem('refresh_token');
    if (!refresh) return false;

    try {
      const response = await fetch(`${API_BASE_URL}/accounts/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('access_token', data.access);
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/accounts/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          message: errorData.detail || 'Invalid credentials'
        };
      }
      
      const data = await response.json();
      
      // Store tokens and user data
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      localStorage.setItem('user_data', JSON.stringify(data.user));
      
      // Check if admin needs subscription
      if (data.user.role === 'admin' && data.user.admin_profile) {
        const profile = data.user.admin_profile;
        if (profile.status === 'pending' || !profile.subscription_plan) {
          setUser(data.user);
          return {
            success: true,
            needsSubscription: true,
            message: 'Please purchase a subscription to activate your account.'
          };
        }
      }
      
      setUser(data.user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: 'Connection error. Please check if backend is running.'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_data');
    setUser(null);
  };

  const value = {
    user,
    login,
    logout,
    refreshToken,
    isAuthenticated: !!user,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
