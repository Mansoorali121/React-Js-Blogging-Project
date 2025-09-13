import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RoleGuard from './auth/RoleGuard';
import { FiFileText } from 'react-icons/fi';
import './MyPosts.css';

const MyPosts = () => {
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [counts, setCounts] = useState({});
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchPosts();
  }, [activeTab, page]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/users/my-posts?status=${activeTab}&page=${page}&limit=10`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts);
        setCounts(data.counts);
        setPagination(data.pagination);
      } else {
        throw new Error('Failed to fetch posts');
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
      setError('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      draft: { text: 'Draft', class: 'status-draft' },
      pending: { text: 'Pending Review', class: 'status-pending' },
      published: { text: 'Published', class: 'status-published' },
      rejected: { text: 'Rejected', class: 'status-rejected' },
      archived: { text: 'Archived', class: 'status-archived' }
    };
    
    const badge = badges[status] || badges.draft;
    return (
      <span className={`status-badge ${badge.class}`}>
        {badge.text}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="my-posts-loading">
        <div className="spinner"></div>
        <p>Loading your posts...</p>
      </div>
    );
  }

  return (
    <RoleGuard 
      requiredRole="user" 
      action="manage your blog posts"
      icon={<FiFileText />}
    >
      <div className="my-posts">
        <div className="my-posts-header">
          <h2>My Posts</h2>
          <Link to="/blog-editor" className="btn btn-primary">
            <i className="fas fa-plus"></i>
            New Post
          </Link>
        </div>

      {/* Status Tabs */}
      <div className="status-tabs">
        {[
          { key: 'all', label: 'All', count: counts.all || 0 },
          { key: 'draft', label: 'Drafts', count: counts.draft || 0 },
          { key: 'pending', label: 'Pending', count: counts.pending || 0 },
          { key: 'published', label: 'Published', count: counts.published || 0 },
          { key: 'rejected', label: 'Rejected', count: counts.rejected || 0 }
        ].map(tab => (
          <button
            key={tab.key}
            className={`status-tab ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => {
              setActiveTab(tab.key);
              setPage(1);
            }}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className="tab-count">{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchPosts}>Try Again</button>
        </div>
      )}

      {/* Posts List */}
      {posts.length > 0 ? (
        <div className="posts-list">
          {posts.map(post => (
            <div key={post._id} className="post-item">
              <div className="post-content">
                <div className="post-header">
                  <h3 className="post-title">
                    {post.status === 'published' ? (
                      <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                    ) : (
                      post.title
                    )}
                  </h3>
                  {getStatusBadge(post.status)}
                </div>
                
                {post.excerpt && (
                  <p className="post-excerpt">{post.excerpt}</p>
                )}
                
                <div className="post-meta">
                  <span className="post-date">
                    <i className="fas fa-calendar"></i>
                    Created: {formatDate(post.createdAt)}
                  </span>
                  
                  {post.publishedAt && (
                    <span className="post-date">
                      <i className="fas fa-globe"></i>
                      Published: {formatDate(post.publishedAt)}
                    </span>
                  )}
                  
                  {post.status === 'published' && (
                    <>
                      <span className="post-views">
                        <i className="fas fa-eye"></i>
                        {post.views} views
                      </span>
                      <span className="post-likes">
                        <i className="fas fa-heart"></i>
                        {post.likes?.length || 0} likes
                      </span>
                    </>
                  )}
                  
                  <span className="post-category">
                    <i className="fas fa-folder"></i>
                    {post.category}
                  </span>
                  
                  <span className="reading-time">
                    <i className="fas fa-clock"></i>
                    {post.readTime} min read
                  </span>
                </div>

                {post.rejectionReason && (
                  <div className="rejection-reason">
                    <strong>Rejection Reason:</strong> {post.rejectionReason}
                  </div>
                )}

                {post.tags && post.tags.length > 0 && (
                  <div className="post-tags">
                    {post.tags.map(tag => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="post-actions">
                {(post.status === 'draft' || post.status === 'rejected') && (
                  <Link 
                    to={`/edit/${post.slug}`} 
                    className="btn btn-outline btn-small"
                  >
                    <i className="fas fa-edit"></i>
                    Edit
                  </Link>
                )}
                
                {post.status === 'published' && (
                  <Link 
                    to={`/blog/${post.slug}`} 
                    className="btn btn-outline btn-small"
                  >
                    <i className="fas fa-external-link-alt"></i>
                    View
                  </Link>
                )}
                
                {post.status === 'pending' && (
                  <span className="pending-info">
                    <i className="fas fa-clock"></i>
                    Awaiting Review
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-posts">
          <i className="fas fa-file-alt"></i>
          <h3>No posts found</h3>
          <p>
            {activeTab === 'all' 
              ? "You haven't created any posts yet."
              : `You don't have any ${activeTab} posts.`
            }
          </p>
          <Link to="/blog-editor" className="btn btn-primary">
            Create Your First Post
          </Link>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="pagination">
          {pagination.hasPrev && (
            <button
              onClick={() => setPage(page - 1)}
              className="pagination-btn"
            >
              <i className="fas fa-chevron-left"></i>
              Previous
            </button>
          )}
          
          <span className="page-info">
            Page {pagination.current} of {pagination.totalPages}
          </span>
          
          {pagination.hasNext && (
            <button
              onClick={() => setPage(page + 1)}
              className="pagination-btn"
            >
              Next
              <i className="fas fa-chevron-right"></i>
            </button>
          )}
        </div>
      )}
    </div>
    </RoleGuard>
  );
};

export default MyPosts;
