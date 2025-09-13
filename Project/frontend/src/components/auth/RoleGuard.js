import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { FiLock, FiUser, FiEdit3, FiShield } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const GuardContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 3rem 2rem;
  text-align: center;
  background: linear-gradient(145deg, #ffffff 0%, #f8fafc 100%);
  border-radius: 16px;
  border: 1px solid rgba(226, 232, 240, 0.8);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  margin: 2rem auto;
  max-width: 600px;
`;

const IconContainer = styled.div`
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2rem;
  color: white;
  font-size: 2rem;
`;

const Title = styled.h2`
  font-size: 1.8rem;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 1rem;
`;

const Description = styled.p`
  font-size: 1.1rem;
  color: #4a5568;
  line-height: 1.6;
  margin-bottom: 2rem;
  max-width: 400px;
`;

const CurrentRole = styled.div`
  background: rgba(102, 126, 234, 0.1);
  border: 1px solid rgba(102, 126, 234, 0.3);
  border-radius: 12px;
  padding: 1rem 1.5rem;
  margin-bottom: 2rem;
  font-weight: 600;
  color: #667eea;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ActionContainer = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  justify-content: center;
`;

const ContactButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-decoration: none;
  border-radius: 50px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5);
    color: white;
  }
`;

const SecondaryButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 2rem;
  background: transparent;
  color: #667eea;
  text-decoration: none;
  border: 2px solid #667eea;
  border-radius: 50px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    background: #667eea;
    color: white;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
  }
`;

const RoleGuard = ({ 
  requiredRole = 'user', 
  action = 'perform this action',
  icon = <FiLock />,
  children 
}) => {
  const { user, canWrite, isAdmin, getRoleDisplayName } = useAuth();
  const { theme } = useTheme();

  // Check permissions
  const hasPermission = () => {
    if (!user) return false;
    
    switch (requiredRole) {
      case 'admin':
        return isAdmin();
      case 'user':
        return canWrite();
      default:
        return true;
    }
  };

  if (hasPermission()) {
    return children;
  }

  const getUpgradeMessage = () => {
    if (!user) {
      return "You need to be logged in to access this feature.";
    }

    if (user.role === 'visitor' && requiredRole === 'user') {
      return "This feature is available to Writers and Administrators. Your current account is set as Visitor with read-only access.";
    }

    if (user.role === 'user' && requiredRole === 'admin') {
      return "This feature is restricted to Administrators only.";
    }

    return `You need ${requiredRole} privileges to ${action}.`;
  };

  const getActionButtons = () => {
    if (!user) {
      return (
        <ActionContainer>
          <ContactButton to="/login">
            <FiUser />
            Login
          </ContactButton>
          <SecondaryButton to="/register">
            Sign Up
          </SecondaryButton>
        </ActionContainer>
      );
    }

    return (
      <ActionContainer>
        <ContactButton to="/contact">
          <FiShield />
          Contact Admin
        </ContactButton>
        <SecondaryButton to="/profile">
          <FiUser />
          View Profile
        </SecondaryButton>
      </ActionContainer>
    );
  };

  return (
    <GuardContainer theme={theme}>
      <IconContainer>
        {icon}
      </IconContainer>
      
      <Title>Access Restricted</Title>
      
      <Description>
        {getUpgradeMessage()}
      </Description>

      {user && (
        <CurrentRole>
          <FiUser />
          Current Role: {getRoleDisplayName(user.role)}
        </CurrentRole>
      )}

      {getActionButtons()}

      {user && user.role === 'visitor' && (
        <div style={{ 
          marginTop: '2rem', 
          padding: '1rem', 
          background: 'rgba(56, 161, 105, 0.1)',
          border: '1px solid rgba(56, 161, 105, 0.3)',
          borderRadius: '8px',
          color: '#2f855a',
          fontSize: '0.9rem'
        }}>
          <strong>Note:</strong> Contact an administrator to upgrade your account to Writer status and unlock content creation features.
        </div>
      )}
    </GuardContainer>
  );
};

export default RoleGuard;
