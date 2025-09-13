const express = require('express');
const User = require('../models/User');
const Blog = require('../models/Blog');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Get user profile by ID
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    console.log('Profile route hit with userId:', userId);
    
    // Validate ObjectId format
    if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
      console.log('Invalid ObjectId format:', userId);
      return res.status(400).json({ message: 'Invalid user ID format' });
    }
    
    const user = await User.findById(userId)
      .select('-password -resetPasswordToken -resetPasswordExpires -emailVerificationToken')
      .populate('followers', 'username firstName lastName avatar')
      .populate('followedUsers', 'username firstName lastName avatar');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get user's published blog count
    const blogCount = await Blog.countDocuments({ 
      author: userId, 
      status: 'published',
      isVisible: true 
    });

    // Get user's published blogs with pagination
    const userBlogs = await Blog.find({ 
      author: userId, 
      status: 'published',
      isVisible: true 
    })
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('title slug excerpt publishedAt tags readTime category featuredImage views likes')
      .populate('author', 'username firstName lastName avatar');

    const totalPages = Math.ceil(blogCount / limit);

    const profileData = {
      ...user.toJSON(),
      stats: {
        blogsCount: blogCount,
        followersCount: user.followers.length,
        followingCount: user.followedUsers.length
      },
      blogs: userBlogs,
      recentBlogs: userBlogs.slice(0, 5), // Keep for backward compatibility
      pagination: {
        current: page,
        total: blogCount,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    };

    res.json(profileData);
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user's profile
router.get('/me/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password -resetPasswordToken -resetPasswordExpires -emailVerificationToken')
      .populate('followers', 'username firstName lastName avatar')
      .populate('followedUsers', 'username firstName lastName avatar');

    // Get user's blog count
    const blogCount = await Blog.countDocuments({ author: req.user.id });

    // Get recent blogs
    const recentBlogs = await Blog.find({ author: req.user.id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title slug createdAt tags readingTime')
      .populate('author', 'username firstName lastName avatar');

    const profileData = {
      ...user.toJSON(),
      stats: {
        blogsCount: blogCount,
        followersCount: user.followers.length,
        followingCount: user.followedUsers.length
      },
      recentBlogs
    };

    res.json(profileData);
  } catch (error) {
    console.error('Get current user profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/me/profile', auth, async (req, res) => {
  try {
    const { firstName, lastName, bio, avatar } = req.body;
    
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { firstName, lastName, bio, avatar },
      { new: true, runValidators: true }
    ).select('-password -resetPasswordToken -resetPasswordExpires -emailVerificationToken');

    res.json(updatedUser);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Search users
router.get('/search/users', async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters' });
    }

    const searchRegex = new RegExp(q.trim(), 'i');
    
    const users = await User.find({
      $or: [
        { username: searchRegex },
        { firstName: searchRegex },
        { lastName: searchRegex },
        { bio: searchRegex }
      ],
      isActive: true
    })
    .select('username firstName lastName avatar bio')
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit))
    .sort({ username: 1 });

    const totalUsers = await User.countDocuments({
      $or: [
        { username: searchRegex },
        { firstName: searchRegex },
        { lastName: searchRegex },
        { bio: searchRegex }
      ],
      isActive: true
    });

    res.json({
      users,
      totalUsers,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalUsers / parseInt(limit))
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
