import React, { useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-toastify';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/BlogDetail.css';

// Comments Component
const Comments = ({ blogId, blog }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [replyContent, setReplyContent] = useState('');
  const [editingComment, setEditingComment] = useState(null);
  const [editContent, setEditContent] = useState('');
  
  // Fetch comments
  const { data: commentsData, isLoading: commentsLoading } = useQuery(
    ['comments', blogId],
    () => api.get(`/api/comments/${blogId}`).then(res => res.data),
    { enabled: !!blogId }
  );

  // Add comment mutation
  const addCommentMutation = useMutation(
    (commentData) => api.post(`/api/comments/${blogId}`, commentData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['comments', blogId]);
        setNewComment('');
        setReplyContent('');
        setReplyTo(null);
        toast.success('Comment added successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to add comment');
      }
    }
  );

  // Update comment mutation
  const updateCommentMutation = useMutation(
    ({ commentId, content }) => api.put(`/api/comments/${commentId}`, { content }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['comments', blogId]);
        setEditingComment(null);
        setEditContent('');
        toast.success('Comment updated successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update comment');
      }
    }
  );

  // Delete comment mutation
  const deleteCommentMutation = useMutation(
    (commentId) => api.delete(`/api/comments/${commentId}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['comments', blogId]);
        toast.success('Comment deleted successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete comment');
      }
    }
  );

  // Like comment mutation
  const likeCommentMutation = useMutation(
    (commentId) => api.post(`/api/comments/${commentId}/like`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['comments', blogId]);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to like comment');
      }
    }
  );

  const handleSubmitComment = useCallback((e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to comment');
      return;
    }
    
    const content = replyTo ? replyContent : newComment;
    if (!content.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    addCommentMutation.mutate({
      content: content,
      parentComment: replyTo
    });
  }, [newComment, replyContent, replyTo, user, addCommentMutation]);

  const handleEditComment = useCallback((comment) => {
    setEditingComment(comment._id);
    setEditContent(comment.content);
  }, []);

  const handleUpdateComment = useCallback((e) => {
    e.preventDefault();
    if (!editContent.trim()) {
      toast.error('Please enter comment content');
      return;
    }

    updateCommentMutation.mutate({
      commentId: editingComment,
      content: editContent
    });
  }, [editContent, editingComment, updateCommentMutation]);

  const handleDeleteComment = useCallback((commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      deleteCommentMutation.mutate(commentId);
    }
  }, [deleteCommentMutation]);

  const handleReplyClick = useCallback((commentId) => {
    if (replyTo === commentId) {
      // If clicking reply on the same comment, close the reply form
      setReplyTo(null);
      setReplyContent('');
    } else {
      // Open reply form for this comment and clear any existing content
      setReplyTo(commentId);
      setReplyContent('');
    }
  }, [replyTo]);

  const formatDate = useCallback((dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }, []);

  const CommentItem = ({ comment, isReply = false }) => (
    <div className={`comment-item ${isReply ? 'comment-reply' : ''}`} theme={theme.name}>
      <div className="comment-avatar">
        {comment.author?.avatar ? (
          <img src={comment.author.avatar} alt={comment.author.username} />
        ) : (
          <div className="avatar-placeholder">
            {comment.author?.firstName?.[0] || comment.author?.username?.[0] || 'U'}
          </div>
        )}
      </div>
      
      <div className="comment-content">
        <div className="comment-header">
          <span className="comment-author">
            {comment.author?.firstName} {comment.author?.lastName}
          </span>
          <span className="comment-username">@{comment.author?.username}</span>
          <span className="comment-date">{formatDate(comment.createdAt)}</span>
        </div>
        
        {editingComment === comment._id ? (
          <form onSubmit={handleUpdateComment} className="comment-edit-form">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="comment-edit-textarea"
              rows="3"
              placeholder="Edit your comment..."
            />
            <div className="comment-edit-actions">
              <button type="submit" className="btn btn-primary btn-sm">
                Update
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingComment(null);
                  setEditContent('');
                }}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="comment-text">
              {comment.content}
            </div>
            
            <div className="comment-actions">
              <button
                onClick={() => likeCommentMutation.mutate(comment._id)}
                className={`comment-action-btn ${comment.isLiked ? 'active' : ''}`}
                disabled={!user}
              >
                ❤️ {comment.likeCount || 0}
              </button>
              
              {!isReply && (
                <button
                  onClick={() => handleReplyClick(comment._id)}
                  className="comment-action-btn"
                  disabled={!user}
                >
                  💬 Reply
                </button>
              )}
              
              {user && (user.id === comment.author?._id || user.role === 'admin') && (
                <>
                  <button
                    onClick={() => handleEditComment(comment)}
                    className="comment-action-btn"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDeleteComment(comment._id)}
                    className="comment-action-btn danger"
                  >
                    🗑️ Delete
                  </button>
                  {user.role === 'admin' && user.id !== comment.author?._id && (
                    <span className="admin-badge">Admin Action</span>
                  )}
                </>
              )}
            </div>
          </>
        )}
        
        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="comment-replies">
            {comment.replies.map(reply => (
              <CommentItem key={reply._id} comment={reply} isReply={true} />
            ))}
          </div>
        )}
        
        {/* Reply Form */}
        {replyTo === comment._id && (
          <form onSubmit={handleSubmitComment} className="reply-form">
            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder="Write a reply..."
              rows="3"
              className="reply-textarea"
            />
            <div className="reply-actions">
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={addCommentMutation.isLoading}
              >
                {addCommentMutation.isLoading ? 'Posting...' : 'Post Reply'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReplyTo(null);
                  setReplyContent('');
                }}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  return (
    <div className="comments-section" theme={theme.name}>
      <h3 className="comments-title">
        Comments ({commentsData?.pagination?.total || 0})
      </h3>
      
      {/* Comment Form */}
      {user ? (
        <form onSubmit={handleSubmitComment} className="comment-form">
          <div className="comment-form-header">
            <div className="commenter-avatar">
              {user.avatar ? (
                <img src={user.avatar} alt={user.username} />
              ) : (
                <div className="avatar-placeholder">
                  {user.firstName?.[0] || user.username?.[0] || 'U'}
                </div>
              )}
            </div>
            <span className="commenter-name">
              {user.firstName} {user.lastName}
            </span>
          </div>
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your thoughts on this blog post..."
            rows="4"
            className="comment-textarea"
          />
          <div className="comment-form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={addCommentMutation.isLoading || !newComment.trim()}
            >
              {addCommentMutation.isLoading ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="login-prompt">
          <p>Please <Link to="/login">login</Link> to leave a comment.</p>
        </div>
      )}
      
      {/* Comments List */}
      {commentsLoading ? (
        <div className="comments-loading">Loading comments...</div>
      ) : commentsData?.comments?.length > 0 ? (
        <div className="comments-list">
          {commentsData.comments.map(comment => (
            <CommentItem key={comment._id} comment={comment} />
          ))}
        </div>
      ) : (
        <div className="no-comments">
          <p>No comments yet. Be the first to share your thoughts!</p>
        </div>
      )}
    </div>
  );
};

const BlogDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch blog data
  const { data: blog, isLoading, error } = useQuery(
    ['blog', slug],
    () => api.get(`/api/blogs/${slug}`).then(res => res.data.blog),
    { enabled: !!slug }
  );

  // Like blog mutation
  const likeBlogMutation = useMutation(
    () => api.post(`/api/blogs/${blog._id}/like`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['blog', slug]);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to like blog');
      }
    }
  );

  // Bookmark blog mutation
  const bookmarkBlogMutation = useMutation(
    () => api.post(`/api/users/bookmark/${blog._id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['blog', slug]);
        toast.success('Bookmark updated!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to bookmark blog');
      }
    }
  );

  // Share blog mutation
  const shareBlogMutation = useMutation(
    () => api.post(`/api/blogs/${blog._id}/share`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['blog', slug]);
      }
    }
  );

  const handleShare = useCallback(() => {
    if (navigator.share) {
      navigator.share({
        title: blog.title,
        text: blog.excerpt,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
    shareBlogMutation.mutate();
  }, [blog, shareBlogMutation]);

  const formatDate = useCallback((dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }, []);

  const readingTime = useCallback((content) => {
    const wordsPerMinute = 200;
    const wordCount = content?.split(/\s+/).length || 0;
    return Math.ceil(wordCount / wordsPerMinute);
  }, []);

  if (isLoading) {
    return (
      <div className="blog-detail-loading" theme={theme.name}>
        <div className="container-md">
          <div className="loading-placeholder">
            <div className="loading-title"></div>
            <div className="loading-meta"></div>
            <div className="loading-content"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="blog-detail-error" theme={theme.name}>
        <div className="container-md">
          <div className="error-message">
            <h2>Blog not found</h2>
            <p>The blog post you're looking for doesn't exist or has been removed.</p>
            <button onClick={() => navigate('/')} className="btn btn-primary">
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="blog-detail" theme={theme.name}>
      <div className="container-md">
        {/* Blog Header */}
        <article className="blog-article">
          <header className="blog-header">
            <div className="blog-category">
              <span className="category-badge">{blog.category}</span>
              {blog.isFeatured && <span className="featured-badge">Featured</span>}
            </div>
            
            <h1 className="blog-title">{blog.title}</h1>
            
            {blog.excerpt && (
              <p className="blog-excerpt">{blog.excerpt}</p>
            )}
            
            <div className="blog-meta">
              <div className="author-info">
                <div className="author-avatar">
                  {blog.author?.avatar ? (
                    <img src={blog.author.avatar} alt={blog.author.username} />
                  ) : (
                    <div className="avatar-placeholder">
                      {blog.author?.firstName?.[0] || 'A'}
                    </div>
                  )}
                </div>
                <div className="author-details">
                  <Link 
                    to={`/user/${blog.author?.username}`} 
                    className="author-name"
                  >
                    {blog.author?.firstName} {blog.author?.lastName}
                  </Link>
                  <div className="author-bio">{blog.author?.bio}</div>
                </div>
              </div>
              
              <div className="blog-stats">
                <span className="blog-date">
                  Published {formatDate(blog.publishedAt || blog.createdAt)}
                </span>
                <span className="reading-time">
                  {readingTime(blog.content)} min read
                </span>
                <span className="view-count">{blog.views || 0} views</span>
              </div>
            </div>
            
            <div className="blog-tags">
              {blog.tags?.map(tag => (
                <span key={tag} className="tag-badge">#{tag}</span>
              ))}
            </div>
          </header>
          
          {/* Blog Content */}
          <div className="blog-content">
            {blog.featuredImage && (
              <div className="featured-image">
                <img src={blog.featuredImage} alt={blog.title} />
              </div>
            )}
            
            <div 
              className="blog-text"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />
          </div>
          
          {/* Blog Actions */}
          <div className="blog-actions">
            <div className="action-buttons">
              <button
                onClick={() => user ? likeBlogMutation.mutate() : toast.error('Please login to like')}
                className={`action-btn ${blog.isLiked ? 'active' : ''}`}
                disabled={likeBlogMutation.isLoading}
              >
                ❤️ <span>{blog.likes?.length || 0}</span>
              </button>
              
              <button
                onClick={() => user ? bookmarkBlogMutation.mutate() : toast.error('Please login to bookmark')}
                className={`action-btn ${blog.isBookmarked ? 'active' : ''}`}
                disabled={bookmarkBlogMutation.isLoading}
              >
                🔖 <span>{blog.isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </button>
              
              <button
                onClick={handleShare}
                className="action-btn"
                disabled={shareBlogMutation.isLoading}
              >
                🔗 <span>Share</span>
              </button>
            </div>
            
            {user && user.id === blog.author?._id && (
              <div className="author-actions">
                <Link
                  to={`/blog-editor/${blog.slug}`}
                  className="btn btn-outline"
                >
                  Edit Blog
                </Link>
              </div>
            )}
          </div>
        </article>
        
        {/* Comments Section */}
        <Comments blogId={blog._id} blog={blog} />
        
        {/* Author Info */}
        <div className="author-section">
          <div className="author-card">
            <div className="author-avatar-large">
              {blog.author?.avatar ? (
                <img src={blog.author.avatar} alt={blog.author.username} />
              ) : (
                <div className="avatar-placeholder">
                  {blog.author?.firstName?.[0] || 'A'}
                </div>
              )}
            </div>
            <div className="author-info-detailed">
              <h3>
                <Link to={`/user/${blog.author?.username}`}>
                  {blog.author?.firstName} {blog.author?.lastName}
                </Link>
              </h3>
              <p className="author-bio-full">{blog.author?.bio}</p>
              <div className="author-social">
                <Link
                  to={`/user/${blog.author?.username}`}
                  className="btn btn-outline btn-sm"
                >
                  View Profile
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogDetail;
