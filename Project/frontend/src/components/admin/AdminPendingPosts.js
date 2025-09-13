import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './AdminPendingPosts.css';

const AdminPendingPosts = () => {
  const { token, user } = useAuth();
  const [pendingPosts, setPendingPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (user?.role !== 'admin') {
      setError('Access denied. Admin privileges required.');
      setLoading(false);
      return;
    }
    fetchPendingPosts();
  }, [user]);

  const fetchPendingPosts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/pending-posts', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setPendingPosts(data.posts || []);
      } else {
        throw new Error('Failed to fetch pending posts');
      }
    } catch (error) {
      console.error('Error fetching pending posts:', error);
      setError('Failed to load pending posts');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (postId) => {
    try {
      setActionLoading(true);
      const response = await fetch(`/api/admin/approve-post/${postId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        alert('Post approved and published successfully!');
        setPendingPosts(prev => prev.filter(post => post._id !== postId));
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to approve post');
      }
    } catch (error) {
      console.error('Error approving post:', error);
      alert('Error approving post');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    try {
      setActionLoading(true);
      const response = await fetch(`/api/admin/reject-post/${selectedPost._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reason: rejectionReason })
      });

      if (response.ok) {
        alert('Post rejected successfully!');
        setPendingPosts(prev => prev.filter(post => post._id !== selectedPost._id));
        setShowRejectModal(false);
        setRejectionReason('');
        setSelectedPost(null);
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to reject post');
      }
    } catch (error) {
      console.error('Error rejecting post:', error);
      alert('Error rejecting post');
    } finally {
      setActionLoading(false);
    }
  };

  const openRejectModal = (post) => {
    setSelectedPost(post);
    setShowRejectModal(true);
  };

  const closeRejectModal = () => {
    setShowRejectModal(false);
    setRejectionReason('');
    setSelectedPost(null);
  };

  if (loading) {
    return (
      <div className="admin-pending-loading">
        <div className="spinner"></div>
        <p>Loading pending posts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-pending-error">
        <h2>Error</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="admin-pending-posts">
      <div className="admin-header">
        <h1>Pending Posts Review</h1>
        <p>Review and approve or reject submitted posts</p>
      </div>

      {pendingPosts.length === 0 ? (
        <div className="no-pending-posts">
          <i className="fas fa-check-circle"></i>
          <h3>No Pending Posts</h3>
          <p>All posts have been reviewed. Great job!</p>
        </div>
      ) : (
        <div className="pending-posts-list">
          {pendingPosts.map(post => (
            <div key={post._id} className="pending-post-card">
              <div className="post-header">
                <h3>{post.title}</h3>
                <div className="post-author">
                  by {post.author.firstName} {post.author.lastName} (@{post.author.username})
                </div>
                <div className="post-meta">
                  <span>Submitted: {new Date(post.createdAt).toLocaleDateString()}</span>
                  <span>Category: {post.category}</span>
                  <span>Read Time: {post.readTime} min</span>
                </div>
              </div>

              {post.excerpt && (
                <div className="post-excerpt">
                  <strong>Excerpt:</strong> {post.excerpt}
                </div>
              )}

              {post.tags && post.tags.length > 0 && (
                <div className="post-tags">
                  <strong>Tags:</strong>
                  {post.tags.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              )}

              <div className="post-content">
                <strong>Content Preview:</strong>
                <div 
                  className="content-preview"
                  dangerouslySetInnerHTML={{ 
                    __html: post.content.substring(0, 300) + '...' 
                  }}
                />
              </div>

              <div className="post-actions">
                <button
                  onClick={() => handleApprove(post._id)}
                  disabled={actionLoading}
                  className="btn btn-approve"
                >
                  <i className="fas fa-check"></i>
                  Approve & Publish
                </button>
                
                <button
                  onClick={() => openRejectModal(post)}
                  disabled={actionLoading}
                  className="btn btn-reject"
                >
                  <i className="fas fa-times"></i>
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Reject Post: "{selectedPost?.title}"</h3>
              <button onClick={closeRejectModal} className="modal-close">×</button>
            </div>
            
            <div className="modal-body">
              <label>Rejection Reason (required):</label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a clear reason for rejection to help the author improve their content..."
                rows="4"
                maxLength="500"
              />
              <small>{rejectionReason.length}/500 characters</small>
            </div>
            
            <div className="modal-actions">
              <button onClick={closeRejectModal} className="btn btn-cancel">
                Cancel
              </button>
              <button 
                onClick={handleReject} 
                disabled={actionLoading || !rejectionReason.trim()}
                className="btn btn-reject"
              >
                {actionLoading ? 'Rejecting...' : 'Reject Post'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPendingPosts;
