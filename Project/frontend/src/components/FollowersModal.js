import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import FollowButton from './FollowButton';
import './FollowersModal.css';

const FollowersModal = ({ userId, type, onClose, canRemove, onRemoveFollower }) => {
  const { isDarkMode } = useTheme();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, type]);

  const fetchUsers = async (pageNum = 1) => {
    try {
      setLoading(true);
      setError('');
      
      const endpoint = type === 'followers' ? 'followers' : 'following';
      console.log('Fetching', endpoint, 'for userId:', userId, 'page:', pageNum);
      
      const response = await fetch(`http://localhost:5000/api/follow/${endpoint}/${userId}?page=${pageNum}&limit=20`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Received data:', data);
        if (pageNum === 1) {
          setUsers(data[type] || []);
        } else {
          setUsers(prev => [...prev, ...(data[type] || [])]);
        }
        setHasMore(data.currentPage < data.totalPages);
      } else {
        console.error('Failed to fetch users:', response.status, response.statusText);
        setError('Failed to load users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveUser = async (userToRemove) => {
    if (!canRemove || !onRemoveFollower) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to remove ${userToRemove.username} from your followers?`
    );
    
    if (confirmed) {
      await onRemoveFollower(userToRemove._id);
      // Remove from local state
      setUsers(prev => prev.filter(u => u._id !== userToRemove._id));
    }
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchUsers(nextPage);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className={`followers-modal ${isDarkMode ? 'dark' : 'light'}`}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>
            {type === 'followers' ? 'Followers' : 'Following'}
            {users.length > 0 && ` (${users.length})`}
          </h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="modal-content">
          {loading && users.length === 0 ? (
            <div className="loading">Loading...</div>
          ) : error ? (
            <div className="error">{error}</div>
          ) : users.length === 0 ? (
            <div className="empty-state">
              {type === 'followers' ? 'No followers yet' : 'Not following anyone yet'}
            </div>
          ) : (
            <>
              <div className="users-list">
                {users.map(userItem => (
                  <div key={userItem._id} className="user-item">
                    <div className="user-info">
                      <Link 
                        to={`/profile/${userItem._id}`} 
                        className="user-link"
                        onClick={onClose}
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
                        <div className="user-details">
                          <div className="user-name">
                            {userItem.firstName} {userItem.lastName}
                          </div>
                          <div className="username">@{userItem.username}</div>
                          {userItem.bio && (
                            <div className="user-bio">{userItem.bio}</div>
                          )}
                        </div>
                      </Link>
                    </div>
                    
                    <div className="user-actions">
                      {canRemove && type === 'followers' ? (
                        <button 
                          className="remove-button"
                          onClick={() => handleRemoveUser(userItem)}
                        >
                          Remove
                        </button>
                      ) : (
                        <FollowButton 
                          userId={userItem._id}
                          username={userItem.username}
                          size="small"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {hasMore && (
                <div className="load-more-section">
                  <button 
                    className="load-more-button" 
                    onClick={loadMore}
                    disabled={loading}
                  >
                    {loading ? 'Loading...' : 'Load More'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FollowersModal;
