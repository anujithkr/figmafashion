import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user has token and fetch details
    const verifyUserSession = async () => {
      const token = localStorage.getItem('boutique_admin_token');
      if (token) {
        try {
          const { data } = await api.get('/auth/me');
          if (data.success && data.user.role === 'admin') {
            setUser(data.user);
          } else {
            // Only admins should log in to this workspace dashboard
            logout();
          }
        } catch (err) {
          console.error('[AuthSession] Session verification failed', err);
          logout();
        }
      }
      setLoading(false);
    };

    verifyUserSession();
  }, []);

  // Admin login function
  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      
      if (data.success) {
        if (data.user.role === 'admin') {
          localStorage.setItem('boutique_admin_token', data.token);
          setUser(data.user);
          return { success: true };
        } else {
          return { success: false, error: 'Access denied: Admin role required.' };
        }
      }
      return { success: false, error: 'Invalid response from server' };
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Login failed. Please check credentials.';
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Sign out function
  const logout = () => {
    localStorage.removeItem('boutique_admin_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
