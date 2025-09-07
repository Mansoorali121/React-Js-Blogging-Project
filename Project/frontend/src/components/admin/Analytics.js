import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import { toast } from 'react-toastify';

const Analytics = () => {
  const { theme } = useTheme();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30');

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/admin/analytics?period=${period}`);
      setAnalytics(response.data.analytics);
    } catch (error) {
      toast.error('Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const cardStyle = {
    backgroundColor: theme.colors.surface,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: '8px',
    padding: '1.5rem',
    marginBottom: '1.5rem'
  };

  const chartCardStyle = {
    ...cardStyle,
    minHeight: '300px'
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
      <h1 style={{ color: theme.colors.text, marginBottom: '2rem' }}>Platform Analytics</h1>

      {/* Period Selection */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <label style={{ color: theme.colors.text }}>Time Period:</label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="form-input"
            style={{ minWidth: '150px' }}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
          <button 
            onClick={() => fetchAnalytics()} 
            className="btn btn-primary"
          >
            Refresh
          </button>
        </div>
      </div>

      {analytics && (
        <>
          {/* User Registrations Chart */}
          <div style={chartCardStyle}>
            <h3 style={{ color: theme.colors.text, marginBottom: '1rem' }}>User Registrations</h3>
            {analytics.userRegistrations.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {analytics.userRegistrations.map((data) => (
                  <div key={data._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem' }}>
                    <span style={{ color: theme.colors.text }}>{data._id}</span>
                    <span style={{ color: theme.colors.primary, fontWeight: '500' }}>{data.count} users</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: theme.colors.textSecondary }}>No user registrations in the selected period</p>
            )}
          </div>

          {/* Blog Posts Chart */}
          <div style={chartCardStyle}>
            <h3 style={{ color: theme.colors.text, marginBottom: '1rem' }}>Blog Posts</h3>
            {analytics.blogPosts.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {analytics.blogPosts.map((data) => (
                  <div key={data._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem' }}>
                    <span style={{ color: theme.colors.text }}>{data._id}</span>
                    <span style={{ color: theme.colors.success, fontWeight: '500' }}>{data.count} posts</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: theme.colors.textSecondary }}>No blog posts in the selected period</p>
            )}
          </div>

          {/* Popular Categories */}
          <div style={{ display: 'flex', gap: '2rem' }}>
            <div style={{ ...cardStyle, flex: 1 }}>
              <h3 style={{ color: theme.colors.text, marginBottom: '1rem' }}>Popular Categories</h3>
              {analytics.popularCategories.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {analytics.popularCategories.map((category, index) => (
                    <div key={category._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ 
                          backgroundColor: theme.colors.primary,
                          color: 'white',
                          borderRadius: '50%',
                          width: '24px',
                          height: '24px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.8rem',
                          fontWeight: 'bold'
                        }}>
                          {index + 1}
                        </span>
                        <span style={{ color: theme.colors.text, fontWeight: '500' }}>
                          {category._id}
                        </span>
                      </div>
                      <span style={{ color: theme.colors.primary, fontWeight: '500' }}>
                        {category.count} posts
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: theme.colors.textSecondary }}>No categories found</p>
              )}
            </div>

            {/* Most Active Users */}
            <div style={{ ...cardStyle, flex: 1 }}>
              <h3 style={{ color: theme.colors.text, marginBottom: '1rem' }}>Most Active Users</h3>
              {analytics.activeUsers.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {analytics.activeUsers.map((user, index) => (
                    <div key={user._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ 
                          backgroundColor: theme.colors.success,
                          color: 'white',
                          borderRadius: '50%',
                          width: '24px',
                          height: '24px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.8rem',
                          fontWeight: 'bold'
                        }}>
                          {index + 1}
                        </span>
                        <div>
                          <div style={{ color: theme.colors.text, fontWeight: '500' }}>
                            {user.firstName} {user.lastName}
                          </div>
                          <div style={{ color: theme.colors.textSecondary, fontSize: '0.8rem' }}>
                            @{user.username}
                          </div>
                        </div>
                      </div>
                      <span style={{ color: theme.colors.success, fontWeight: '500' }}>
                        {user.postCount} posts
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: theme.colors.textSecondary }}>No active users found</p>
              )}
            </div>
          </div>

          {/* Summary Cards */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <div style={{ ...cardStyle, flex: 1, textAlign: 'center' }}>
              <h4 style={{ color: theme.colors.text, margin: '0 0 0.5rem 0' }}>Total Registrations</h4>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.colors.primary }}>
                {analytics.userRegistrations.reduce((total, data) => total + data.count, 0)}
              </div>
              <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
                in last {period} days
              </div>
            </div>

            <div style={{ ...cardStyle, flex: 1, textAlign: 'center' }}>
              <h4 style={{ color: theme.colors.text, margin: '0 0 0.5rem 0' }}>Total Posts</h4>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.colors.success }}>
                {analytics.blogPosts.reduce((total, data) => total + data.count, 0)}
              </div>
              <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
                in last {period} days
              </div>
            </div>

            <div style={{ ...cardStyle, flex: 1, textAlign: 'center' }}>
              <h4 style={{ color: theme.colors.text, margin: '0 0 0.5rem 0' }}>Active Categories</h4>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.colors.warning }}>
                {analytics.popularCategories.length}
              </div>
              <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
                categories used
              </div>
            </div>

            <div style={{ ...cardStyle, flex: 1, textAlign: 'center' }}>
              <h4 style={{ color: theme.colors.text, margin: '0 0 0.5rem 0' }}>Active Authors</h4>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.colors.info }}>
                {analytics.activeUsers.length}
              </div>
              <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
                users posting
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
