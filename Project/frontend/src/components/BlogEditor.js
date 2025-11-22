import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import '../styles/BlogEditor.css';
import { useAuth } from '../context/AuthContext';
import RoleGuard from './auth/RoleGuard';
import PlagiarismChecker from './PlagiarismChecker';
import { FiEdit3 } from 'react-icons/fi';

const BlogEditor = () => {
  const navigate = useNavigate();
  const { slug } = useParams();
  const isEditing = !!slug;

  const [blog, setBlog] = useState({
    title: '',
    content: '',
    excerpt: '',
    category: '',
    tags: [],
    featuredImage: '',
    metaTitle: '',
    metaDescription: '',
    readTime: 0,
    isFeatured: false,
    status: 'draft'
  });

  const [newTag, setNewTag] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState('');
  const [errors, setErrors] = useState({});
  const [scheduledDate, setScheduledDate] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [categories, setCategories] = useState([]);
  const [popularTags, setPopularTags] = useState([]);
  const [plagiarismResult, setPlagiarismResult] = useState(null);
  const [isCheckingPlagiarism, setIsCheckingPlagiarism] = useState(false);
  const [autoCheckEnabled, setAutoCheckEnabled] = useState(true);

  // Quill modules for rich text editing
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'script': 'sub'}, { 'script': 'super' }],
      ['blockquote', 'code-block'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link', 'image', 'video'],
      ['clean']
    ]
  };

  const formats = [
    'header', 'bold', 'italic', 'underline', 'strike',
    'color', 'background', 'script', 'blockquote', 'code-block',
    'list', 'bullet', 'indent', 'align', 'link', 'image', 'video'
  ];

  // Load blog data if editing
  useEffect(() => {
    if (isEditing) {
      loadBlog();
    }
    loadCategories();
    loadPopularTags();
  }, [isEditing, slug]);

  // Calculate word count and reading time
  useEffect(() => {
    const plainText = blog.content.replace(/<[^>]*>/g, '');
    const words = plainText.trim().split(/\s+/).filter(word => word.length > 0);
    const count = words.length;
    setWordCount(count);
    
    // Calculate reading time (average 200 words per minute)
    const readTime = Math.ceil(count / 200);
    setBlog(prev => ({ ...prev, readTime: readTime || 1 }));
  }, [blog.content]);

  const loadBlog = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/blogs/${slug}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setBlog(data.blog);
        setImagePreview(data.blog.featuredImage || '');
      } else {
        throw new Error('Failed to load blog');
      }
    } catch (error) {
      console.error('Error loading blog:', error);
      setErrors({ general: 'Failed to load blog for editing' });
    } finally {
      setLoading(false);
    }
  }, [slug]);

  const loadCategories = useCallback(async () => {
    try {
      console.log('Loading categories...');
      const response = await fetch('/api/blogs/categories');
      if (response.ok) {
        const data = await response.json();
        console.log('Categories loaded:', data.categories);
        setCategories(data.categories || []);
      } else {
        console.error('Failed to load categories:', response.status);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }, []);

  const checkPlagiarism = useCallback(async () => {
    if (!blog.content || blog.content.length < 100 || !blog.title) {
      return;
    }

    try {
      setIsCheckingPlagiarism(true);
      setPlagiarismResult(null);
      
      const response = await fetch('/api/plagiarism/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          content: blog.content,
          title: blog.title,
          blogId: isEditing ? blog._id : null
        })
      });

      if (response.ok) {
        const data = await response.json();
        setPlagiarismResult(data.plagiarismCheck);
      } else {
        const error = await response.json();
        console.error('Plagiarism check failed:', error);
        alert('Plagiarism check failed. Please try again or contact support if the issue persists.');
      }
    } catch (error) {
      console.error('Error checking plagiarism:', error);
      alert('Network error during plagiarism check. Please check your connection and try again.');
    } finally {
      setIsCheckingPlagiarism(false);
    }
  }, [blog.content, blog.title, blog._id, isEditing]);

  const loadPopularTags = useCallback(async () => {
    try {
      console.log('Loading popular tags...');
      const response = await fetch('/api/blogs/tags');
      if (response.ok) {
        const data = await response.json();
        console.log('Popular tags loaded:', data.tags);
        setPopularTags(data.tags?.slice(0, 20) || []);
      } else {
        console.error('Failed to load popular tags:', response.status);
      }
    } catch (error) {
      console.error('Error loading tags:', error);
    }
  }, []);

  const handleInputChange = useCallback((field, value) => {
    setBlog(prev => ({ ...prev, [field]: value }));
    
    // Clear specific error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  }, [errors]);

  const handleImageUpload = useCallback(async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type and size
    if (!file.type.startsWith('image/')) {
      setErrors(prev => ({ ...prev, featuredImage: 'Please select a valid image file' }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setErrors(prev => ({ ...prev, featuredImage: 'Image size should be less than 5MB' }));
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('/api/upload/image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        setBlog(prev => ({ ...prev, featuredImage: data.imageUrl }));
        setImagePreview(data.imageUrl);
        setErrors(prev => ({ ...prev, featuredImage: '' }));
      } else {
        throw new Error('Image upload failed');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      setErrors(prev => ({ ...prev, featuredImage: 'Failed to upload image' }));
    }
  }, []);

  const addTag = useCallback(() => {
    const tag = newTag.trim();
    if (tag && !blog.tags.includes(tag)) {
      setBlog(prev => ({ 
        ...prev, 
        tags: [...prev.tags, tag] 
      }));
      setNewTag('');
    }
  }, [newTag, blog.tags]);

  const removeTag = useCallback((tagToRemove) => {
    setBlog(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  }, []);

  const validateForm = useCallback(() => {
    console.log('validateForm called');
    const newErrors = {};

    if (!blog.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (blog.title.length > 100) {
      newErrors.title = 'Title should be less than 100 characters';
    }

    if (!blog.content.trim()) {
      newErrors.content = 'Content is required';
    } else if (blog.content.length < 100) {
      newErrors.content = 'Content should be at least 100 characters';
    }

    if (!blog.excerpt.trim()) {
      newErrors.excerpt = 'Excerpt is required';
    } else if (blog.excerpt.length > 200) {
      newErrors.excerpt = 'Excerpt should be less than 200 characters';
    }

    if (!blog.category.trim()) {
      newErrors.category = 'Category is required';
    }

    if (blog.tags.length === 0) {
      newErrors.tags = 'At least one tag is required';
    }

    if (blog.metaDescription && blog.metaDescription.length > 160) {
      newErrors.metaDescription = 'Meta description should be less than 160 characters';
    }

    console.log('Validation errors:', newErrors);
    setErrors(newErrors);
    const isValid = Object.keys(newErrors).length === 0;
    console.log('Form is valid:', isValid);
    return isValid;
  }, [blog]);

  const handleSubmit = useCallback(async (status = 'draft', scheduled = false) => {
    console.log('handleSubmit called with status:', status, 'scheduled:', scheduled);
    console.log('Current blog data:', blog);
    
    if (!validateForm()) {
      console.log('Form validation failed');
      return;
    }

    // Check for plagiarism before submitting for publication
    if (status === 'published' || status === 'pending') {
      // Block if high plagiarism detected
      if (plagiarismResult && plagiarismResult.isPlagiarized) {
        alert('Cannot submit: High plagiarism detected (>60%). Please rewrite your content with original ideas.');
        return;
      }

      // If currently checking plagiarism, wait for it to complete
      if (isCheckingPlagiarism) {
        alert('Plagiarism check is in progress. Please wait for it to complete before publishing.');
        return;
      }

      // If no plagiarism check performed yet, offer to check now
      if (!plagiarismResult && blog.content.length >= 100) {
        alert('Please click the "Check Plagiarism" button first, then try publishing again.');
        return;
      }
    }

    console.log('Form validation passed, making API call...');
    try {
      setSubmitLoading(true);
      const endpoint = isEditing ? `/api/blogs/${slug}` : '/api/blogs';
      const method = isEditing ? 'PUT' : 'POST';
      console.log('API endpoint:', endpoint, 'method:', method);

      const submitData = {
        ...blog,
        status: status === 'published' ? 'pending' : status, // Change published to pending for approval
        ...(scheduled && scheduledDate && { scheduledAt: scheduledDate })
      };

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(submitData)
      });

      if (response.ok) {
        const data = await response.json();
        
        // Show plagiarism info if available
        if (data.plagiarismCheck) {
          const score = data.plagiarismCheck.score || data.plagiarismCheck.overallScore || 0;
          console.log('Plagiarism check result:', score);
        }
        
        if (scheduled) {
          alert('Blog scheduled successfully!');
        } else if (status === 'published') {
          alert('Blog submitted for approval! It will be published after admin review.');
        } else {
          alert('Blog saved as draft!');
        }
        
        navigate(`/blog/${data.blog.slug}`);
      } else {
        const data = await response.json();
        setErrors({ general: data.message || 'Failed to save blog' });
      }
    } catch (error) {
      console.error('Error saving blog:', error);
      setErrors({ general: 'Network error. Please try again.' });
    } finally {
      setSubmitLoading(false);
    }
  }, [blog, isEditing, slug, validateForm, scheduledDate, navigate]);

  const handleSchedule = useCallback(async () => {
    if (!scheduledDate) {
      setErrors({ scheduledDate: 'Please select a date and time for scheduling' });
      return;
    }

    if (new Date(scheduledDate) <= new Date()) {
      setErrors({ scheduledDate: 'Scheduled time must be in the future' });
      return;
    }

    await handleSubmit('draft', true);
  }, [scheduledDate, handleSubmit]);

  if (loading) {
    return (
      <div className="blog-editor-loading">
        <div className="spinner"></div>
        <p>Loading blog editor...</p>
      </div>
    );
  }

  return (
    <RoleGuard 
      requiredRole="user" 
      action="create and edit blog posts"
      icon={<FiEdit3 />}
    >
      <div className="blog-editor">
        <div className="blog-editor-header">
          <h1>{isEditing ? 'Edit Blog Post' : 'Create New Blog Post'}</h1>
          <div className="blog-editor-stats">
            <span>Words: {wordCount}</span>
            <span>Reading time: {blog.readTime} min</span>
          </div>
        </div>

      {errors.general && (
        <div className="error-message general-error">
          {errors.general}
        </div>
      )}

      {/* Plagiarism Checker */}
      <PlagiarismChecker 
        result={plagiarismResult}
        isChecking={isCheckingPlagiarism}
        onCheck={checkPlagiarism}
      />

      <form className="blog-editor-form" onSubmit={(e) => e.preventDefault()}>
        {/* Basic Information */}
        <div className="form-section">
          <h3>Basic Information</h3>
          
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              value={blog.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Enter blog title..."
              className={errors.title ? 'error' : ''}
            />
            {errors.title && <span className="error-text">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="excerpt">Excerpt *</label>
            <textarea
              id="excerpt"
              value={blog.excerpt}
              onChange={(e) => handleInputChange('excerpt', e.target.value)}
              placeholder="Brief description of your blog post..."
              rows="3"
              className={errors.excerpt ? 'error' : ''}
            />
            {errors.excerpt && <span className="error-text">{errors.excerpt}</span>}
            <small>{blog.excerpt.length}/200 characters</small>
          </div>

          <div className="form-group">
            <label htmlFor="content">Content *</label>
            <ReactQuill
              value={blog.content}
              onChange={(value) => handleInputChange('content', value)}
              modules={modules}
              formats={formats}
              placeholder="Write your blog content here..."
              className={errors.content ? 'error' : ''}
            />
            {errors.content && <span className="error-text">{errors.content}</span>}
          </div>
        </div>

        {/* Featured Image */}
        <div className="form-section">
          <h3>Featured Image</h3>
          
          <div className="form-group">
            <label htmlFor="featuredImage">Upload Image</label>
            <input
              type="file"
              id="featuredImage"
              accept="image/*"
              onChange={handleImageUpload}
              className={errors.featuredImage ? 'error' : ''}
            />
            {errors.featuredImage && <span className="error-text">{errors.featuredImage}</span>}
            
            {imagePreview && (
              <div className="image-preview">
                <img src={imagePreview} alt="Featured" />
                <button 
                  type="button" 
                  onClick={() => {
                    setBlog(prev => ({ ...prev, featuredImage: '' }));
                    setImagePreview('');
                  }}
                  className="remove-image-btn"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Category and Tags */}
        <div className="form-section">
          <h3>Classification</h3>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                value={blog.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                className={errors.category ? 'error' : ''}
              >
                <option value="">Select a category</option>
                {/* Default categories */}
                <option value="technology">Technology</option>
                <option value="lifestyle">Lifestyle</option>
                <option value="travel">Travel</option>
                <option value="food">Food</option>
                <option value="health">Health</option>
                <option value="business">Business</option>
                <option value="education">Education</option>
                <option value="entertainment">Entertainment</option>
                {/* Dynamic categories from database */}
                {categories.filter(cat => !['technology', 'lifestyle', 'travel', 'food', 'health', 'business', 'education', 'entertainment'].includes(cat.toLowerCase())).map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
                <option value="other">Other</option>
              </select>
              {errors.category && <span className="error-text">{errors.category}</span>}
            </div>

            <div className="form-group">
              <label>Tags *</label>
              <div className="tags-input">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="Add a tag and press Enter"
                />
                <button type="button" onClick={addTag}>Add</button>
              </div>
              
              {popularTags.length > 0 && (
                <div className="popular-tags">
                  <small>Popular tags:</small>
                  {popularTags.map(tag => (
                    <button
                      key={tag}
                      type="button"
                      className="popular-tag"
                      onClick={() => {
                        if (!blog.tags.includes(tag)) {
                          setBlog(prev => ({ ...prev, tags: [...prev.tags, tag] }));
                        }
                      }}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
              
              <div className="current-tags">
                {blog.tags.map(tag => (
                  <span key={tag} className="tag">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)}>×</button>
                  </span>
                ))}
              </div>
              {errors.tags && <span className="error-text">{errors.tags}</span>}
            </div>
          </div>
        </div>

        {/* SEO Settings */}
        <div className="form-section">
          <h3>SEO Settings</h3>
          
          <div className="form-group">
            <label htmlFor="metaTitle">Meta Title</label>
            <input
              type="text"
              id="metaTitle"
              value={blog.metaTitle}
              onChange={(e) => handleInputChange('metaTitle', e.target.value)}
              placeholder="SEO title (defaults to blog title)"
            />
          </div>

          <div className="form-group">
            <label htmlFor="metaDescription">Meta Description</label>
            <textarea
              id="metaDescription"
              value={blog.metaDescription}
              onChange={(e) => handleInputChange('metaDescription', e.target.value)}
              placeholder="SEO description (defaults to excerpt)"
              rows="2"
              className={errors.metaDescription ? 'error' : ''}
            />
            {errors.metaDescription && <span className="error-text">{errors.metaDescription}</span>}
            <small>{blog.metaDescription.length}/160 characters</small>
          </div>
        </div>

        {/* Publishing Options */}
        <div className="form-section">
          <h3>Publishing Options</h3>
          
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={blog.isFeatured}
                onChange={(e) => handleInputChange('isFeatured', e.target.checked)}
              />
              Mark as featured post
            </label>
          </div>

          <div className="form-group">
            <label htmlFor="scheduledDate">Schedule for Later</label>
            <input
              type="datetime-local"
              id="scheduledDate"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              min={new Date().toISOString().slice(0, 16)}
              className={errors.scheduledDate ? 'error' : ''}
            />
            {errors.scheduledDate && <span className="error-text">{errors.scheduledDate}</span>}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/admin/blogs')}
            className="btn btn-secondary"
            disabled={submitLoading}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={checkPlagiarism}
            className="btn btn-info"
            disabled={isCheckingPlagiarism || submitLoading || !blog.content || blog.content.length < 100}
            style={{ 
              background: plagiarismResult && !plagiarismResult.isPlagiarized ? '#28a745' : '#17a2b8',
              color: 'white'
            }}
          >
            {isCheckingPlagiarism ? 'Checking...' : plagiarismResult ? '✓ Re-check Plagiarism' : 'Check Plagiarism'}
          </button>
          
          <button
            type="button"
            onClick={() => handleSubmit('draft')}
            className="btn btn-outline"
            disabled={submitLoading}
          >
            {submitLoading ? 'Saving...' : 'Save as Draft'}
          </button>

          {scheduledDate && (
            <button
              type="button"
              onClick={handleSchedule}
              className="btn btn-warning"
              disabled={submitLoading}
            >
              {submitLoading ? 'Scheduling...' : 'Schedule'}
            </button>
          )}
          
          <button
            type="button"
            onClick={() => {
              console.log('Publish button clicked');
              handleSubmit('published');
            }}
            className="btn btn-primary"
            disabled={submitLoading || (plagiarismResult && plagiarismResult.isPlagiarized)}
          >
            {submitLoading ? 'Publishing...' : isEditing ? 'Update & Publish' : 'Publish'}
          </button>
        </div>
      </form>
    </div>
    </RoleGuard>
  );
};

export default BlogEditor;
