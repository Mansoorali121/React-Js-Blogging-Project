import React, { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const AuthContext = createContext();

// Helper function to check if token is expired
const isTokenExpired = (token) => {
  if (!token) return true;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp < currentTime;
  } catch (error) {
    return true;
  }
};

// Helper function to get valid token from localStorage
const getValidToken = () => {
  const token = localStorage.getItem('token');
  if (token && !isTokenExpired(token)) {
    return token;
  }
  // Remove expired token
  localStorage.removeItem('token');
  return null;
};

const initialState = {
  user: null,
  token: getValidToken(),
  isAuthenticated: false,
  loading: true,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'USER_LOADED':
      return {
        ...state,
        isAuthenticated: true,
        loading: false,
        user: action.payload,
      };
    case 'REGISTER_SUCCESS':
    case 'LOGIN_SUCCESS':
      localStorage.setItem('token', action.payload.token);
      return {
        ...state,
        ...action.payload,
        isAuthenticated: true,
        loading: false,
      };
    case 'REGISTER_FAIL':
    case 'AUTH_ERROR':
    case 'LOGIN_FAIL':
    case 'LOGOUT':
      localStorage.removeItem('token');
      return {
        ...state,
        token: null,
        isAuthenticated: false,
        loading: false,
        user: null,
      };
    case 'CLEAR_ERRORS':
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Set default axios authorization header
  useEffect(() => {
    if (state.token && !isTokenExpired(state.token)) {
      loadUser();
    } else {
      dispatch({ type: 'AUTH_ERROR' });
    }
  }, [state.token]);

  // Auto logout when token expires
  useEffect(() => {
    if (state.token) {
      const payload = JSON.parse(atob(state.token.split('.')[1]));
      const timeUntilExpiry = (payload.exp * 1000) - Date.now();
      
      if (timeUntilExpiry > 0) {
        const timeoutId = setTimeout(() => {
          logout();
          toast.info('Session expired. Please login again.');
        }, timeUntilExpiry);
        
        return () => clearTimeout(timeoutId);
      }
    }
  }, [state.token]);

  // Load user
  const loadUser = async () => {
    try {
      const res = await api.get('/api/auth/me');
      dispatch({
        type: 'USER_LOADED',
        payload: res.data.user,
      });
    } catch (err) {
      dispatch({ type: 'AUTH_ERROR' });
    }
  };

  // Register user
  const register = async (formData) => {
    try {
      const res = await api.post('/api/auth/register', formData);
      dispatch({
        type: 'REGISTER_SUCCESS',
        payload: res.data,
      });
      toast.success('Registration successful!');
      return { success: true };
    } catch (err) {
      dispatch({ type: 'REGISTER_FAIL' });
      
      // Handle validation errors
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        // Show each validation error
        err.response.data.errors.forEach(error => {
          toast.error(`${error.path}: ${error.msg}`);
        });
        return { success: false, errors: err.response.data.errors };
      } else {
        // Handle general errors
        const error = err.response?.data?.message || 'Registration failed';
        toast.error(error);
        return { success: false, error };
      }
    }
  };

  // Login user
  const login = async (formData) => {
    try {
      const res = await api.post('/api/auth/login', formData);
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: res.data,
      });
      toast.success('Login successful!');
      return { success: true };
    } catch (err) {
      dispatch({ type: 'LOGIN_FAIL' });
      
      // Handle validation errors
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        // Show each validation error
        err.response.data.errors.forEach(error => {
          toast.error(`${error.path}: ${error.msg}`);
        });
        return { success: false, errors: err.response.data.errors };
      } else {
        // Handle general errors
        const error = err.response?.data?.message || 'Login failed';
        toast.error(error);
        return { success: false, error };
      }
    }
  };

  // Logout
  const logout = () => {
    dispatch({ type: 'LOGOUT' });
    toast.success('Logged out successfully');
  };

  // Update user profile
  const updateProfile = async (formData) => {
    try {
      const res = await api.put('/api/users/profile', formData);
      dispatch({
        type: 'USER_LOADED',
        payload: res.data.user,
      });
      toast.success('Profile updated successfully!');
      return { success: true };
    } catch (err) {
      // Handle validation errors
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        // Show each validation error
        err.response.data.errors.forEach(error => {
          toast.error(`${error.path}: ${error.msg}`);
        });
        return { success: false, errors: err.response.data.errors };
      } else {
        // Handle general errors
        const error = err.response?.data?.message || 'Profile update failed';
        toast.error(error);
        return { success: false, error };
      }
    }
  };

  // Change password
  const changePassword = async (formData) => {
    try {
      await api.put('/api/auth/change-password', formData);
      toast.success('Password changed successfully!');
      return { success: true };
    } catch (err) {
      // Handle validation errors
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        // Show each validation error
        err.response.data.errors.forEach(error => {
          toast.error(`${error.path}: ${error.msg}`);
        });
        return { success: false, errors: err.response.data.errors };
      } else {
        // Handle general errors
        const error = err.response?.data?.message || 'Password change failed';
        toast.error(error);
        return { success: false, error };
      }
    }
  };

  // Forgot password
  const forgotPassword = async (email) => {
    try {
      const res = await api.post('/api/auth/forgot-password', { email });
      toast.success('If that email exists, a password reset link has been sent.');
      return { success: true, data: res.data };
    } catch (err) {
      // Handle validation errors
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        // Show each validation error
        err.response.data.errors.forEach(error => {
          toast.error(`${error.path}: ${error.msg}`);
        });
        return { success: false, errors: err.response.data.errors };
      } else {
        // Handle general errors
        const error = err.response?.data?.message || 'Password reset request failed';
        toast.error(error);
        return { success: false, error };
      }
    }
  };

  // Reset password
  const resetPassword = async (token, password) => {
    try {
      const res = await api.post(`/api/auth/reset-password/${token}`, { password });
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: res.data,
      });
      toast.success('Password reset successful! You are now logged in.');
      return { success: true };
    } catch (err) {
      // Handle validation errors
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        // Show each validation error
        err.response.data.errors.forEach(error => {
          toast.error(`${error.path}: ${error.msg}`);
        });
        return { success: false, errors: err.response.data.errors };
      } else {
        // Handle general errors
        const error = err.response?.data?.message || 'Password reset failed';
        toast.error(error);
        return { success: false, error };
      }
    }
  };

  // Permission helpers
  const canWrite = () => {
    return state.user && ['user', 'admin'].includes(state.user.role);
  };

  const canEdit = (resourceAuthorId = null) => {
    if (!state.user) return false;
    if (state.user.role === 'admin') return true;
    if (resourceAuthorId && state.user._id === resourceAuthorId) return true;
    return false;
  };

  const isAdmin = () => {
    return state.user && state.user.role === 'admin';
  };

  const isVisitor = () => {
    return state.user && state.user.role === 'visitor';
  };

  const isWriter = () => {
    return state.user && ['user', 'admin'].includes(state.user.role);
  };

  const getRoleDisplayName = (role) => {
    const roleNames = {
      'visitor': 'Visitor',
      'user': 'Writer',
      'admin': 'Administrator'
    };
    return roleNames[role] || 'Unknown';
  };

  const value = {
    ...state,
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
    loadUser,
    // Permission helpers
    canWrite,
    canEdit,
    isAdmin,
    isVisitor,
    isWriter,
    getRoleDisplayName,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
