import React from 'react';
import { Link } from 'react-router-dom';
import FollowButton from './FollowButton';
import './WriterCard.css';

const WriterCard = ({ writer }) => {
  console.log('WriterCard received writer:', writer); // Debug log
  
  if (!writer) {
    return <div className="writer-card">Loading...</div>;
  }

  return (
    <div className="writer-card">
      <div className="writer-avatar">
        {writer.avatar ? (
          <img src={writer.avatar} alt={`${writer.firstName || ''} ${writer.lastName || ''}`} />
        ) : (
          <div className="avatar-placeholder">
            <i className="fas fa-user"></i>
          </div>
        )}
      </div>
      
      <div className="writer-info">
        <Link to={`/profile/${writer._id}`} className="writer-name">
          <h3>{writer.firstName || 'Unknown'} {writer.lastName || 'User'}</h3>
        </Link>
        
        <p className="writer-username">@{writer.username || 'unknown'}</p>
        
        {writer.bio && (
          <p className="writer-bio">{writer.bio}</p>
        )}
        
        <div className="writer-stats">
          <div className="stat">
            <span className="stat-number">{writer.stats?.blogsCount || 0}</span>
            <span className="stat-label">Posts</span>
          </div>
          <div className="stat">
            <span className="stat-number">{writer.stats?.followersCount || 0}</span>
            <span className="stat-label">Followers</span>
          </div>
          <div className="stat">
            <span className="stat-number">{writer.stats?.followingCount || 0}</span>
            <span className="stat-label">Following</span>
          </div>
        </div>
        
        <div className="writer-actions">
          <FollowButton 
            userId={writer._id}
            username={writer.username}
            size="medium"
          />
          <Link to={`/profile/${writer._id}`} className="btn btn-outline btn-small">
            View Profile
          </Link>
        </div>
      </div>
    </div>
  );
};

export default WriterCard;
