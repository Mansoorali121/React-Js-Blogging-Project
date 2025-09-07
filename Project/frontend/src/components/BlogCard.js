import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FollowButton from './FollowButton';
import '../styles/BlogCard.css';

const BlogCard = ({ blog, showActions = true, compact = false }) => {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(blog.isLiked || false);
  const [isBookmarked, setIsBookmarked] = useState(blog.isBookmarked || false);
  const [likeCount, setLikeCount] = useState(blog.likeCount || 0);
  const [loading, setLoading] = useState({ like: false, bookmark: false });

  const handleLike = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      alert('Please login to like posts');
      return;
    }

    try {
      setLoading(prev => ({ ...prev, like: true }));
      
      const response = await fetch(`/api/blogs/${blog._id}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setIsLiked(data.isLiked);
        setLikeCount(data.likeCount);
      } else {
        throw new Error('Failed to like post');
      }
    } catch (error) {
      console.error('Error liking post:', error);
      alert('Failed to like post. Please try again.');
    } finally {
      setLoading(prev => ({ ...prev, like: false }));
    }
  }, [user, blog._id]);

  const handleBookmark = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      alert('Please login to bookmark posts');
      return;
    }

    try {
      setLoading(prev => ({ ...prev, bookmark: true }));
      
      const response = await fetch(`/api/users/bookmark/${blog._id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setIsBookmarked(data.isBookmarked);
      } else {
        throw new Error('Failed to bookmark post');
      }
    } catch (error) {
      console.error('Error bookmarking post:', error);
      alert('Failed to bookmark post. Please try again.');
    } finally {
      setLoading(prev => ({ ...prev, bookmark: false }));
    }
  }, [user, blog._id]);

  const handleShare = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const shareData = {
      title: blog.title,
      text: blog.excerpt,
      url: `${window.location.origin}/blog/${blog.slug}`
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback to copying to clipboard
        await navigator.clipboard.writeText(shareData.url);
        alert('Link copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing:', error);
      // Fallback to copying to clipboard
      try {
        await navigator.clipboard.writeText(shareData.url);
        alert('Link copied to clipboard!');
      } catch (clipboardError) {
        console.error('Error copying to clipboard:', clipboardError);
        alert('Unable to share. Please copy the URL manually.');
      }
    }
  }, [blog.title, blog.excerpt, blog.slug]);

  const formatDate = useCallback((dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }, []);

  const formatReadTime = useCallback((minutes) => {
    return `${minutes} min read`;
  }, []);

  if (compact) {
    return (
      <Link to={`/blog/${blog.slug}`} className="blog-card blog-card-compact">
        <div className="blog-card-content">
          <div className="blog-meta-compact">
            <span className="blog-category">{blog.category}</span>
            <span className="blog-date">{formatDate(blog.publishedAt)}</span>
          </div>
          <h3 className="blog-title-compact">{blog.title}</h3>
          <div className="blog-stats-compact">
            <span><i className="fas fa-heart"></i> {likeCount}</span>
            <span><i className="fas fa-eye"></i> {blog.views || 0}</span>
            <span><i className="fas fa-clock"></i> {formatReadTime(blog.readTime)}</span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <article className={`blog-card ${blog.isFeatured ? 'featured' : ''}`}>
      {/* Featured Badge */}
      {blog.isFeatured && (
        <div className="featured-badge">
          <i className="fas fa-star"></i>
          Featured
        </div>
      )}

      {/* Featured Image */}
      {blog.featuredImage && (
        <div className="blog-card-image">
          <Link to={`/blog/${blog.slug}`}>
            <img 
              src={blog.featuredImage} 
              alt={blog.title}
              loading="lazy"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </Link>
        </div>
      )}

      <div className="blog-card-content">
        {/* Category and Date */}
        <div className="blog-meta">
          <span className="blog-category">{blog.category}</span>
          <span className="blog-date">{formatDate(blog.publishedAt)}</span>
        </div>

        {/* Title */}
        <h3 className="blog-title">
          <Link to={`/blog/${blog.slug}`}>{blog.title}</Link>
        </h3>

        {/* Excerpt */}
        <p className="blog-excerpt">{blog.excerpt}</p>

        {/* Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="blog-tags">
            {blog.tags.slice(0, 3).map(tag => (
              <span key={tag} className="blog-tag">
                #{tag}
              </span>
            ))}
            {blog.tags.length > 3 && (
              <span className="blog-tag more-tags">
                +{blog.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Author Info */}
        <div className="blog-author">
          <div className="author-info">
            {blog.author?.avatar ? (
              <img 
                src={blog.author.avatar} 
                alt={blog.author.username}
                className="author-avatar"
              />
            ) : (
              <div className="author-avatar-placeholder">
                <i className="fas fa-user"></i>
              </div>
            )}
            <div className="author-details">
              <Link 
                to={`/profile/${blog.author?._id}`} 
                className="author-link"
                onClick={() => console.log('Author link clicked, author._id:', blog.author?._id, 'author:', blog.author)}
              >
                <span className="author-name">
                  {blog.author?.firstName} {blog.author?.lastName}
                </span>
                <span className="author-username">@{blog.author?.username}</span>
              </Link>
            </div>
          </div>
          <div className="author-actions">
            <FollowButton 
              userId={blog.author?._id}
              username={blog.author?.username}
              size="small"
            />
            <div className="reading-time">
              <i className="fas fa-clock"></i>
              {formatReadTime(blog.readTime)}
            </div>
          </div>
        </div>

        {/* Actions */}
        {showActions && (
          <div className="blog-actions">
            <div className="blog-stats">
              <button
                onClick={handleLike}
                disabled={loading.like}
                className={`action-button like-button ${isLiked ? 'active' : ''}`}
                title={isLiked ? 'Unlike' : 'Like'}
              >
                <i className={`fas fa-heart ${loading.like ? 'fa-spin' : ''}`}></i>
                <span>{likeCount}</span>
              </button>

              <span className="stat-item">
                <i className="fas fa-eye"></i>
                <span>{blog.views || 0}</span>
              </span>

              <span className="stat-item">
                <i className="fas fa-comment"></i>
                <span>{blog.commentCount || 0}</span>
              </span>
            </div>

            <div className="blog-action-buttons">
              <button
                onClick={handleBookmark}
                disabled={loading.bookmark}
                className={`action-button bookmark-button ${isBookmarked ? 'active' : ''}`}
                title={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
              >
                <i className={`fas fa-bookmark ${loading.bookmark ? 'fa-spin' : ''}`}></i>
              </button>

              <button
                onClick={handleShare}
                className="action-button share-button"
                title="Share"
              >
                <i className="fas fa-share"></i>
              </button>

              <Link
                to={`/blog/${blog.slug}`}
                className="action-button read-button"
                title="Read more"
              >
                <i className="fas fa-arrow-right"></i>
              </Link>
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

export default BlogCard;
