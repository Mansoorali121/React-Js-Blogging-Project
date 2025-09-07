import React from 'react';
import { useTheme } from '../context/ThemeContext';

const UserProfile = () => {
  const { theme } = useTheme();

  return (
    <div className="container">
      <div className="card">
        <h2 style={{ color: theme.colors.text }}>User Profile</h2>
        <p style={{ color: theme.colors.textSecondary }}>
          Public user profile page will be implemented here.
        </p>
      </div>
    </div>
  );
};

export default UserProfile;
