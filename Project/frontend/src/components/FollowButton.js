import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './FollowButton.css';

const FollowButton = ({ userId, username, onFollowChange, size = 'medium' }) => {
  const { user, token } = useAuth();
  const { isDarkMode } = useTheme();
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && token && userId && userId !== user.id) {
      checkFollowStatus();
    }
  }, [userId, user, token]);

  const checkFollowStatus = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/follow/status/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setIsFollowing(data.isFollowing);
      }
    } catch (error) {
      console.error('Error checking follow status:', error);
    }
  };

  const handleFollowToggle = async () => {
    if (!user || !token) {
      alert('Please login to follow users');
      return;
    }

    if (userId === user.id) {
      return; // Can't follow yourself
    }

    setLoading(true);
    try {
      const endpoint = isFollowing ? 'unfollow' : 'follow';
      const response = await fetch(`http://localhost:5000/api/follow/${endpoint}/${userId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setIsFollowing(data.isFollowing);
        
        // Call parent callback if provided
        if (onFollowChange) {
          onFollowChange(data.isFollowing);
        }
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to update follow status');
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
      alert('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Don't show button if user is not logged in or trying to follow themselves
  if (!user || !token || userId === user.id) {
    return null;
  }

  return (
    <button
      onClick={handleFollowToggle}
      disabled={loading}
      className={`follow-button ${size} ${isFollowing ? 'following' : 'not-following'} ${isDarkMode ? 'dark' : 'light'}`}
    >
      {loading ? (
        <span className="loading-spinner">⏳</span>
      ) : (
        <>
          {isFollowing ? (
            <>
              <span className="follow-icon">✓</span>
              Following
            </>
          ) : (
            <>
              <span className="follow-icon">+</span>
              Follow
            </>
          )}
        </>
      )}
    </button>
  );
};

export default FollowButton;
