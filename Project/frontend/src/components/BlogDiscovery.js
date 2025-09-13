import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import BlogCard from './BlogCard';
import WriterCard from './WriterCard';
import '../styles/BlogDiscovery.css';

const BlogDiscovery = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State for tab selection
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'blogs');

  // State for search and filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedTags, setSelectedTags] = useState(
    searchParams.get('tags') ? searchParams.get('tags').split(',') : []
  );
  const [selectedAuthor, setSelectedAuthor] = useState(searchParams.get('author') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'latest');
  const [readTimeFilter, setReadTimeFilter] = useState({
    min: searchParams.get('minRead') || '',
    max: searchParams.get('maxRead') || ''
  });
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(
    searchParams.get('featured') === 'true'
  );

  // State for results and UI
  const [blogs, setBlogs] = useState([]);
  const [writers, setWriters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalResults, setTotalResults] = useState(0);

  // State for filter options
  const [categories, setCategories] = useState([]);
  const [popularTags, setPopularTags] = useState([]);
  const [suggestions, setSuggestions] = useState({
    titles: [],
    tags: [],
    authors: []
  });
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Debounced search query
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Load initial data
  useEffect(() => {
    console.log('🚀 Initial load useEffect, activeTab:', activeTab);
    loadCategories();
    loadPopularTags();
    if (activeTab === 'writers') {
      console.log('🎯 Initial load calling searchWriters for writers tab');
      searchWriters(true);
    }
  }, []);

  // Switch tabs
  useEffect(() => {
    console.log('🔄 Tab switch useEffect, activeTab:', activeTab);
    if (activeTab === 'blogs') {
      searchBlogs(true);
    } else if (activeTab === 'writers') {
      console.log('🎯 Tab switch calling searchWriters for writers tab');
      searchWriters(true);
    }
  }, [activeTab]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    
    if (searchQuery) params.set('search', searchQuery);
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedTags.length > 0) params.set('tags', selectedTags.join(','));
    if (selectedAuthor) params.set('author', selectedAuthor);
    if (sortBy !== 'latest') params.set('sortBy', sortBy);
    if (readTimeFilter.min) params.set('minRead', readTimeFilter.min);
    if (readTimeFilter.max) params.set('maxRead', readTimeFilter.max);
    if (showFeaturedOnly) params.set('featured', 'true');

    setSearchParams(params);
  }, [
    searchQuery, selectedCategory, selectedTags, selectedAuthor, 
    sortBy, readTimeFilter, showFeaturedOnly, setSearchParams
  ]);

  // Load search suggestions
  useEffect(() => {
    if (debouncedSearchQuery && debouncedSearchQuery.length >= 2) {
      loadSuggestions(debouncedSearchQuery);
    } else {
      setSuggestions({ titles: [], tags: [], authors: [] });
    }
  }, [debouncedSearchQuery]);

  const loadCategories = useCallback(async () => {
    try {
      const response = await fetch('/api/blogs/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categoryStats || []);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }, []);

  const loadPopularTags = useCallback(async () => {
    try {
      const response = await fetch('/api/blogs/tags');
      if (response.ok) {
        const data = await response.json();
        setPopularTags(data.tagStats || []);
      }
    } catch (error) {
      console.error('Error loading tags:', error);
    }
  }, []);

  const loadSuggestions = useCallback(async (query) => {
    try {
      const response = await fetch(`/api/blogs/search/suggestions?q=${encodeURIComponent(query)}`);
      if (response.ok) {
        const data = await response.json();
        setSuggestions(data.suggestions || { titles: [], tags: [], authors: [] });
      }
    } catch (error) {
      console.error('Error loading suggestions:', error);
    }
  }, []);

  const searchBlogs = useCallback(async (reset = false) => {
    try {
      setLoading(true);
      setError('');

      const params = new URLSearchParams();
      if (debouncedSearchQuery) params.set('search', debouncedSearchQuery);
      if (selectedCategory) params.set('category', selectedCategory);
      if (selectedTags.length > 0) params.set('tag', selectedTags.join(','));
      if (selectedAuthor) params.set('author', selectedAuthor);
      if (sortBy) params.set('sortBy', sortBy);
      if (readTimeFilter.min) params.set('minReadTime', readTimeFilter.min);
      if (readTimeFilter.max) params.set('maxReadTime', readTimeFilter.max);
      if (showFeaturedOnly) params.set('featured', 'true');
      
      const currentPage = reset ? 1 : page;
      params.set('page', currentPage);
      params.set('limit', '12');

      const response = await fetch(`/api/blogs?${params.toString()}`);
      
      if (response.ok) {
        const data = await response.json();
        
        if (reset) {
          setBlogs(data.blogs);
          setPage(1);
        } else {
          setBlogs(prev => [...prev, ...data.blogs]);
        }
        
        setTotalResults(data.pagination.total);
        setHasMore(data.pagination.hasNext);
        
        if (!reset) {
          setPage(currentPage + 1);
        }
      } else {
        throw new Error('Failed to fetch blogs');
      }
    } catch (error) {
      console.error('Error searching blogs:', error);
      setError('Failed to load blogs. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearchQuery, selectedCategory, selectedTags, selectedAuthor,
    sortBy, readTimeFilter, showFeaturedOnly, page
  ]);

  const searchWriters = useCallback(async (reset = false) => {
    console.log('🔍 searchWriters called with reset:', reset, 'debouncedSearchQuery:', debouncedSearchQuery);
    try {
      setLoading(true);
      setError('');

      const params = new URLSearchParams();
      if (debouncedSearchQuery) params.set('search', debouncedSearchQuery);
      
      const currentPage = reset ? 1 : page;
      params.set('page', currentPage);
      params.set('limit', '12');

      const url = `/api/users/writers?${params.toString()}`;
      console.log('📡 Fetching writers from:', url);

      const response = await fetch(url);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Writers data received:', data.writers?.length, 'writers'); // Debug log
        
        if (reset) {
          setWriters(data.writers || []);
          setPage(1);
        } else {
          setWriters(prev => [...prev, ...(data.writers || [])]);
        }
        
        setTotalResults(data.pagination.total);
        setHasMore(data.pagination.hasNext);
        
        if (!reset) {
          setPage(currentPage + 1);
        }
      } else {
        throw new Error('Failed to fetch writers');
      }
    } catch (error) {
      console.error('Error searching writers:', error);
      setError('Failed to load writers. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearchQuery, page]);

  const handleTagToggle = useCallback((tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  }, []);

  const handleSuggestionClick = useCallback((suggestion, type) => {
    switch (type) {
      case 'title':
        navigate(`/blog/${suggestion.slug}`);
        break;
      case 'tag':
        if (!selectedTags.includes(suggestion)) {
          setSelectedTags(prev => [...prev, suggestion]);
        }
        setSearchQuery('');
        break;
      case 'author':
        setSelectedAuthor(suggestion.username);
        setSearchQuery('');
        break;
      default:
        break;
    }
    setShowSuggestions(false);
  }, [selectedTags, navigate]);

  const clearAllFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedTags([]);
    setSelectedAuthor('');
    setSortBy('latest');
    setReadTimeFilter({ min: '', max: '' });
    setShowFeaturedOnly(false);
  }, []);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      if (activeTab === 'blogs') {
        searchBlogs(false);
      } else if (activeTab === 'writers') {
        searchWriters(false);
      }
    }
  }, [loading, hasMore, activeTab, searchBlogs, searchWriters]);

  // Search when filters change (including initial load)
  useEffect(() => {
    console.log('🔍 Filters change useEffect triggered', {
      activeTab,
      debouncedSearchQuery,
      selectedCategory,
      selectedTags
    });
    setPage(1);
    if (activeTab === 'blogs') {
      searchBlogs(true);
    } else if (activeTab === 'writers') {
      console.log('🎯 Filters change calling searchWriters for writers tab');
      // Always load writers when on writers tab (with or without search)
      searchWriters(true);
    }
  }, [
    activeTab, debouncedSearchQuery, selectedCategory, selectedTags, selectedAuthor,
    sortBy, readTimeFilter, showFeaturedOnly, searchBlogs, searchWriters
  ]);

  // Count active filters
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchQuery) count++;
    if (selectedCategory) count++;
    if (selectedTags.length > 0) count++;
    if (selectedAuthor) count++;
    if (sortBy !== 'latest') count++;
    if (readTimeFilter.min || readTimeFilter.max) count++;
    if (showFeaturedOnly) count++;
    return count;
  }, [searchQuery, selectedCategory, selectedTags, selectedAuthor, sortBy, readTimeFilter, showFeaturedOnly]);

  return (
    <div className="blog-discovery">
      <div className="discovery-header">
        <h1>Discover</h1>
        <p>Find articles and writers that match your interests</p>
        
        {/* Tab Navigation */}
        <div className="tab-navigation">
          <button
            className={`tab-button ${activeTab === 'blogs' ? 'active' : ''}`}
            onClick={() => setActiveTab('blogs')}
          >
            <i className="fas fa-newspaper"></i>
            Articles
          </button>
          <button
            className={`tab-button ${activeTab === 'writers' ? 'active' : ''}`}
            onClick={() => setActiveTab('writers')}
          >
            <i className="fas fa-users"></i>
            Writers
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="discovery-filters">
        {/* Search Bar */}
        <div className="search-section">
          <div className="search-container">
            <div className="search-input-wrapper">
              <input
                type="text"
                placeholder="Search blogs, authors, topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="search-input"
              />
              <button className="search-button">
                <i className="fas fa-search"></i>
              </button>
            </div>

            {/* Search Suggestions */}
            {showSuggestions && (suggestions.titles.length > 0 || suggestions.tags.length > 0 || suggestions.authors.length > 0) && (
              <div className="search-suggestions">
                {suggestions.titles.length > 0 && (
                  <div className="suggestion-group">
                    <h4>Articles</h4>
                    {suggestions.titles.map(title => (
                      <button
                        key={title._id}
                        className="suggestion-item"
                        onClick={() => handleSuggestionClick(title, 'title')}
                      >
                        <i className="fas fa-file-alt"></i>
                        {title.title}
                      </button>
                    ))}
                  </div>
                )}

                {suggestions.tags.length > 0 && (
                  <div className="suggestion-group">
                    <h4>Tags</h4>
                    {suggestions.tags.map(tag => (
                      <button
                        key={tag}
                        className="suggestion-item"
                        onClick={() => handleSuggestionClick(tag, 'tag')}
                      >
                        <i className="fas fa-tag"></i>
                        {tag}
                      </button>
                    ))}
                  </div>
                )}

                {suggestions.authors.length > 0 && (
                  <div className="suggestion-group">
                    <h4>Authors</h4>
                    {suggestions.authors.map(author => (
                      <button
                        key={author._id}
                        className="suggestion-item"
                        onClick={() => handleSuggestionClick(author, 'author')}
                      >
                        <i className="fas fa-user"></i>
                        {author.firstName} {author.lastName} (@{author.username})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Filter Controls */}
        <div className="filter-controls">
          <div className="filter-row">
            {/* Category Filter */}
            <div className="filter-group">
              <label>Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>
                    {cat._id} ({cat.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Filter */}
            <div className="filter-group">
              <label>Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="latest">Latest</option>
                <option value="popular">Most Popular</option>
                <option value="trending">Trending</option>
                <option value="oldest">Oldest</option>
                <option value="title">Title A-Z</option>
                <option value="readTime">Reading Time</option>
              </select>
            </div>

            {/* Reading Time Filter */}
            <div className="filter-group">
              <label>Reading Time (min)</label>
              <div className="range-inputs">
                <input
                  type="number"
                  placeholder="Min"
                  value={readTimeFilter.min}
                  onChange={(e) => setReadTimeFilter(prev => ({ ...prev, min: e.target.value }))}
                  min="1"
                />
                <span>to</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={readTimeFilter.max}
                  onChange={(e) => setReadTimeFilter(prev => ({ ...prev, max: e.target.value }))}
                  min="1"
                />
              </div>
            </div>

            {/* Featured Filter */}
            <div className="filter-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={showFeaturedOnly}
                  onChange={(e) => setShowFeaturedOnly(e.target.checked)}
                />
                Featured Only
              </label>
            </div>
          </div>

          {/* Active Filters Display */}
          {activeFiltersCount > 0 && (
            <div className="active-filters">
              <div className="filter-summary">
                <span>{activeFiltersCount} filter{activeFiltersCount > 1 ? 's' : ''} active</span>
                <button onClick={clearAllFilters} className="clear-filters">
                  Clear All
                </button>
              </div>

              <div className="filter-tags">
                {searchQuery && (
                  <span className="filter-tag">
                    Search: "{searchQuery}"
                    <button onClick={() => setSearchQuery('')}>×</button>
                  </span>
                )}
                {selectedCategory && (
                  <span className="filter-tag">
                    Category: {selectedCategory}
                    <button onClick={() => setSelectedCategory('')}>×</button>
                  </span>
                )}
                {selectedAuthor && (
                  <span className="filter-tag">
                    Author: {selectedAuthor}
                    <button onClick={() => setSelectedAuthor('')}>×</button>
                  </span>
                )}
                {selectedTags.map(tag => (
                  <span key={tag} className="filter-tag">
                    Tag: {tag}
                    <button onClick={() => handleTagToggle(tag)}>×</button>
                  </span>
                ))}
                {showFeaturedOnly && (
                  <span className="filter-tag">
                    Featured Posts
                    <button onClick={() => setShowFeaturedOnly(false)}>×</button>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Popular Tags */}
        {popularTags.length > 0 && (
          <div className="popular-tags-section">
            <h3>Popular Tags</h3>
            <div className="tag-cloud">
              {popularTags.slice(0, 20).map(tag => (
                <button
                  key={tag._id}
                  className={`tag-button ${selectedTags.includes(tag._id) ? 'active' : ''}`}
                  onClick={() => handleTagToggle(tag._id)}
                  style={{
                    fontSize: `${Math.min(1.2, 0.8 + (tag.count / Math.max(...popularTags.map(t => t.count))) * 0.4)}rem`
                  }}
                >
                  {tag._id} ({tag.count})
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="discovery-results">
        {/* Results Header */}
        <div className="results-header">
          <h2>
            {totalResults > 0 ? (
              <>Found {totalResults} article{totalResults !== 1 ? 's' : ''}</>
            ) : loading ? (
              'Searching...'
            ) : (
              'No articles found'
            )}
          </h2>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            {error}
            <button onClick={() => searchBlogs(true)}>Try Again</button>
          </div>
        )}

        {/* Content Grid */}
        {activeTab === 'blogs' && blogs.length > 0 && (
          <div className="blog-grid">
            {blogs.map(blog => (
              <BlogCard key={blog._id} blog={blog} />
            ))}
          </div>
        )}

        {activeTab === 'writers' && writers.length > 0 && (
          <div className="writers-grid">
            {writers.map(writer => (
              <WriterCard key={writer._id} writer={writer} />
            ))}
          </div>
        )}

        {/* Load More */}
        {hasMore && ((activeTab === 'blogs' && blogs.length > 0) || (activeTab === 'writers' && writers.length > 0)) && (
          <div className="load-more-section">
            <button
              onClick={loadMore}
              disabled={loading}
              className="load-more-button"
            >
              {loading ? 'Loading...' : `Load More ${activeTab === 'blogs' ? 'Articles' : 'Writers'}`}
            </button>
          </div>
        )}

        {/* No Results */}
        {!loading && ((activeTab === 'blogs' && blogs.length === 0) || (activeTab === 'writers' && writers.length === 0)) && !error && (
          <div className="no-results">
            <i className="fas fa-search"></i>
            <h3>No {activeTab === 'blogs' ? 'articles' : 'writers'} found</h3>
            <p>Try adjusting your search criteria{activeTab === 'blogs' ? ' or browse our categories' : ''}.</p>
            <button onClick={clearAllFilters} className="btn btn-primary">
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogDiscovery;
