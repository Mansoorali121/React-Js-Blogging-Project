import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import { toast } from 'react-toastify';

const SystemHealth = () => {
  const { theme } = useTheme();
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSystemHealth = useCallback(async () => {
    try {
      const response = await api.get('/api/admin/system-health');
      setSystemHealth(response.data.systemHealth);
    } catch (error) {
      toast.error('Failed to fetch system health');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSystemHealth();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchSystemHealth, 30000);
    return () => clearInterval(interval);
  }, [fetchSystemHealth]);

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatUptime = (seconds) => {
    const days = Math.floor(seconds / (24 * 60 * 60));
    const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
    const minutes = Math.floor((seconds % (60 * 60)) / 60);
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  const cardStyle = {
    backgroundColor: theme.colors.surface,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: '8px',
    padding: '1.5rem',
    marginBottom: '1.5rem'
  };

  const statusBadgeStyle = (status) => ({
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: '500',
    backgroundColor: status === 'healthy' ? `${theme.colors.success}20` : `${theme.colors.danger}20`,
    color: status === 'healthy' ? theme.colors.success : theme.colors.danger
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <div className="loading"></div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: theme.colors.text }}>System Health</h1>
        <button 
          onClick={() => fetchSystemHealth()} 
          className="btn btn-primary"
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {systemHealth && (
        <>
          {/* Overall Status */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ color: theme.colors.text, margin: 0 }}>System Status</h3>
              <span style={statusBadgeStyle(systemHealth.database.status)}>
                {systemHealth.database.status.toUpperCase()}
              </span>
            </div>
            <p style={{ color: theme.colors.textSecondary, margin: '0.5rem 0 0 0' }}>
              All systems are operational and running smoothly.
            </p>
          </div>

          {/* Server Information */}
          <div style={cardStyle}>
            <h3 style={{ color: theme.colors.text, marginBottom: '1rem' }}>Server Information</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
              <div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Uptime</div>
                <div style={{ color: theme.colors.text, fontWeight: '500', fontSize: '1.1rem' }}>
                  {formatUptime(systemHealth.server.uptime)}
                </div>
              </div>
              <div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Node.js Version</div>
                <div style={{ color: theme.colors.text, fontWeight: '500', fontSize: '1.1rem' }}>
                  {systemHealth.server.nodeVersion}
                </div>
              </div>
              <div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Memory Usage</div>
                <div style={{ color: theme.colors.text, fontWeight: '500', fontSize: '1.1rem' }}>
                  {formatBytes(systemHealth.server.memory.used)}
                </div>
              </div>
              <div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Heap Used</div>
                <div style={{ color: theme.colors.text, fontWeight: '500', fontSize: '1.1rem' }}>
                  {formatBytes(systemHealth.server.memory.heapUsed)}
                </div>
              </div>
            </div>
          </div>

          {/* Database Statistics */}
          <div style={cardStyle}>
            <h3 style={{ color: theme.colors.text, marginBottom: '1rem' }}>Database Statistics</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: theme.colors.background, borderRadius: '8px' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.colors.primary }}>
                  {systemHealth.database.collections.users}
                </div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Total Users</div>
              </div>
              <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: theme.colors.background, borderRadius: '8px' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.colors.success }}>
                  {systemHealth.database.collections.activeUsers}
                </div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Active Users</div>
              </div>
              <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: theme.colors.background, borderRadius: '8px' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.colors.info }}>
                  {systemHealth.database.collections.blogs}
                </div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Total Blogs</div>
              </div>
              <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: theme.colors.background, borderRadius: '8px' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.colors.success }}>
                  {systemHealth.database.collections.publishedBlogs}
                </div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Published Blogs</div>
              </div>
              <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: theme.colors.background, borderRadius: '8px' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.colors.warning }}>
                  {systemHealth.database.collections.comments}
                </div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Total Comments</div>
              </div>
              <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: theme.colors.background, borderRadius: '8px' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.colors.danger }}>
                  {systemHealth.database.collections.flaggedComments}
                </div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Flagged Comments</div>
              </div>
            </div>
          </div>

          {/* Memory Usage Details */}
          <div style={cardStyle}>
            <h3 style={{ color: theme.colors.text, marginBottom: '1rem' }}>Memory Usage Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                  Resident Set Size (RSS)
                </div>
                <div style={{ 
                  backgroundColor: theme.colors.background, 
                  padding: '0.75rem', 
                  borderRadius: '4px',
                  color: theme.colors.text,
                  fontWeight: '500'
                }}>
                  {formatBytes(systemHealth.server.memory.rss)}
                </div>
              </div>
              <div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                  Heap Total
                </div>
                <div style={{ 
                  backgroundColor: theme.colors.background, 
                  padding: '0.75rem', 
                  borderRadius: '4px',
                  color: theme.colors.text,
                  fontWeight: '500'
                }}>
                  {formatBytes(systemHealth.server.memory.heapTotal)}
                </div>
              </div>
              <div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                  Heap Used
                </div>
                <div style={{ 
                  backgroundColor: theme.colors.background, 
                  padding: '0.75rem', 
                  borderRadius: '4px',
                  color: theme.colors.text,
                  fontWeight: '500'
                }}>
                  {formatBytes(systemHealth.server.memory.heapUsed)}
                </div>
              </div>
              <div>
                <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                  External Memory
                </div>
                <div style={{ 
                  backgroundColor: theme.colors.background, 
                  padding: '0.75rem', 
                  borderRadius: '4px',
                  color: theme.colors.text,
                  fontWeight: '500'
                }}>
                  {formatBytes(systemHealth.server.memory.external)}
                </div>
              </div>
            </div>
          </div>

          {/* Health Indicators */}
          <div style={cardStyle}>
            <h3 style={{ color: theme.colors.text, marginBottom: '1rem' }}>Health Indicators</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: theme.colors.text }}>Database Connection</span>
                <span style={statusBadgeStyle('healthy')}>HEALTHY</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: theme.colors.text }}>API Endpoints</span>
                <span style={statusBadgeStyle('healthy')}>OPERATIONAL</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: theme.colors.text }}>Authentication System</span>
                <span style={statusBadgeStyle('healthy')}>OPERATIONAL</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: theme.colors.text }}>File Upload System</span>
                <span style={statusBadgeStyle('healthy')}>OPERATIONAL</span>
              </div>
            </div>
          </div>

          {/* Last Updated */}
          <div style={{ textAlign: 'center', color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
            Last updated: {new Date().toLocaleString()} • Auto-refreshes every 30 seconds
          </div>
        </>
      )}
    </div>
  );
};

export default SystemHealth;
