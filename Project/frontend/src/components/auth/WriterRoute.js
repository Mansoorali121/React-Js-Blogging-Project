import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import RoleGuard from './RoleGuard';
import { FiEdit3 } from 'react-icons/fi';
import { toast } from 'react-toastify';

const WriterRoute = ({ children }) => {
  const { user, canWrite } = useAuth();
  const location = useLocation();

  useEffect(() => {
    // Show toast notification if not logged in
    if (!user) {
      toast.error('Please login first to access this page', {
        position: 'top-center',
        autoClose: 4000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
  }, [user, location.pathname]);

  // If not logged in, redirect to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If logged in but no write permissions, show role guard
  if (!canWrite()) {
    return (
      <RoleGuard 
        requiredRole="user" 
        action="access this writer feature"
        icon={<FiEdit3 />}
      />
    );
  }

  // If has write permissions, render the protected component
  return children;
};

export default WriterRoute;
