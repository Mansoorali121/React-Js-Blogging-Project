import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import FollowButton from './FollowButton';
import FollowersModal from './FollowersModal';
import './UserProfile.css';

const UserProfile = () => {
  const { userId } = useParams();
  const { user, token } = useAuth();
  const { isDarkMode } = useTheme();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [activeTab, setActiveTab] = useState('blogs');

  useEffect(() => {
    console.log('UserProfile useEffect triggered, userId:', userId);
    if (userId) {
      console.log('userId exists, calling fetchProfile...');
      fetchProfile();
    } else {
      console.log('No userId provided');
      setLoading(false);
      setError('No user ID provided');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      console.log('Fetching profile for userId:', userId);
      const response = await fetch(`http://localhost:5000/api/profile/${userId}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Profile data received:', data);
        setProfile(data);
      } else {
        console.error('Profile fetch failed:', response.status, response.statusText);
        setError('User not found');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleFollowChange = (isFollowing) => {
    if (profile) {
      setProfile(prev => ({
        ...prev,
        stats: {
          ...prev.stats,
          followersCount: isFollowing 
            ? prev.stats.followersCount + 1 
            : prev.stats.followersCount - 1
        }
      }));
    }
  };

  const handleRemoveFollower = async (followerId) => {
    if (!user || !token) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/follow/remove-follower/${followerId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        // Refresh profile to get updated follower count
        fetchProfile();
      }
    } catch (error) {
      console.error('Error removing follower:', error);
    }
  };

  if (loading) {
    return (
      <div className={`profile-container ${isDarkMode ? 'dark' : 'light'}`}>
        <div className="loading-spinner">Loading profile...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`profile-container ${isDarkMode ? 'dark' : 'light'}`}>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  const isOwnProfile = user && user.id === userId;

  return (
    <div className={`profile-container ${isDarkMode ? 'dark' : 'light'}`}>
      <div className="profile-header">
        <div className="profile-avatar">
          {profile.avatar ? (
            <img src={profile.avatar} alt={profile.username} />
          ) : (
            <div className="avatar-placeholder">
              {profile.firstName?.[0]}{profile.lastName?.[0]}
            </div>
          )}
        </div>
        
        <div className="profile-info">
          <div className="profile-name-section">
            <h1>{profile.firstName} {profile.lastName}</h1>
            <p className="username">@{profile.username}</p>
            {!isOwnProfile && (
              <FollowButton 
                userId={userId} 
                username={profile.username}
                onFollowChange={handleFollowChange}
                size="large"
              />
            )}
          </div>
          
          {profile.bio && (
            <p className="profile-bio">{profile.bio}</p>
          )}
          
          <div className="profile-stats">
            <div className="stat-item">
              <span className="stat-number">{profile?.stats?.blogsCount || 0}</span>
              <span className="stat-label">Blogs</span>
            </div>
            
            <div 
              className="stat-item clickable"
              onClick={() => setShowFollowersModal(true)}
            >
              <span className="stat-number">{profile?.stats?.followersCount || 0}</span>
              <span className="stat-label">Followers</span>
            </div>
            
            <div 
              className="stat-item clickable"
              onClick={() => setShowFollowingModal(true)}
            >
              <span className="stat-number">{profile?.stats?.followingCount || 0}</span>
              <span className="stat-label">Following</span>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-content">
        <div className="tab-navigation">
          <button 
            className={`tab-button ${activeTab === 'blogs' ? 'active' : ''}`}
            onClick={() => setActiveTab('blogs')}
          >
            Recent Blogs
          </button>
          {isOwnProfile && (
            <Link to="/create-blog" className="create-blog-link">
              Write New Blog
            </Link>
          )}
        </div>

        <div className="tab-content">
          {activeTab === 'blogs' && (
            <div className="blogs-grid">
              {profile.recentBlogs.length > 0 ? (
                profile.recentBlogs.map(blog => (
                  <div key={blog._id} className="blog-card">
                    <h3>
                      <Link to={`/blog/${blog.slug}`}>{blog.title}</Link>
                    </h3>
                    <div className="blog-meta">
                      <span className="blog-date">
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </span>
                      <span className="reading-time">{blog.readingTime} min read</span>
                    </div>
                    {blog.tags && (
                      <div className="blog-tags">
                        {blog.tags.slice(0, 3).map((tag, index) => (
                          <span key={index} className="tag">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="no-blogs">
                  {isOwnProfile ? "You haven't written any blogs yet." : "No blogs published yet."}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showFollowersModal && (
        <FollowersModal
          userId={userId}
          type="followers"
          onClose={() => setShowFollowersModal(false)}
          canRemove={isOwnProfile}
          onRemoveFollower={handleRemoveFollower}
        />
      )}

      {showFollowingModal && (
        <FollowersModal
          userId={userId}
          type="following"
          onClose={() => setShowFollowingModal(false)}
          canRemove={false}
        />
      )}
    </div>
  );
};

export default UserProfile;
