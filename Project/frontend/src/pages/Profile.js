import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ChangePassword from '../components/ChangePassword';

const Profile = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');

  const tabStyle = (tabName) => ({
    padding: '0.5rem 1rem',
    border: 'none',
    background: activeTab === tabName ? theme.colors.primary : 'transparent',
    color: activeTab === tabName ? '#fff' : theme.colors.text,
    cursor: 'pointer',
    borderRadius: '4px',
    marginRight: '0.5rem'
  });

  return (
    <div className="container-sm">
      {/* Tab Navigation */}
      <div style={{ marginBottom: '2rem' }}>
        <button 
          style={tabStyle('profile')}
          onClick={() => setActiveTab('profile')}
        >
          Profile Info
        </button>
        <button 
          style={tabStyle('password')}
          onClick={() => setActiveTab('password')}
        >
          Change Password
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'profile' && (
        <div className="card">
          <h2 style={{ color: theme.colors.text, marginBottom: '1.5rem' }}>Profile Information</h2>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input 
              type="text" 
              className="form-input" 
              value={user?.username || ''} 
              readOnly 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input 
              type="email" 
              className="form-input" 
              value={user?.email || ''} 
              readOnly 
            />
          </div>
          <div className="flex gap-2">
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">First Name</label>
              <input 
                type="text" 
                className="form-input" 
                value={user?.firstName || ''} 
                readOnly 
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Last Name</label>
              <input 
                type="text" 
                className="form-input" 
                value={user?.lastName || ''} 
                readOnly 
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <input 
              type="text" 
              className="form-input" 
              value={user?.role || ''} 
              readOnly 
            />
          </div>
          <p style={{ color: theme.colors.textSecondary }}>
            Profile editing functionality will be implemented in a future update.
          </p>
        </div>
      )}

      {activeTab === 'password' && <ChangePassword />}
    </div>
  );
};

export default Profile;
