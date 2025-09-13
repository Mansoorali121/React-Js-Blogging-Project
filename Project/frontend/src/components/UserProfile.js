import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import FollowButton from './FollowButton';
import FollowersModal from './FollowersModal';
import MyPosts from './MyPosts';
import './UserProfile.css';

const UserProfile = () => {
  const { userId } = useParams();
  const { user, token, canWrite } = useAuth();
  const { isDarkMode } = useTheme();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [activeTab, setActiveTab] = useState('blogs');
  const [blogsPage, setBlogsPage] = useState(1);
  const [blogsLoading, setBlogsLoading] = useState(false);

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

  const fetchProfile = async (page = 1) => {
    try {
      if (page === 1) {
        setLoading(true);
      } else {
        setBlogsLoading(true);
      }
      console.log('Fetching profile for userId:', userId, 'page:', page);
      const response = await fetch(`http://localhost:5000/api/profile/${userId}?page=${page}&limit=10`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Profile data received:', data);
        
        if (page === 1) {
          setProfile(data);
        } else {
          // Append new blogs to existing ones
          setProfile(prev => ({
            ...prev,
            blogs: [...(prev.blogs || []), ...(data.blogs || [])],
            pagination: data.pagination
          }));
        }
      } else {
        console.error('Profile fetch failed:', response.status, response.statusText);
        setError('User not found');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
      setBlogsLoading(false);
    }
  };

  const loadMoreBlogs = () => {
    if (profile?.pagination?.hasNext && !blogsLoading) {
      const nextPage = blogsPage + 1;
      setBlogsPage(nextPage);
      fetchProfile(nextPage);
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
            {isOwnProfile ? 'Published Blogs' : 'Recent Blogs'}
          </button>
          {isOwnProfile && canWrite() && (
            <button 
              className={`tab-button ${activeTab === 'myposts' ? 'active' : ''}`}
              onClick={() => setActiveTab('myposts')}
            >
              My Posts
            </button>
          )}
          {isOwnProfile && canWrite() && (
            <Link to="/blog-editor" className="create-blog-link">
              Write New Blog
            </Link>
          )}
        </div>

        <div className="tab-content">
          {activeTab === 'blogs' && (
            <div className="user-blogs-section">
              <div className="blogs-header">
                <h3>Published Posts ({profile?.stats?.blogsCount || 0})</h3>
              </div>
              
              <div className="blogs-grid">
                {(profile?.blogs || []).length > 0 ? (
                  (profile.blogs || []).map(blog => (
                    <div key={blog._id} className="blog-card">
                      {blog.featuredImage && (
                        <div className="blog-image">
                          <img src={blog.featuredImage} alt={blog.title} />
                        </div>
                      )}
                      
                      <div className="blog-content">
                        <div className="blog-category">
                          <span className="category-badge">{blog.category}</span>
                        </div>
                        
                        <h3>
                          <Link to={`/blog/${blog.slug}`}>{blog.title}</Link>
                        </h3>
                        
                        {blog.excerpt && (
                          <p className="blog-excerpt">{blog.excerpt}</p>
                        )}
                        
                        <div className="blog-meta">
                          <span className="blog-date">
                            <i className="fas fa-calendar"></i>
                            {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString()}
                          </span>
                          <span className="reading-time">
                            <i className="fas fa-clock"></i>
                            {blog.readTime} min read
                          </span>
                          {blog.views > 0 && (
                            <span className="blog-views">
                              <i className="fas fa-eye"></i>
                              {blog.views} views
                            </span>
                          )}
                          {blog.likes && blog.likes.length > 0 && (
                            <span className="blog-likes">
                              <i className="fas fa-heart"></i>
                              {blog.likes.length} likes
                            </span>
                          )}
                        </div>
                        
                        {blog.tags && blog.tags.length > 0 && (
                          <div className="blog-tags">
                            {blog.tags.slice(0, 4).map((tag, index) => (
                              <span key={index} className="tag">{tag}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-blogs">
                    <i className="fas fa-file-alt"></i>
                    <h4>{isOwnProfile ? "You haven't published any blogs yet." : "No blogs published yet."}</h4>
                    <p>{isOwnProfile ? "Create your first blog post to get started!" : "This user hasn't published any content yet."}</p>
                  </div>
                )}
              </div>
              
              {/* Load More Button */}
              {profile?.pagination?.hasNext && (
                <div className="load-more-section">
                  <button
                    onClick={loadMoreBlogs}
                    disabled={blogsLoading}
                    className="btn btn-outline load-more-btn"
                  >
                    {blogsLoading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        Loading...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-chevron-down"></i>
                        Load More Posts
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'myposts' && isOwnProfile && canWrite() && (
            <MyPosts />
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
