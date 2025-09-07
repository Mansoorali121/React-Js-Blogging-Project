import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const ForgotPassword = () => {
  const { theme } = useTheme();
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setErrors({ email: 'Email is required' });
      return;
    }

    setLoading(true);
    setErrors({});
    
    const result = await forgotPassword(email);
    setLoading(false);
    
    if (result.success) {
      setSubmitted(true);
    } else if (result.errors && Array.isArray(result.errors)) {
      // Handle backend validation errors
      const backendErrors = {};
      result.errors.forEach(error => {
        backendErrors[error.path] = error.msg;
      });
      setErrors(backendErrors);
    }
  };

  if (submitted) {
    return (
      <div className="container-sm">
        <div className="card" style={{ maxWidth: '400px', margin: '2rem auto' }}>
          <div className="text-center">
            <h2 style={{ color: theme.colors.text, marginBottom: '1rem' }}>
              Check Your Email
            </h2>
            <p style={{ color: theme.colors.textSecondary, marginBottom: '2rem' }}>
              If an account with that email exists, we've sent you a password reset link.
            </p>
            <Link to="/login" className="btn btn-primary">
              Back to Login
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
          <h2 style={{ color: theme.colors.text }}>Reset Your Password</h2>
          <p style={{ color: theme.colors.textSecondary }}>
            Enter your email address and we'll send you a link to reset your password.
          </p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) {
                  setErrors({ ...errors, email: '' });
                }
              }}
              className="form-input"
              placeholder="Enter your email address"
              required
            />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? <div className="loading"></div> : 'Send Reset Link'}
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

export default ForgotPassword;
