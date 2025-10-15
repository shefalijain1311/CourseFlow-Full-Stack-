import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Set up axios defaults
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
  axios.defaults.baseURL = API_BASE_URL;

  // Add token to requests if available
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Verify token and get user info
      verifyToken();
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async () => {
    try {
      const response = await axios.get('/auth/me');
      if (response.data && response.data.success) {
        setUser(response.data.user);
      } else {
        // Invalid token, clear it
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      
      // Clear invalid token
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      
      // Only show error if it's not a 401 (unauthorized) which is expected for invalid tokens
      if (error.response && error.response.status !== 401) {
        console.error('Unexpected error during token verification:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      // Validate inputs
      if (!email || !password) {
        return { 
          success: false, 
          message: 'Email and password are required' 
        };
      }

      const response = await axios.post('/auth/login', { 
        email: email.trim().toLowerCase(), 
        password 
      });
      
      if (response.data && response.data.success) {
        const { token, user } = response.data;
        
        if (!token || !user) {
          return { 
            success: false, 
            message: 'Invalid response from server' 
          };
        }
        
        localStorage.setItem('token', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(user);
        return { success: true };
      } else {
        return { 
          success: false, 
          message: response.data?.message || 'Login failed' 
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      
      if (error.response) {
        return { 
          success: false, 
          message: error.response.data?.message || 'Login failed' 
        };
      } else if (error.request) {
        return { 
          success: false, 
          message: 'Network error. Please check your connection.' 
        };
      } else {
        return { 
          success: false, 
          message: 'An unexpected error occurred' 
        };
      }
    }
  };

  const register = async (name, email, password) => {
    try {
      // Validate inputs
      if (!name || !email || !password) {
        return { 
          success: false, 
          message: 'Name, email, and password are required' 
        };
      }

      if (name.trim().length < 2) {
        return { 
          success: false, 
          message: 'Name must be at least 2 characters long' 
        };
      }

      if (password.length < 6) {
        return { 
          success: false, 
          message: 'Password must be at least 6 characters long' 
        };
      }

      const response = await axios.post('/auth/register', { 
        name: name.trim(), 
        email: email.trim().toLowerCase(), 
        password 
      });
      
      if (response.data && response.data.success) {
        // Do NOT auto-login after registration. Require explicit login.
        return { success: true };
      } else {
        return { 
          success: false, 
          message: response.data?.message || 'Registration failed' 
        };
      }
    } catch (error) {
      console.error('Registration error:', error);
      
      if (error.response) {
        return { 
          success: false, 
          message: error.response.data?.message || 'Registration failed' 
        };
      } else if (error.request) {
        return { 
          success: false, 
          message: 'Network error. Please check your connection.' 
        };
      } else {
        return { 
          success: false, 
          message: 'An unexpected error occurred' 
        };
      }
    }
  };

  const logout = () => {
    try {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      setUser(null);
    } catch (error) {
      console.error('Error during logout:', error);
      // Force clear everything even if there's an error
      localStorage.clear();
      delete axios.defaults.headers.common['Authorization'];
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};