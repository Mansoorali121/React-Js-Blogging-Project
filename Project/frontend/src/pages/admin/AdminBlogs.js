import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import BlogCard from '../../components/BlogCard';
import '../styles/AdminBlogs.css';

const AdminBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: 'all',
    category: 'all',
    author: '',
    dateRange: 'all',
    featured: 'all'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBlogs, setSelectedBlogs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    scheduled: 0
  });
  const [categories, setCategories] = useState([]);
  const [bulkAction, setBulkAction] = useState('');

  useEffect(() => {
    loadBlogs();
    loadStats();
    loadCategories();
  }, [filters, searchQuery, page]);

  const loadBlogs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (filters.status !== 'all') params.set('status', filters.status);
      if (filters.category !== 'all') params.set('category', filters.category);
      if (filters.author) params.set('author', filters.author);
      if (filters.featured !== 'all') params.set('featured', filters.featured);
      if (filters.dateRange !== 'all') {
        const date = new Date();
        switch (filters.dateRange) {
          case 'today':
            date.setHours(0, 0, 0, 0);
            params.set('from', date.toISOString());
            break;
          case 'week':
            date.setDate(date.getDate() - 7);
            params.set('from', date.toISOString());
            break;
          case 'month':
            date.setMonth(date.getMonth() - 1);
            params.set('from', date.toISOString());
            break;
        }
      }
      params.set('page', page);
      params.set('limit', '12');
      params.set('includeUnpublished', 'true');

      const response = await fetch(`/api/admin/blogs?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setBlogs(data.blogs);
        setTotalPages(data.pagination.pages);
      } else {
        throw new Error('Failed to load blogs');
      }
    } catch (error) {
      console.error('Error loading blogs:', error);
      setError('Failed to load blogs. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filters, page]);

  const loadStats = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/blogs/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const response = await fetch('/api/blogs/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }, []);

  const handleFilterChange = useCallback((field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setPage(1);
  }, []);

  const handleBlogSelect = useCallback((blogId) => {
    setSelectedBlogs(prev => 
      prev.includes(blogId) 
        ? prev.filter(id => id !== blogId)
        : [...prev, blogId]
    );
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedBlogs.length === blogs.length) {
      setSelectedBlogs([]);
    } else {
      setSelectedBlogs(blogs.map(blog => blog._id));
    }
  }, [selectedBlogs, blogs]);

  const handleBulkAction = useCallback(async () => {
    if (!bulkAction || selectedBlogs.length === 0) return;

    try {
      setLoading(true);
      
      const response = await fetch('/api/admin/blogs/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          action: bulkAction,
          blogIds: selectedBlogs
        })
      });

      if (response.ok) {
        const data = await response.json();
        alert(data.message);
        setSelectedBlogs([]);
        setBulkAction('');
        loadBlogs();
        loadStats();
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Bulk action failed');
      }
    } catch (error) {
      console.error('Error performing bulk action:', error);
      alert('Failed to perform bulk action. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [bulkAction, selectedBlogs, loadBlogs, loadStats]);

  const handleDeleteBlog = useCallback(async (blogId) => {
    if (!window.confirm('Are you sure you want to delete this blog? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/blogs/${blogId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        alert('Blog deleted successfully');
        loadBlogs();
        loadStats();
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Failed to delete blog');
      }
    } catch (error) {
      console.error('Error deleting blog:', error);
      alert('Failed to delete blog. Please try again.');
    }
  }, [loadBlogs, loadStats]);

  const formatDate = useCallback((dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }, []);

  return (
    <div className="admin-blogs">
      <div className="admin-blogs-header">
        <h1>Blog Management</h1>
        <Link to="/blog-editor" className="btn btn-primary">
          Create New Blog
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Blogs</h3>
          <span className="stat-number">{stats.total}</span>
        </div>
        <div className="stat-card">
          <h3>Published</h3>
          <span className="stat-number published">{stats.published}</span>
        </div>
        <div className="stat-card">
          <h3>Drafts</h3>
          <span className="stat-number draft">{stats.draft}</span>
        </div>
        <div className="stat-card">
          <h3>Scheduled</h3>
          <span className="stat-number scheduled">{stats.scheduled}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search blogs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filters-row">
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="filter-select"
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            value={filters.featured}
            onChange={(e) => handleFilterChange('featured', e.target.value)}
            className="filter-select"
          >
            <option value="all">All Posts</option>
            <option value="true">Featured Only</option>
            <option value="false">Non-Featured</option>
          </select>

          <select
            value={filters.dateRange}
            onChange={(e) => handleFilterChange('dateRange', e.target.value)}
            className="filter-select"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">Last Week</option>
            <option value="month">Last Month</option>
          </select>

          <input
            type="text"
            placeholder="Filter by author..."
            value={filters.author}
            onChange={(e) => handleFilterChange('author', e.target.value)}
            className="filter-input"
          />
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedBlogs.length > 0 && (
        <div className="bulk-actions">
          <span className="selected-count">
            {selectedBlogs.length} item{selectedBlogs.length !== 1 ? 's' : ''} selected
          </span>
          <select
            value={bulkAction}
            onChange={(e) => setBulkAction(e.target.value)}
            className="bulk-select"
          >
            <option value="">Choose action...</option>
            <option value="publish">Publish</option>
            <option value="unpublish">Unpublish</option>
            <option value="feature">Mark as Featured</option>
            <option value="unfeature">Remove Featured</option>
            <option value="delete">Delete</option>
          </select>
          <button
            onClick={handleBulkAction}
            disabled={!bulkAction || loading}
            className="btn btn-warning"
          >
            Apply
          </button>
          <button
            onClick={() => setSelectedBlogs([])}
            className="btn btn-secondary"
          >
            Clear Selection
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="error-message">
          {error}
          <button onClick={loadBlogs}>Retry</button>
        </div>
      )}

      {/* Blogs Table/Grid Toggle */}
      <div className="blogs-section">
        <div className="blogs-header">
          <div className="view-controls">
            <label className="select-all-label">
              <input
                type="checkbox"
                checked={selectedBlogs.length === blogs.length && blogs.length > 0}
                onChange={handleSelectAll}
              />
              Select All
            </label>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading blogs...</p>
          </div>
        ) : blogs.length === 0 ? (
          <div className="no-blogs">
            <h3>No blogs found</h3>
            <p>Try adjusting your filters or create a new blog.</p>
            <Link to="/blog-editor" className="btn btn-primary">
              Create Your First Blog
            </Link>
          </div>
        ) : (
          <div className="blogs-table">
            <table>
              <thead>
                <tr>
                  <th>Select</th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Featured</th>
                  <th>Views</th>
                  <th>Likes</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {blogs.map(blog => (
                  <tr key={blog._id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedBlogs.includes(blog._id)}
                        onChange={() => handleBlogSelect(blog._id)}
                      />
                    </td>
                    <td>
                      <div className="blog-title-cell">
                        <Link to={`/blog/${blog.slug}`} className="blog-title-link">
                          {blog.title}
                        </Link>
                        {blog.excerpt && (
                          <p className="blog-excerpt-cell">{blog.excerpt.slice(0, 100)}...</p>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="author-cell">
                        <span className="author-name">
                          {blog.author?.firstName} {blog.author?.lastName}
                        </span>
                        <span className="author-username">@{blog.author?.username}</span>
                      </div>
                    </td>
                    <td>
                      <span className="category-badge">{blog.category}</span>
                    </td>
                    <td>
                      <span className={`status-badge ${blog.status}`}>
                        {blog.status}
                        {blog.scheduledAt && (
                          <div className="scheduled-info">
                            Scheduled for {formatDate(blog.scheduledAt)}
                          </div>
                        )}
                      </span>
                    </td>
                    <td>
                      <span className={`featured-badge ${blog.isFeatured ? 'featured' : ''}`}>
                        {blog.isFeatured ? 'Featured' : 'Regular'}
                      </span>
                    </td>
                    <td>{blog.views || 0}</td>
                    <td>{blog.likeCount || 0}</td>
                    <td>{formatDate(blog.createdAt)}</td>
                    <td>
                      <div className="actions-cell">
                        <Link
                          to={`/blog-editor/${blog.slug}`}
                          className="action-btn edit-btn"
                          title="Edit"
                        >
                          Edit
                        </Link>
                        <Link
                          to={`/blog/${blog.slug}`}
                          className="action-btn view-btn"
                          title="View"
                          target="_blank"
                        >
                          View
                        </Link>
                        <button
                          onClick={() => handleDeleteBlog(blog._id)}
                          className="action-btn delete-btn"
                          title="Delete"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="pagination-btn"
            >
              Previous
            </button>
            
            <span className="pagination-info">
              Page {page} of {totalPages}
            </span>
            
            <button
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
              className="pagination-btn"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBlogs;
