import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const AdminOverview = ({ stats }) => {
  const { theme } = useTheme();

  if (!stats) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <div className="loading"></div>
      </div>
    );
  }

  const cardStyle = {
    backgroundColor: theme.colors.surface,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: '8px',
    padding: '1.5rem',
    marginBottom: '1.5rem'
  };

  const statCardStyle = {
    ...cardStyle,
    textAlign: 'center',
    flex: 1,
    margin: '0 0.5rem'
  };

  const statNumberStyle = {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: theme.colors.primary,
    margin: '0.5rem 0'
  };

  return (
    <div>
      <h1 style={{ color: theme.colors.text, marginBottom: '2rem' }}>Admin Overview</h1>

      {/* Pending Posts Alert */}
      {stats.blogs.pending > 0 && (
        <div style={{
          backgroundColor: '#fff3cd',
          border: '1px solid #ffeaa7',
          borderRadius: '8px',
          padding: '1rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <i className="fas fa-exclamation-triangle" style={{ color: '#f39c12', fontSize: '1.2rem' }}></i>
            <div>
              <div style={{ fontWeight: '600', color: '#856404', marginBottom: '0.25rem' }}>
                Action Required
              </div>
              <div style={{ color: '#856404' }}>
                {stats.blogs.pending} blog post{stats.blogs.pending > 1 ? 's' : ''} awaiting your approval
              </div>
            </div>
          </div>
          <Link 
            to="/admin/pending"
            style={{
              background: '#f39c12',
              color: 'white',
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              textDecoration: 'none',
              fontWeight: '500',
              transition: 'background 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.background = '#e67e22'}
            onMouseLeave={(e) => e.target.style.background = '#f39c12'}
          >
            Review Now
          </Link>
        </div>
      )}

      {/* Stats Cards */}
      <div style={{ display: 'flex', marginBottom: '2rem', gap: '1rem' }}>
        <div style={statCardStyle}>
          <h3 style={{ color: theme.colors.text, margin: '0 0 0.5rem 0' }}>Total Users</h3>
          <div style={statNumberStyle}>{stats.users.total}</div>
        </div>
        <div style={statCardStyle}>
          <h3 style={{ color: theme.colors.text, margin: '0 0 0.5rem 0' }}>Total Blogs</h3>
          <div style={statNumberStyle}>{stats.blogs.total}</div>
        </div>
        <div style={statCardStyle}>
          <h3 style={{ color: theme.colors.text, margin: '0 0 0.5rem 0' }}>Published</h3>
          <div style={statNumberStyle}>{stats.blogs.published}</div>
        </div>
        <div style={{
          ...statCardStyle,
          backgroundColor: stats.blogs.pending > 0 ? '#fff3cd' : theme.colors.surface,
          border: stats.blogs.pending > 0 ? '1px solid #ffeaa7' : `1px solid ${theme.colors.border}`
        }}>
          <h3 style={{ 
            color: stats.blogs.pending > 0 ? '#856404' : theme.colors.text, 
            margin: '0 0 0.5rem 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}>
            {stats.blogs.pending > 0 && <i className="fas fa-clock"></i>}
            Pending Posts
          </h3>
          <div style={{
            ...statNumberStyle,
            color: stats.blogs.pending > 0 ? '#f39c12' : theme.colors.primary
          }}>
            {stats.blogs.pending}
          </div>
          {stats.blogs.pending > 0 && (
            <Link 
              to="/admin/pending"
              style={{
                fontSize: '0.8rem',
                color: '#f39c12',
                textDecoration: 'none',
                fontWeight: '500'
              }}
            >
              Review →
            </Link>
          )}
        </div>
        <div style={statCardStyle}>
          <h3 style={{ color: theme.colors.text, margin: '0 0 0.5rem 0' }}>Comments</h3>
          <div style={statNumberStyle}>{stats.comments.total}</div>
        </div>
      </div>

      {/* Recent Activity */}
      <div style={{ display: 'flex', gap: '2rem' }}>
        {/* Recent Users */}
        <div style={{ ...cardStyle, flex: 1 }}>
          <h3 style={{ color: theme.colors.text, marginBottom: '1rem' }}>Recent Users</h3>
          {stats.users.recent.length > 0 ? (
            <div>
              {stats.users.recent.map((user) => (
                <div
                  key={user._id}
                  style={{
                    padding: '0.75rem 0',
                    borderBottom: `1px solid ${theme.colors.border}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ color: theme.colors.text, fontWeight: '500' }}>
                      {user.firstName} {user.lastName}
                    </div>
                    <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
                      @{user.username}
                    </div>
                  </div>
                  <div style={{ color: theme.colors.textSecondary, fontSize: '0.8rem' }}>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: theme.colors.textSecondary }}>No recent users</p>
          )}
        </div>

        {/* Recent Blogs */}
        <div style={{ ...cardStyle, flex: 1 }}>
          <h3 style={{ color: theme.colors.text, marginBottom: '1rem' }}>Recent Blogs</h3>
          {stats.blogs.recent.length > 0 ? (
            <div>
              {stats.blogs.recent.map((blog) => (
                <div
                  key={blog._id}
                  style={{
                    padding: '0.75rem 0',
                    borderBottom: `1px solid ${theme.colors.border}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ flex: 1, marginRight: '1rem' }}>
                    <div style={{ color: theme.colors.text, fontWeight: '500', marginBottom: '0.25rem' }}>
                      {blog.title}
                    </div>
                    <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
                      by @{blog.author?.username}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        color: blog.status === 'published' ? theme.colors.success : theme.colors.warning,
                        fontSize: '0.8rem',
                        fontWeight: '500'
                      }}
                    >
                      {blog.status}
                    </div>
                    <div style={{ color: theme.colors.textSecondary, fontSize: '0.8rem' }}>
                      {new Date(blog.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: theme.colors.textSecondary }}>No recent blogs</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div style={cardStyle}>
        <h3 style={{ color: theme.colors.text, marginBottom: '1rem' }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button className="btn btn-primary">Manage Users</button>
          <button className="btn btn-secondary">Review Blogs</button>
          <button className="btn btn-warning">Moderate Comments</button>
          <button className="btn btn-info">View Analytics</button>
        </div>
      </div>

      {/* Alerts */}
      {(stats.comments.flagged > 0 || stats.blogs.drafts > 10) && (
        <div style={{ ...cardStyle, backgroundColor: `${theme.colors.warning}20`, border: `1px solid ${theme.colors.warning}` }}>
          <h3 style={{ color: theme.colors.warning, marginBottom: '1rem' }}>Attention Required</h3>
          <ul style={{ color: theme.colors.text, margin: 0, paddingLeft: '1.5rem' }}>
            {stats.comments.flagged > 0 && (
              <li>There are {stats.comments.flagged} flagged comments awaiting moderation</li>
            )}
            {stats.blogs.drafts > 10 && (
              <li>There are {stats.blogs.drafts} draft posts that may need review</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AdminOverview;
