import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

const PlagiarismReports = () => {
  const { theme } = useTheme();
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('checkedAt');

  const fetchReports = async (page = 1) => {
    try {
      setLoading(true);
      const response = await api.get('/api/admin/plagiarism-reports', {
        params: {
          page,
          limit: 20,
          status: statusFilter,
          sortBy
        }
      });
      setReports(response.data.reports);
      setStats(response.data.stats);
      setPagination(response.data.pagination);
      setCurrentPage(page);
    } catch (error) {
      console.error('Fetch plagiarism reports error:', error);
      toast.error('Failed to fetch plagiarism reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports(1);
  }, [statusFilter, sortBy]);

  const getScoreColor = (score) => {
    if (score < 20) return '#10b981'; // green
    if (score < 40) return '#3b82f6'; // blue
    if (score < 60) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  };

  const getStatusBadge = (status) => {
    const styles = {
      passed: { background: '#10b98120', color: '#10b981', text: 'Passed' },
      failed: { background: '#ef444420', color: '#ef4444', text: 'Failed' },
      not_checked: { background: '#6b728020', color: '#6b7280', text: 'Not Checked' }
    };
    const style = styles[status] || styles.not_checked;
    return (
      <span style={{
        padding: '0.25rem 0.75rem',
        borderRadius: '12px',
        fontSize: '0.85rem',
        fontWeight: '600',
        background: style.background,
        color: style.color
      }}>
        {style.text}
      </span>
    );
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading && reports.length === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <div className="loading"></div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ color: theme.colors.text, marginBottom: '0.5rem' }}>Plagiarism Reports</h2>
        <p style={{ color: theme.colors.textSecondary }}>
          Monitor and review plagiarism checks across all blog posts
        </p>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          <div style={{
            padding: '1.5rem',
            background: theme.colors.surface,
            borderRadius: '12px',
            border: `1px solid ${theme.colors.border}`
          }}>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: theme.colors.text }}>
              {stats.total}
            </div>
            <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Total Blogs</div>
          </div>

          <div style={{
            padding: '1.5rem',
            background: theme.colors.surface,
            borderRadius: '12px',
            border: `1px solid ${theme.colors.border}`
          }}>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#10b981' }}>
              {stats.passed}
            </div>
            <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Passed</div>
          </div>

          <div style={{
            padding: '1.5rem',
            background: theme.colors.surface,
            borderRadius: '12px',
            border: `1px solid ${theme.colors.border}`
          }}>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#ef4444' }}>
              {stats.failed}
            </div>
            <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Failed</div>
          </div>

          <div style={{
            padding: '1.5rem',
            background: theme.colors.surface,
            borderRadius: '12px',
            border: `1px solid ${theme.colors.border}`
          }}>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#6b7280' }}>
              {stats.notChecked}
            </div>
            <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>Not Checked</div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        <div>
          <label style={{ color: theme.colors.textSecondary, fontSize: '0.9rem', marginRight: '0.5rem' }}>
            Status:
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '0.5rem 1rem',
              background: theme.colors.surface,
              color: theme.colors.text,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            <option value="all">All</option>
            <option value="passed">Passed</option>
            <option value="failed">Failed</option>
            <option value="not_checked">Not Checked</option>
          </select>
        </div>

        <div>
          <label style={{ color: theme.colors.textSecondary, fontSize: '0.9rem', marginRight: '0.5rem' }}>
            Sort by:
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              padding: '0.5rem 1rem',
              background: theme.colors.surface,
              color: theme.colors.text,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            <option value="checkedAt">Check Date</option>
            <option value="score">Plagiarism Score</option>
            <option value="createdAt">Creation Date</option>
          </select>
        </div>
      </div>

      {/* Reports Table */}
      {reports.length === 0 ? (
        <div style={{
          padding: '3rem',
          textAlign: 'center',
          background: theme.colors.surface,
          borderRadius: '12px',
          border: `1px solid ${theme.colors.border}`
        }}>
          <p style={{ color: theme.colors.textSecondary, fontSize: '1.1rem' }}>
            No plagiarism reports found
          </p>
        </div>
      ) : (
        <div style={{
          background: theme.colors.surface,
          borderRadius: '12px',
          border: `1px solid ${theme.colors.border}`,
          overflow: 'hidden'
        }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: theme.colors.background }}>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    color: theme.colors.textSecondary,
                    fontWeight: '600',
                    fontSize: '0.9rem'
                  }}>
                    Blog Title
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    color: theme.colors.textSecondary,
                    fontWeight: '600',
                    fontSize: '0.9rem'
                  }}>
                    Author
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'center',
                    color: theme.colors.textSecondary,
                    fontWeight: '600',
                    fontSize: '0.9rem'
                  }}>
                    Score
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'center',
                    color: theme.colors.textSecondary,
                    fontWeight: '600',
                    fontSize: '0.9rem'
                  }}>
                    Status
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'center',
                    color: theme.colors.textSecondary,
                    fontWeight: '600',
                    fontSize: '0.9rem'
                  }}>
                    Matches
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    color: theme.colors.textSecondary,
                    fontWeight: '600',
                    fontSize: '0.9rem'
                  }}>
                    Checked At
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'center',
                    color: theme.colors.textSecondary,
                    fontWeight: '600',
                    fontSize: '0.9rem'
                  }}>
                    Blog Status
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'center',
                    color: theme.colors.textSecondary,
                    fontWeight: '600',
                    fontSize: '0.9rem'
                  }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report._id} style={{ borderTop: `1px solid ${theme.colors.border}` }}>
                    <td style={{ padding: '1rem' }}>
                      <div style={{
                        color: theme.colors.text,
                        fontWeight: '500',
                        maxWidth: '300px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {report.title}
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ color: theme.colors.text }}>
                        {report.author?.username || 'Unknown'}
                      </div>
                      <div style={{ color: theme.colors.textSecondary, fontSize: '0.85rem' }}>
                        {report.author?.email}
                      </div>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      {report.plagiarismCheck?.score !== undefined ? (
                        <div style={{
                          display: 'inline-block',
                          padding: '0.5rem 1rem',
                          borderRadius: '8px',
                          fontWeight: '700',
                          fontSize: '1.1rem',
                          background: `${getScoreColor(report.plagiarismCheck.score)}20`,
                          color: getScoreColor(report.plagiarismCheck.score)
                        }}>
                          {report.plagiarismCheck.score.toFixed(1)}%
                        </div>
                      ) : (
                        <span style={{ color: theme.colors.textSecondary }}>-</span>
                      )}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      {getStatusBadge(report.plagiarismCheck?.status || 'not_checked')}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <div style={{ color: theme.colors.text, fontWeight: '600' }}>
                        {report.plagiarismCheck?.matches?.length || 0}
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
                        {report.plagiarismCheck?.checkedAt
                          ? formatDate(report.plagiarismCheck.checkedAt)
                          : 'Not checked'}
                      </div>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '12px',
                        fontSize: '0.85rem',
                        fontWeight: '600',
                        background: report.status === 'published' ? '#10b98120' :
                                   report.status === 'pending' ? '#f59e0b20' :
                                   '#6b728020',
                        color: report.status === 'published' ? '#10b981' :
                               report.status === 'pending' ? '#f59e0b' :
                               '#6b7280'
                      }}>
                        {report.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <Link
                        to={`/blog/${report._id}`}
                        style={{
                          padding: '0.5rem 1rem',
                          background: theme.colors.primary,
                          color: 'white',
                          borderRadius: '8px',
                          textDecoration: 'none',
                          fontSize: '0.9rem',
                          display: 'inline-block'
                        }}
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '1rem',
          marginTop: '2rem'
        }}>
          <button
            onClick={() => fetchReports(currentPage - 1)}
            disabled={!pagination.hasPrev}
            style={{
              padding: '0.5rem 1rem',
              background: pagination.hasPrev ? theme.colors.primary : theme.colors.surface,
              color: pagination.hasPrev ? 'white' : theme.colors.textSecondary,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '8px',
              cursor: pagination.hasPrev ? 'pointer' : 'not-allowed',
              opacity: pagination.hasPrev ? 1 : 0.5
            }}
          >
            Previous
          </button>

          <span style={{ color: theme.colors.text }}>
            Page {pagination.current} of {pagination.totalPages}
          </span>

          <button
            onClick={() => fetchReports(currentPage + 1)}
            disabled={!pagination.hasNext}
            style={{
              padding: '0.5rem 1rem',
              background: pagination.hasNext ? theme.colors.primary : theme.colors.surface,
              color: pagination.hasNext ? 'white' : theme.colors.textSecondary,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '8px',
              cursor: pagination.hasNext ? 'pointer' : 'not-allowed',
              opacity: pagination.hasNext ? 1 : 0.5
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default PlagiarismReports;
