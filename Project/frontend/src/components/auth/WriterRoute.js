import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import RoleGuard from './RoleGuard';
import { FiEdit3 } from 'react-icons/fi';

const WriterRoute = ({ children }) => {
  const { user, canWrite } = useAuth();

  // If not logged in, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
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
