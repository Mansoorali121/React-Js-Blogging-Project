import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import { toast } from 'react-toastify';

const BlogManagement = () => {
  const { theme } = useTheme();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [actionLoading, setActionLoading] = useState({});

  const fetchBlogs = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/admin/blogs?page=${currentPage}&status=${statusFilter}`);
      setBlogs(response.data.blogs);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to fetch blogs');
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const toggleFeatured = async (blogId, currentStatus) => {
    try {
      setActionLoading({ ...actionLoading, [`feature_${blogId}`]: true });
      await api.put(`/api/admin/blogs/${blogId}/feature`, { isFeatured: !currentStatus });
      
      setBlogs(blogs.map(blog => 
        blog._id === blogId 
          ? { ...blog, isFeatured: !currentStatus }
          : blog
      ));
      
      toast.success(`Blog ${!currentStatus ? 'featured' : 'unfeatured'} successfully`);
    } catch (error) {
      toast.error('Failed to update blog featured status');
    } finally {
      setActionLoading({ ...actionLoading, [`feature_${blogId}`]: false });
    }
  };

  const deleteBlog = async (blogId) => {
    if (!window.confirm('Are you sure you want to delete this blog? This action cannot be undone.')) {
      return;
    }

    try {
      setActionLoading({ ...actionLoading, [`delete_${blogId}`]: true });
      await api.delete(`/api/admin/blogs/${blogId}`);
      
      setBlogs(blogs.filter(blog => blog._id !== blogId));
      toast.success('Blog deleted successfully');
    } catch (error) {
      toast.error('Failed to delete blog');
    } finally {
      setActionLoading({ ...actionLoading, [`delete_${blogId}`]: false });
    }
  };

  const approveBlog = async (blogId) => {
    try {
      setActionLoading({ ...actionLoading, [`approve_${blogId}`]: true });
      await api.put(`/api/admin/approve-post/${blogId}`);
      
      setBlogs(blogs.map(blog => 
        blog._id === blogId 
          ? { ...blog, status: 'published', publishedAt: new Date().toISOString() }
          : blog
      ));
      
      toast.success('Blog approved and published successfully');
    } catch (error) {
      toast.error('Failed to approve blog');
      console.error('Approve blog error:', error);
    } finally {
      setActionLoading({ ...actionLoading, [`approve_${blogId}`]: false });
    }
  };

  const rejectBlog = async (blogId) => {
    const reason = window.prompt('Please provide a reason for rejection:');
    if (!reason || reason.trim().length === 0) {
      toast.error('Rejection reason is required');
      return;
    }

    try {
      setActionLoading({ ...actionLoading, [`reject_${blogId}`]: true });
      await api.put(`/api/admin/reject-post/${blogId}`, { reason: reason.trim() });
      
      setBlogs(blogs.map(blog => 
        blog._id === blogId 
          ? { ...blog, status: 'rejected', rejectionReason: reason.trim() }
          : blog
      ));
      
      toast.success('Blog rejected successfully');
    } catch (error) {
      toast.error('Failed to reject blog');
      console.error('Reject blog error:', error);
    } finally {
      setActionLoading({ ...actionLoading, [`reject_${blogId}`]: false });
    }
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
      <h1 style={{ color: theme.colors.text, marginBottom: '2rem' }}>Blog Management</h1>

      {/* Filters */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ color: theme.colors.text, marginRight: '0.5rem' }}>Filter by Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="form-input"
              style={{ minWidth: '150px' }}
            >
              <option value="">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <button 
            onClick={() => fetchBlogs()} 
            className="btn btn-primary"
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
          Showing {blogs.length} of {pagination.total} blogs
        </div>
      </div>

      {/* Blogs Table */}
      <div style={cardStyle}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Title</th>
              <th style={thStyle}>Author</th>
              <th style={thStyle}>Category</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Featured</th>
              <th style={thStyle}>Created</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {blogs.map((blog) => (
              <tr key={blog._id}>
                <td style={tdStyle}>
                  <div>
                    <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>
                      {blog.title}
                    </div>
                    <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
                      {blog.excerpt || 'No excerpt available'}
                    </div>
                  </div>
                </td>
                <td style={tdStyle}>
                  <div>
                    <div style={{ fontWeight: '500' }}>
                      {blog.author?.firstName} {blog.author?.lastName}
                    </div>
                    <div style={{ color: theme.colors.textSecondary, fontSize: '0.9rem' }}>
                      @{blog.author?.username}
                    </div>
                  </div>
                </td>
                <td style={tdStyle}>
                  <span
                    style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      backgroundColor: `${theme.colors.primary}20`,
                      color: theme.colors.primary
                    }}
                  >
                    {blog.category}
                  </span>
                </td>
                <td style={tdStyle}>
                  <span
                    style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      fontWeight: '500',
                      backgroundColor: 
                        blog.status === 'published' ? `${theme.colors.success}20` : 
                        blog.status === 'pending' ? `#ffc10720` : 
                        blog.status === 'rejected' ? `#dc354520` : 
                        `${theme.colors.warning}20`,
                      color: 
                        blog.status === 'published' ? theme.colors.success : 
                        blog.status === 'pending' ? '#ffc107' : 
                        blog.status === 'rejected' ? '#dc3545' : 
                        theme.colors.warning
                    }}
                  >
                    {blog.status}
                  </span>
                </td>
                <td style={tdStyle}>
                  <button
                    onClick={() => toggleFeatured(blog._id, blog.isFeatured)}
                    disabled={actionLoading[`feature_${blog._id}`]}
                    className={`btn ${blog.isFeatured ? 'btn-warning' : 'btn-success'}`}
                    style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}
                  >
                    {actionLoading[`feature_${blog._id}`] ? 'Loading...' : (blog.isFeatured ? 'Unfeature' : 'Feature')}
                  </button>
                </td>
                <td style={tdStyle}>
                  {new Date(blog.createdAt).toLocaleDateString()}
                </td>
                <td style={tdStyle}>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {blog.status === 'pending' && (
                      <>
                        <button
                          onClick={() => approveBlog(blog._id)}
                          disabled={actionLoading[`approve_${blog._id}`]}
                          className="btn btn-success"
                          style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}
                          title="Approve and Publish"
                        >
                          {actionLoading[`approve_${blog._id}`] ? 'Approving...' : '✓ Approve'}
                        </button>
                        <button
                          onClick={() => rejectBlog(blog._id)}
                          disabled={actionLoading[`reject_${blog._id}`]}
                          className="btn btn-danger"
                          style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}
                          title="Reject with Reason"
                        >
                          {actionLoading[`reject_${blog._id}`] ? 'Rejecting...' : '✗ Reject'}
                        </button>
                      </>
                    )}
                    
                    {blog.status === 'published' && (
                      <button
                        onClick={() => window.open(`/blog/${blog.slug}`, '_blank')}
                        className="btn btn-info"
                        style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}
                      >
                        View
                      </button>
                    )}
                    
                    {blog.status === 'rejected' && blog.rejectionReason && (
                      <button
                        onClick={() => alert(`Rejection Reason: ${blog.rejectionReason}`)}
                        className="btn btn-warning"
                        style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}
                        title="View Rejection Reason"
                      >
                        View Reason
                      </button>
                    )}
                    
                    <button
                      onClick={() => deleteBlog(blog._id)}
                      disabled={actionLoading[`delete_${blog._id}`]}
                      className="btn btn-danger"
                      style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}
                    >
                      {actionLoading[`delete_${blog._id}`] ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {blogs.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: theme.colors.textSecondary }}>
            No blogs found matching your filter criteria.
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

export default BlogManagement;
