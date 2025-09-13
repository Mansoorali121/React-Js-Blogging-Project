import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import { toast } from 'react-toastify';

const PendingPosts = () => {
  const { theme } = useTheme();
  const [pendingPosts, setPendingPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [actionLoading, setActionLoading] = useState({});
  const [selectedPost, setSelectedPost] = useState(null);

  const fetchPendingPosts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/admin/pending-posts?page=${currentPage}&limit=10`);
      setPendingPosts(response.data.posts);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to fetch pending posts');
      console.error('Fetch pending posts error:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchPendingPosts();
  }, [fetchPendingPosts]);

  const approvePost = async (postId) => {
    try {
      setActionLoading({ ...actionLoading, [`approve_${postId}`]: true });
      await api.put(`/api/admin/approve-post/${postId}`);
      
      setPendingPosts(pendingPosts.filter(post => post._id !== postId));
      toast.success('Post approved and published successfully');
      
      // Refresh the list to get updated counts
      fetchPendingPosts();
    } catch (error) {
      toast.error('Failed to approve post');
      console.error('Approve post error:', error);
    } finally {
      setActionLoading({ ...actionLoading, [`approve_${postId}`]: false });
    }
  };

  const rejectPost = async (postId) => {
    const reason = window.prompt('Please provide a reason for rejection:');
    if (!reason || reason.trim().length === 0) {
      toast.error('Rejection reason is required');
      return;
    }

    try {
      setActionLoading({ ...actionLoading, [`reject_${postId}`]: true });
      await api.put(`/api/admin/reject-post/${postId}`, { reason: reason.trim() });
      
      setPendingPosts(pendingPosts.filter(post => post._id !== postId));
      toast.success('Post rejected successfully');
      
      // Refresh the list to get updated counts
      fetchPendingPosts();
    } catch (error) {
      toast.error('Failed to reject post');
      console.error('Reject post error:', error);
    } finally {
      setActionLoading({ ...actionLoading, [`reject_${postId}`]: false });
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

  const cardStyle = {
    backgroundColor: theme.colors.surface,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: '12px',
    padding: '1.5rem',
    marginBottom: '1.5rem',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
  };

  const postCardStyle = {
    backgroundColor: theme.colors.surface,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: '12px',
    padding: '1.5rem',
    marginBottom: '1rem',
    transition: 'all 0.3s ease',
    cursor: 'pointer'
  };

  const buttonStyle = {
    fontSize: '0.9rem',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.3s ease',
    marginRight: '0.5rem'
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <div className="loading-spinner">Loading pending posts...</div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: theme.colors.text, margin: 0 }}>Pending Posts for Approval</h1>
        <button 
          onClick={fetchPendingPosts}
          className="btn btn-primary"
          disabled={loading}
        >
          <i className="fas fa-sync-alt"></i> Refresh
        </button>
      </div>

      {/* Summary Card */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <i className="fas fa-clock" style={{ color: '#ffc107', fontSize: '1.2rem' }}></i>
            <span style={{ color: theme.colors.text, fontSize: '1.1rem', fontWeight: '600' }}>
              {pagination.total || 0} Posts Awaiting Review
            </span>
          </div>
          {pagination.total > 0 && (
            <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
              Page {currentPage} of {pagination.totalPages}
            </div>
          )}
        </div>
      </div>

      {/* Posts List */}
      {pendingPosts.length === 0 ? (
        <div style={cardStyle}>
          <div style={{ textAlign: 'center', padding: '3rem 2rem', color: theme.colors.textSecondary }}>
            <i className="fas fa-check-circle" style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }}></i>
            <h3 style={{ color: theme.colors.text, marginBottom: '0.5rem' }}>No Pending Posts</h3>
            <p style={{ margin: 0 }}>All posts have been reviewed. Great job keeping up with moderation!</p>
          </div>
        </div>
      ) : (
        <div>
          {pendingPosts.map((post) => (
            <div 
              key={post._id} 
              style={postCardStyle}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{ display: 'flex', gap: '1.5rem' }}>
                {/* Featured Image */}
                {post.featuredImage && (
                  <div style={{ flexShrink: 0 }}>
                    <img
                      src={post.featuredImage}
                      alt={post.title}
                      style={{
                        width: '120px',
                        height: '80px',
                        objectFit: 'cover',
                        borderRadius: '8px'
                      }}
                    />
                  </div>
                )}
                
                {/* Post Content */}
                <div style={{ flex: 1 }}>
                  {/* Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div>
                      <h3 style={{ 
                        color: theme.colors.text, 
                        margin: '0 0 0.5rem 0', 
                        fontSize: '1.3rem',
                        lineHeight: '1.4'
                      }}>
                        {post.title}
                      </h3>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
                        <span>
                          <i className="fas fa-user"></i> {post.author?.firstName} {post.author?.lastName} (@{post.author?.username})
                        </span>
                        <span>
                          <i className="fas fa-calendar"></i> {formatDate(post.createdAt)}
                        </span>
                        <span>
                          <i className="fas fa-folder"></i> {post.category}
                        </span>
                        {post.readTime > 0 && (
                          <span>
                            <i className="fas fa-clock"></i> {post.readTime} min read
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Excerpt */}
                  {post.excerpt && (
                    <p style={{
                      color: theme.colors.textSecondary,
                      lineHeight: '1.6',
                      margin: '0 0 1rem 0',
                      fontSize: '0.95rem'
                    }}>
                      {post.excerpt}
                    </p>
                  )}

                  {/* Tags */}
                  {post.tags && post.tags.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      {post.tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          style={{
                            background: `${theme.colors.primary}20`,
                            color: theme.colors.primary,
                            padding: '0.25rem 0.75rem',
                            borderRadius: '12px',
                            fontSize: '0.8rem',
                            marginRight: '0.5rem',
                            fontWeight: '500'
                          }}
                        >
                          #{tag}
                        </span>
                      ))}
                      {post.tags.length > 3 && (
                        <span style={{ color: theme.colors.textSecondary, fontSize: '0.8rem' }}>
                          +{post.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => approvePost(post._id)}
                      disabled={actionLoading[`approve_${post._id}`]}
                      style={{
                        ...buttonStyle,
                        background: '#28a745',
                        color: 'white'
                      }}
                      onMouseEnter={(e) => e.target.style.background = '#218838'}
                      onMouseLeave={(e) => e.target.style.background = '#28a745'}
                    >
                      {actionLoading[`approve_${post._id}`] ? (
                        <>
                          <i className="fas fa-spinner fa-spin"></i> Approving...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-check"></i> Approve & Publish
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={() => rejectPost(post._id)}
                      disabled={actionLoading[`reject_${post._id}`]}
                      style={{
                        ...buttonStyle,
                        background: '#dc3545',
                        color: 'white'
                      }}
                      onMouseEnter={(e) => e.target.style.background = '#c82333'}
                      onMouseLeave={(e) => e.target.style.background = '#dc3545'}
                    >
                      {actionLoading[`reject_${post._id}`] ? (
                        <>
                          <i className="fas fa-spinner fa-spin"></i> Rejecting...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-times"></i> Reject
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => setSelectedPost(selectedPost === post._id ? null : post._id)}
                      style={{
                        ...buttonStyle,
                        background: theme.colors.border,
                        color: theme.colors.text
                      }}
                    >
                      <i className="fas fa-eye"></i> {selectedPost === post._id ? 'Hide' : 'Preview'}
                    </button>
                  </div>

                  {/* Content Preview */}
                  {selectedPost === post._id && (
                    <div style={{
                      marginTop: '1rem',
                      padding: '1rem',
                      background: `${theme.colors.background}`,
                      border: `1px solid ${theme.colors.border}`,
                      borderRadius: '8px',
                      maxHeight: '300px',
                      overflow: 'auto'
                    }}>
                      <h4 style={{ color: theme.colors.text, marginBottom: '0.75rem' }}>Content Preview:</h4>
                      <div 
                        style={{ color: theme.colors.textSecondary, lineHeight: '1.6' }}
                        dangerouslySetInnerHTML={{ 
                          __html: post.content ? post.content.substring(0, 500) + (post.content.length > 500 ? '...' : '') : 'No content preview available'
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={!pagination.hasPrev}
            className="btn btn-secondary"
          >
            <i className="fas fa-chevron-left"></i> Previous
          </button>
          <span style={{ 
            padding: '0.5rem 1rem', 
            color: theme.colors.text,
            display: 'flex',
            alignItems: 'center',
            background: theme.colors.surface,
            borderRadius: '6px',
            border: `1px solid ${theme.colors.border}`
          }}>
            Page {currentPage} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={!pagination.hasNext}
            className="btn btn-secondary"
          >
            Next <i className="fas fa-chevron-right"></i>
          </button>
        </div>
      )}
    </div>
  );
};

export default PendingPosts;
