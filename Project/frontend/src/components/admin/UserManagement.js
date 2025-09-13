import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import { toast } from 'react-toastify';

const UserManagement = () => {
  const { theme } = useTheme();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoading, setActionLoading] = useState({});

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/admin/users?page=${currentPage}&search=${searchTerm}`);
      setUsers(response.data.users);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const toggleUserStatus = async (userId, currentStatus) => {
    try {
      setActionLoading({ ...actionLoading, [`status_${userId}`]: true });
      await api.put(`/api/admin/users/${userId}/status`, { isActive: !currentStatus });
      
      setUsers(users.map(user => 
        user._id === userId 
          ? { ...user, isActive: !currentStatus }
          : user
      ));
      
      toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      toast.error('Failed to update user status');
    } finally {
      setActionLoading({ ...actionLoading, [`status_${userId}`]: false });
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      setActionLoading({ ...actionLoading, [`role_${userId}`]: true });
      await api.put(`/api/admin/users/${userId}/role`, { role: newRole });
      
      setUsers(users.map(user => 
        user._id === userId 
          ? { ...user, role: newRole }
          : user
      ));
      
      toast.success(`User role updated to ${newRole} successfully`);
    } catch (error) {
      toast.error('Failed to update user role');
    } finally {
      setActionLoading({ ...actionLoading, [`role_${userId}`]: false });
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      setActionLoading({ ...actionLoading, [`delete_${userId}`]: true });
      await api.delete(`/api/admin/users/${userId}`);
      
      setUsers(users.filter(user => user._id !== userId));
      toast.success('User deleted successfully');
    } catch (error) {
      toast.error('Failed to delete user');
    } finally {
      setActionLoading({ ...actionLoading, [`delete_${userId}`]: false });
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const cardStyle = {
    backgroundColor: theme.colors.surface,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: '8px',
    padding: '1.5rem',
    marginBottom: '1.5rem'
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: theme.colors.surface
  };

  const thStyle = {
    padding: '1rem',
    borderBottom: `2px solid ${theme.colors.border}`,
    textAlign: 'left',
    color: theme.colors.text,
    fontWeight: '600'
  };

  const tdStyle = {
    padding: '1rem',
    borderBottom: `1px solid ${theme.colors.border}`,
    color: theme.colors.text
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <div className="loading"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ color: theme.colors.text, marginBottom: '2rem' }}>User Management</h1>

      {/* Search and Filters */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ flex: 1 }}>
            <input
              type="text"
              placeholder="Search users by username, email, or name..."
              value={searchTerm}
              onChange={handleSearch}
              className="form-input"
              style={{ margin: 0 }}
            />
          </div>
          <button 
            onClick={() => fetchUsers()} 
            className="btn btn-primary"
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
          Showing {users.length} of {pagination.total} users
        </div>
      </div>

      {/* Users Table */}
      <div style={cardStyle}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>User</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Role</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Joined</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td style={tdStyle}>
                  <div>
                    <div style={{ fontWeight: '500' }}>
                      {user.firstName} {user.lastName}
                    </div>
                    <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
                      @{user.username}
                    </div>
                  </div>
                </td>
                <td style={tdStyle}>{user.email}</td>
                <td style={tdStyle}>
                  <select
                    value={user.role}
                    onChange={(e) => updateUserRole(user._id, e.target.value)}
                    disabled={actionLoading[`role_${user._id}`] || user.role === 'admin'}
                    className="form-input"
                    style={{ 
                      padding: '0.25rem 0.5rem', 
                      fontSize: '0.9rem',
                      minWidth: '120px'
                    }}
                  >
                    <option value="visitor">Visitor</option>
                    <option value="user">User/Writer</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td style={tdStyle}>
                  <span
                    style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      fontWeight: '500',
                      backgroundColor: user.isActive ? `${theme.colors.success}20` : `${theme.colors.danger}20`,
                      color: user.isActive ? theme.colors.success : theme.colors.danger
                    }}
                  >
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={tdStyle}>
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td style={tdStyle}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => toggleUserStatus(user._id, user.isActive)}
                      disabled={actionLoading[`status_${user._id}`]}
                      className={`btn ${user.isActive ? 'btn-warning' : 'btn-success'}`}
                      style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}
                    >
                      {actionLoading[`status_${user._id}`] ? 'Loading...' : (user.isActive ? 'Deactivate' : 'Activate')}
                    </button>
                    {user.role !== 'admin' && (
                      <button
                        onClick={() => deleteUser(user._id)}
                        disabled={actionLoading[`delete_${user._id}`]}
                        className="btn btn-danger"
                        style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}
                      >
                        {actionLoading[`delete_${user._id}`] ? 'Deleting...' : 'Delete'}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: theme.colors.textSecondary }}>
            No users found matching your search criteria.
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={!pagination.hasPrev}
            className="btn btn-secondary"
          >
            Previous
          </button>
          <span style={{ 
            padding: '0.5rem 1rem', 
            color: theme.colors.text,
            display: 'flex',
            alignItems: 'center'
          }}>
            Page {currentPage} of {pagination.pages}
          </span>
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={!pagination.hasNext}
            className="btn btn-secondary"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
