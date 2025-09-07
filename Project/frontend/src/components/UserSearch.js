import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import FollowButton from './FollowButton';
import './UserSearch.css';

const UserSearch = () => {
  const { isDarkMode } = useTheme();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const searchUsers = useCallback(async (query, pageNum = 1) => {
    if (!query || query.trim().length < 2) {
      setUsers([]);
      setHasMore(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`http://localhost:5000/api/profile/search/users?q=${encodeURIComponent(query)}&page=${pageNum}&limit=10`);
      
      if (response.ok) {
        const data = await response.json();
        if (pageNum === 1) {
          setUsers(data.users);
        } else {
          setUsers(prev => [...prev, ...data.users]);
        }
        setHasMore(data.currentPage < data.totalPages);
      } else {
        throw new Error('Failed to search users');
      }
    } catch (error) {
      console.error('Error searching users:', error);
      setError('Failed to search users. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim()) {
        setPage(1);
        searchUsers(searchQuery, 1);
      } else {
        setUsers([]);
        setHasMore(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, searchUsers]);

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      searchUsers(searchQuery, nextPage);
    }
  };

  return (
    <div className={`user-search-container ${isDarkMode ? 'dark' : 'light'}`}>
      <div className="search-header">
        <h2>Discover Writers</h2>
        <p>Find and follow amazing writers on our platform</p>
      </div>

      <div className="search-input-container">
        <input
          type="text"
          placeholder="Search for users by name, username, or bio..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
        <div className="search-icon">
          <i className="fas fa-search"></i>
        </div>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      {searchQuery.trim() && searchQuery.length < 2 && (
        <div className="info-message">
          Please enter at least 2 characters to search
        </div>
      )}

      {loading && users.length === 0 && (
        <div className="loading-message">
          <i className="fas fa-spinner fa-spin"></i>
          Searching users...
        </div>
      )}

      {users.length > 0 && (
        <div className="users-grid">
          {users.map(userItem => (
            <div key={userItem._id} className="user-card">
              <Link 
                to={`/profile/${userItem._id}`} 
                className="user-card-link"
              >
                <div className="user-avatar">
                  {userItem.avatar ? (
                    <img src={userItem.avatar} alt={userItem.username} />
                  ) : (
                    <div className="avatar-placeholder">
                      {userItem.firstName?.[0]}{userItem.lastName?.[0]}
                    </div>
                  )}
                </div>
                
                <div className="user-info">
                  <h3 className="user-name">
                    {userItem.firstName} {userItem.lastName}
                  </h3>
                  <p className="username">@{userItem.username}</p>
                  {userItem.bio && (
                    <p className="user-bio">{userItem.bio}</p>
                  )}
                </div>
              </Link>
              
              <div className="user-actions">
                <FollowButton 
                  userId={userItem._id}
                  username={userItem.username}
                  size="medium"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {hasMore && (
        <div className="load-more-section">
          <button 
            className="load-more-button"
            onClick={handleLoadMore}
            disabled={loading}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                Loading...
              </>
            ) : (
              'Load More Users'
            )}
          </button>
        </div>
      )}

      {searchQuery && users.length === 0 && !loading && (
        <div className="no-results">
          <i className="fas fa-user-friends"></i>
          <h3>No users found</h3>
          <p>Try adjusting your search terms or browse different keywords.</p>
        </div>
      )}
    </div>
  );
};

export default UserSearch;
