import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import { toast } from 'react-toastify';

const CommentModeration = () => {
  const { theme } = useTheme();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [actionLoading, setActionLoading] = useState({});
  const [filters, setFilters] = useState({
    status: 'all', // all, approved, pending, flagged
    search: ''
  });
  const [selectedComments, setSelectedComments] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  const fetchComments = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '15'
      });

      if (filters.status !== 'all') {
        params.append('status', filters.status);
      }
      if (filters.search) {
        params.append('search', filters.search);
      }

      const response = await api.get(`/api/comments/admin/all?${params}`);
      setComments(response.data.comments);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to fetch comments');
      console.error('Fetch comments error:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, filters]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment? This action cannot be undone.')) {
      return;
    }

    try {
      setActionLoading({ ...actionLoading, [`delete_${commentId}`]: true });
      await api.delete(`/api/comments/${commentId}`);
      
      setComments(comments.filter(comment => comment._id !== commentId));
      setSelectedComments(selectedComments.filter(id => id !== commentId));
      toast.success('Comment deleted successfully');
    } catch (error) {
      toast.error('Failed to delete comment');
      console.error('Delete comment error:', error);
    } finally {
      setActionLoading({ ...actionLoading, [`delete_${commentId}`]: false });
    }
  };

  const handleBulkDelete = async () => {
    if (selectedComments.length === 0) {
      toast.warning('Please select comments to delete');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedComments.length} comments? This action cannot be undone.`)) {
      return;
    }

    try {
      setBulkLoading(true);
      await api.delete('/api/comments/admin/bulk', {
        data: { commentIds: selectedComments }
      });
      
      setComments(comments.filter(comment => !selectedComments.includes(comment._id)));
      setSelectedComments([]);
      toast.success(`${selectedComments.length} comments deleted successfully`);
    } catch (error) {
      toast.error('Failed to delete comments');
      console.error('Bulk delete error:', error);
    } finally {
      setBulkLoading(false);
    }
  };

  const handleApproveComment = async (commentId, isApproved) => {
    try {
      setActionLoading({ ...actionLoading, [`approve_${commentId}`]: true });
      await api.put(`/api/comments/admin/${commentId}/approve`, { isApproved });
      
      // Update the comment in the list
      setComments(comments.map(comment => 
        comment._id === commentId 
          ? { ...comment, isApproved, moderatedAt: new Date().toISOString() }
          : comment
      ));
      
      toast.success(`Comment ${isApproved ? 'approved' : 'rejected'} successfully`);
    } catch (error) {
      toast.error('Failed to moderate comment');
      console.error('Approve comment error:', error);
    } finally {
      setActionLoading({ ...actionLoading, [`approve_${commentId}`]: false });
    }
  };

  const handleFlagComment = async (commentId, isFlagged, flagReason = '') => {
    try {
      setActionLoading({ ...actionLoading, [`flag_${commentId}`]: true });
      await api.put(`/api/comments/admin/${commentId}/flag`, { 
        isFlagged, 
        flagReason: isFlagged ? flagReason : undefined 
      });
      
      // Update the comment in the list
      setComments(comments.map(comment => 
        comment._id === commentId 
          ? { ...comment, isFlagged, flagReason: isFlagged ? flagReason : undefined }
          : comment
      ));
      
      toast.success(`Comment ${isFlagged ? 'flagged' : 'unflagged'} successfully`);
    } catch (error) {
      toast.error('Failed to flag comment');
      console.error('Flag comment error:', error);
    } finally {
      setActionLoading({ ...actionLoading, [`flag_${commentId}`]: false });
    }
  };

  const handleSelectAll = () => {
    if (selectedComments.length === comments.length) {
      setSelectedComments([]);
    } else {
      setSelectedComments(comments.map(comment => comment._id));
    }
  };

  const handleSelectComment = (commentId) => {
    if (selectedComments.includes(commentId)) {
      setSelectedComments(selectedComments.filter(id => id !== commentId));
    } else {
      setSelectedComments([...selectedComments, commentId]);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (comment) => {
    if (comment.isFlagged) {
      return <span className="status-badge flagged">Flagged</span>;
    }
    if (comment.isApproved) {
      return <span className="status-badge approved">Approved</span>;
    }
    return <span className="status-badge pending">Pending</span>;
  };

  const cardStyle = {
    backgroundColor: theme.colors.surface,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: '8px',
    padding: '1.5rem',
    marginBottom: '1.5rem'
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <div className="loading">Loading comments...</div>
      </div>
    );
  }

  return (
    <div className="comment-moderation">
      <style jsx>{`
        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 500;
        }
        .status-badge.approved {
          background: #d4edda;
          color: #155724;
        }
        .status-badge.pending {
          background: #fff3cd;
          color: #856404;
        }
        .status-badge.flagged {
          background: #f8d7da;
          color: #721c24;
        }
        .comment-content {
          max-width: 400px;
          word-wrap: break-word;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
        }
        .action-button {
          padding: 0.25rem 0.75rem;
          font-size: 0.8rem;
          margin: 0 0.25rem;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .action-button:hover {
          transform: translateY(-1px);
        }
        .action-button.approve {
          background: #28a745;
          color: white;
        }
        .action-button.reject {
          background: #ffc107;
          color: #212529;
        }
        .action-button.flag {
          background: #dc3545;
          color: white;
        }
        .action-button.unflag {
          background: #17a2b8;
          color: white;
        }
        .action-button.delete {
          background: #dc3545;
          color: white;
        }
        .action-button.view {
          background: #007bff;
          color: white;
        }
        .bulk-actions {
          background: ${theme.colors.surface};
          border: 1px solid ${theme.colors.border};
          border-radius: 8px;
          padding: 1rem;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .filters {
          background: ${theme.colors.surface};
          border: 1px solid ${theme.colors.border};
          border-radius: 8px;
          padding: 1rem;
          margin-bottom: 1rem;
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
          align-items: center;
        }
        .filter-input {
          padding: 0.5rem;
          border: 1px solid ${theme.colors.border};
          border-radius: 4px;
          background: ${theme.colors.background};
          color: ${theme.colors.text};
          min-width: 200px;
        }
        .filter-select {
          padding: 0.5rem;
          border: 1px solid ${theme.colors.border};
          border-radius: 4px;
          background: ${theme.colors.background};
          color: ${theme.colors.text};
          min-width: 150px;
        }
        .table-container {
          background: ${theme.colors.surface};
          border: 1px solid ${theme.colors.border};
          border-radius: 8px;
          overflow: hidden;
        }
        .comment-table {
          width: 100%;
          border-collapse: collapse;
        }
        .comment-table th {
          background: ${theme.colors.background};
          color: ${theme.colors.text};
          padding: 1rem;
          text-align: left;
          border-bottom: 1px solid ${theme.colors.border};
          font-weight: 600;
        }
        .comment-table td {
          padding: 1rem;
          border-bottom: 1px solid ${theme.colors.border};
          color: ${theme.colors.text};
          vertical-align: top;
        }
        .comment-table tr:hover {
          background: ${theme.colors.background};
        }
        .checkbox {
          width: 16px;
          height: 16px;
          cursor: pointer;
        }
        .author-info {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        .author-name {
          font-weight: 500;
        }
        .author-username {
          font-size: 0.85rem;
          opacity: 0.7;
        }
        .blog-link {
          color: ${theme.colors.primary};
          text-decoration: none;
          font-weight: 500;
        }
        .blog-link:hover {
          text-decoration: underline;
        }
        .actions-cell {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem;
        }
      `}</style>

      <h1 style={{ color: theme.colors.text, marginBottom: '2rem' }}>Comment Management</h1>

      {/* Filters */}
      <div className="filters">
        <div>
          <label style={{ color: theme.colors.text, marginRight: '0.5rem' }}>Status:</label>
          <select
            className="filter-select"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="all">All Comments</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="flagged">Flagged</option>
          </select>
        </div>
        <div>
          <label style={{ color: theme.colors.text, marginRight: '0.5rem' }}>Search:</label>
          <input
            type="text"
            className="filter-input"
            placeholder="Search comments..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>
        <button 
          onClick={() => {
            setCurrentPage(1);
            fetchComments();
          }}
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {/* Bulk Actions */}
      {selectedComments.length > 0 && (
        <div className="bulk-actions">
          <span style={{ color: theme.colors.text }}>
            {selectedComments.length} comment{selectedComments.length !== 1 ? 's' : ''} selected
          </span>
          <button
            onClick={handleBulkDelete}
            disabled={bulkLoading}
            className="action-button delete"
          >
            {bulkLoading ? 'Deleting...' : 'Delete Selected'}
          </button>
          <button
            onClick={() => setSelectedComments([])}
            className="action-button"
            style={{ background: '#6c757d', color: 'white' }}
          >
            Clear Selection
          </button>
        </div>
      )}

      {/* Comments Table */}
      <div className="table-container">
        <table className="comment-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={selectedComments.length === comments.length && comments.length > 0}
                  onChange={handleSelectAll}
                />
              </th>
              <th>Author</th>
              <th>Comment</th>
              <th>Blog Post</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {comments.length > 0 ? comments.map((comment) => (
              <tr key={comment._id}>
                <td>
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={selectedComments.includes(comment._id)}
                    onChange={() => handleSelectComment(comment._id)}
                  />
                </td>
                <td>
                  <div className="author-info">
                    <span className="author-name">
                      {comment.author?.firstName} {comment.author?.lastName}
                    </span>
                    <span className="author-username">@{comment.author?.username}</span>
                  </div>
                </td>
                <td>
                  <div className="comment-content" title={comment.content}>
                    {comment.content}
                  </div>
                </td>
                <td>
                  {comment.blog ? (
                    <a
                      href={`/blog/${comment.blog.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="blog-link"
                    >
                      {comment.blog.title}
                    </a>
                  ) : (
                    <span style={{ opacity: 0.5 }}>Blog deleted</span>
                  )}
                </td>
                <td>{getStatusBadge(comment)}</td>
                <td style={{ fontSize: '0.85rem' }}>
                  {formatDate(comment.createdAt)}
                </td>
                <td>
                  <div className="actions-cell">
                    {!comment.isApproved && (
                      <button
                        onClick={() => handleApproveComment(comment._id, true)}
                        disabled={actionLoading[`approve_${comment._id}`]}
                        className="action-button approve"
                        title="Approve"
                      >
                        ✓
                      </button>
                    )}
                    {comment.isApproved && (
                      <button
                        onClick={() => handleApproveComment(comment._id, false)}
                        disabled={actionLoading[`approve_${comment._id}`]}
                        className="action-button reject"
                        title="Reject"
                      >
                        ✗
                      </button>
                    )}
                    {!comment.isFlagged ? (
                      <button
                        onClick={() => {
                          const reason = prompt('Flag reason (spam, inappropriate, harassment, other):');
                          if (reason) handleFlagComment(comment._id, true, reason);
                        }}
                        disabled={actionLoading[`flag_${comment._id}`]}
                        className="action-button flag"
                        title="Flag"
                      >
                        🚩
                      </button>
                    ) : (
                      <button
                        onClick={() => handleFlagComment(comment._id, false)}
                        disabled={actionLoading[`flag_${comment._id}`]}
                        className="action-button unflag"
                        title="Unflag"
                      >
                        🏳️
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteComment(comment._id)}
                      disabled={actionLoading[`delete_${comment._id}`]}
                      className="action-button delete"
                      title="Delete"
                    >
                      🗑️
                    </button>
                    {comment.blog && (
                      <button
                        onClick={() => window.open(`/blog/${comment.blog.slug}`, '_blank')}
                        className="action-button view"
                        title="View Blog"
                      >
                        👁️
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', opacity: 0.7 }}>
                  No comments found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          gap: '1rem', 
          marginTop: '2rem',
          padding: '1rem'
        }}>
          <button
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            className="btn btn-secondary"
          >
            First
          </button>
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
            background: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: '4px'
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
          <button
            onClick={() => setCurrentPage(pagination.pages)}
            disabled={currentPage === pagination.pages}
            className="btn btn-secondary"
          >
            Last
          </button>
        </div>
      )}

      {/* Stats */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ color: theme.colors.text, margin: 0 }}>
              Comment Statistics
            </h3>
            <p style={{ color: theme.colors.textSecondary, margin: '0.5rem 0 0 0' }}>
              Total: {pagination.total || 0} comments
              {selectedComments.length > 0 && ` | ${selectedComments.length} selected`}
            </p>
          </div>
          <button 
            onClick={fetchComments}
            className="btn btn-outline"
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CommentModeration;
