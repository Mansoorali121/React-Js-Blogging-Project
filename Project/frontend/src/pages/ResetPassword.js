import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const ResetPassword = () => {
  const { theme } = useTheme();
  const { resetPassword, isAuthenticated } = useAuth();
  const { token } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one lowercase letter, one uppercase letter, and one number';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});
    
    const result = await resetPassword(token, formData.password);
    setLoading(false);
    
    if (result.success) {
      navigate('/dashboard');
    } else if (result.errors && Array.isArray(result.errors)) {
      // Handle backend validation errors
      const backendErrors = {};
      result.errors.forEach(error => {
        backendErrors[error.path] = error.msg;
      });
      setErrors(backendErrors);
    }
  };

  if (!token) {
    return (
      <div className="container-sm">
        <div className="card" style={{ maxWidth: '400px', margin: '2rem auto' }}>
          <div className="text-center">
            <h2 style={{ color: theme.colors.text, marginBottom: '1rem' }}>
              Invalid Reset Link
            </h2>
            <p style={{ color: theme.colors.textSecondary, marginBottom: '2rem' }}>
              This password reset link is invalid or has expired.
            </p>
            <Link to="/forgot-password" className="btn btn-primary">
              Request New Reset Link
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-sm">
      <div className="card" style={{ maxWidth: '400px', margin: '2rem auto' }}>
        <div className="text-center mb-3">
          <h2 style={{ color: theme.colors.text }}>Set New Password</h2>
          <p style={{ color: theme.colors.textSecondary }}>
            Enter your new password below.
          </p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="form-input"
              placeholder="Enter new password"
              required
            />
            {errors.password && <div className="form-error">{errors.password}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="form-input"
              placeholder="Confirm new password"
              required
            />
            {errors.confirmPassword && <div className="form-error">{errors.confirmPassword}</div>}
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? <div className="loading"></div> : 'Reset Password'}
          </button>
        </form>

        <div className="text-center mt-3">
          <p style={{ color: theme.colors.textSecondary }}>
            Remember your password? <Link to="/login" style={{ color: theme.colors.primary }}>Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
