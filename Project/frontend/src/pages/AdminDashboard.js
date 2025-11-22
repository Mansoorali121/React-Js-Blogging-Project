import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { toast } from 'react-toastify';

// Admin Components
import AdminOverview from '../components/admin/AdminOverview';
import UserManagement from '../components/admin/UserManagement';
import BlogManagement from '../components/admin/BlogManagement';
import PendingPosts from '../components/admin/PendingPosts';
import CommentModeration from '../components/admin/CommentModeration';
import Analytics from '../components/admin/Analytics';
import SystemHealth from '../components/admin/SystemHealth';
import PlagiarismReports from '../components/admin/PlagiarismReports';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const location = useLocation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const response = await api.get('/api/admin/stats');
      setStats(response.data.stats);
    } catch (error) {
      toast.error('Failed to fetch admin statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Redirect if not admin
  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  const sidebarItems = [
    { path: '/admin', label: 'Overview', exact: true },
    { path: '/admin/pending', label: 'Pending Posts', badge: stats?.blogs?.pending > 0 ? stats.blogs.pending : null },
    { path: '/admin/users', label: 'User Management' },
    { path: '/admin/blogs', label: 'Blog Management' },
    { path: '/admin/plagiarism', label: 'Plagiarism Reports' },
    { path: '/admin/comments', label: 'Comment Moderation' },
    { path: '/admin/analytics', label: 'Analytics' },
    { path: '/admin/system', label: 'System Health' }
  ];

  const isActive = (path, exact = false) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const sidebarStyle = {
    width: '250px',
    backgroundColor: theme.colors.surface,
    borderRight: `1px solid ${theme.colors.border}`,
    height: 'calc(100vh - 80px)',
    position: 'fixed',
    left: 0,
    top: '80px',
    overflowY: 'auto',
    padding: '1rem 0'
  };

  const contentStyle = {
    marginLeft: '250px',
    padding: '2rem',
    minHeight: 'calc(100vh - 80px)'
  };

  const linkStyle = (path, exact = false) => ({
    display: 'block',
    padding: '0.75rem 1.5rem',
    color: isActive(path, exact) ? theme.colors.primary : theme.colors.text,
    backgroundColor: isActive(path, exact) ? `${theme.colors.primary}20` : 'transparent',
    textDecoration: 'none',
    borderLeft: isActive(path, exact) ? `3px solid ${theme.colors.primary}` : '3px solid transparent',
    transition: 'all 0.2s ease'
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <div className="loading"></div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', backgroundColor: theme.colors.background }}>
      {/* Sidebar */}
      <nav style={sidebarStyle}>
        <div style={{ padding: '0 1.5rem', marginBottom: '2rem' }}>
          <h3 style={{ color: theme.colors.text, margin: 0 }}>Admin Panel</h3>
          <p style={{ color: theme.colors.textSecondary, margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
            Welcome, {user.firstName}
          </p>
        </div>

        {sidebarItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            style={linkStyle(item.path, item.exact)}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>{item.label}</span>
              {item.badge && (
                <span style={{
                  background: '#ff4444',
                  color: 'white',
                  borderRadius: '10px',
                  padding: '0.2rem 0.5rem',
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                  minWidth: '20px',
                  textAlign: 'center'
                }}>
                  {item.badge}
                </span>
              )}
            </div>
          </Link>
        ))}

        {/* Quick Stats */}
        {stats && (
          <div style={{ padding: '1.5rem', borderTop: `1px solid ${theme.colors.border}`, marginTop: '2rem' }}>
            <h4 style={{ color: theme.colors.text, margin: '0 0 1rem 0', fontSize: '0.9rem' }}>Quick Stats</h4>
            <div style={{ fontSize: '0.8rem', color: theme.colors.textSecondary }}>
              <div style={{ marginBottom: '0.5rem' }}>Users: {stats.users.total}</div>
              <div style={{ marginBottom: '0.5rem' }}>Blogs: {stats.blogs.total}</div>
              <div style={{ marginBottom: '0.5rem' }}>Comments: {stats.comments.total}</div>
              {stats.comments.flagged > 0 && (
                <div style={{ color: theme.colors.danger }}>
                  Flagged: {stats.comments.flagged}
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main style={contentStyle}>
        <Routes>
          <Route path="/" element={<AdminOverview stats={stats} />} />
          <Route path="/pending" element={<PendingPosts />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/blogs" element={<BlogManagement />} />
          <Route path="/plagiarism" element={<PlagiarismReports />} />
          <Route path="/comments" element={<CommentModeration />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/system" element={<SystemHealth />} />
        </Routes>
      </main>
    </div>
  );
};

export default AdminDashboard;
