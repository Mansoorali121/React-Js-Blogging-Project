const express = require('express');
const User = require('../models/User');
const Blog = require('../models/Blog');
const { auth } = require('../middleware/auth');
const { validateProfileUpdate } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/users/profile/:username
// @desc    Get user profile by username
// @access  Public
router.get('/profile/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password -email')
      .populate('followers', 'username firstName lastName avatar')
      .populate('followedUsers', 'username firstName lastName avatar');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's published blogs
    const blogs = await Blog.find({ 
      author: user._id, 
      status: 'published',
      isVisible: true 
    })
      .select('title slug excerpt publishedAt views likes category tags')
      .sort({ publishedAt: -1 })
      .limit(10);

    res.json({ user, blogs });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: 'Server error while fetching profile' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, validateProfileUpdate, async (req, res) => {
  try {
    const updateFields = {};
    const allowedFields = ['firstName', 'lastName', 'bio', 'avatar'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateFields[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateFields,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error while updating profile' });
  }
});

// @route   POST /api/users/:id/follow
// @desc    Follow/Unfollow a user
// @access  Private
router.post('/:id/follow', auth, async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user.id);

    if (!userToFollow) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isFollowing = currentUser.followedUsers.includes(req.params.id);

    if (isFollowing) {
      // Unfollow
      currentUser.followedUsers.pull(req.params.id);
      userToFollow.followers.pull(req.user.id);
    } else {
      // Follow
      currentUser.followedUsers.push(req.params.id);
      userToFollow.followers.push(req.user.id);
    }

    await currentUser.save();
    await userToFollow.save();

    res.json({
      message: isFollowing ? 'User unfollowed' : 'User followed',
      isFollowing: !isFollowing,
      followerCount: userToFollow.followers.length
    });
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({ message: 'Server error while following user' });
  }
});

// @route   GET /api/users/dashboard
// @desc    Get user dashboard data
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('bookmarkedPosts', 'title slug author publishedAt')
      .populate({
        path: 'bookmarkedPosts',
        populate: {
          path: 'author',
          select: 'username firstName lastName'
        }
      });

    // Get user's blogs with stats
    const blogs = await Blog.find({ author: req.user.id })
      .select('title slug status views likes publishedAt createdAt')
      .sort({ createdAt: -1 });

    // Calculate stats
    const stats = {
      totalBlogs: blogs.length,
      publishedBlogs: blogs.filter(blog => blog.status === 'published').length,
      draftBlogs: blogs.filter(blog => blog.status === 'draft').length,
      totalViews: blogs.reduce((sum, blog) => sum + blog.views, 0),
      totalLikes: blogs.reduce((sum, blog) => sum + blog.likes.length, 0),
      followers: user.followers.length,
      following: user.followedUsers.length
    };

    res.json({
      stats,
      recentBlogs: blogs.slice(0, 5),
      bookmarkedPosts: user.bookmarkedPosts.slice(0, 5)
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error while fetching dashboard' });
  }
});

// @route   GET /api/users/my-blogs
// @desc    Get current user's blogs
// @access  Private
router.get('/my-blogs', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status || '';

    let query = { author: req.user.id };
    if (status) {
      query.status = status;
    }

    const blogs = await Blog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('commentCount');

    const total = await Blog.countDocuments(query);

    res.json({
      blogs,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get my blogs error:', error);
    res.status(500).json({ message: 'Server error while fetching blogs' });
  }
});

// @route   POST /api/users/bookmark/:blogId
// @desc    Bookmark/Unbookmark a blog
// @access  Private
router.post('/bookmark/:blogId', auth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.blogId);
    
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const user = await User.findById(req.user.id);
    const isBookmarked = user.bookmarkedPosts.includes(req.params.blogId);

    if (isBookmarked) {
      user.bookmarkedPosts.pull(req.params.blogId);
    } else {
      user.bookmarkedPosts.push(req.params.blogId);
    }

    await user.save();

    res.json({
      message: isBookmarked ? 'Blog removed from bookmarks' : 'Blog bookmarked',
      isBookmarked: !isBookmarked
    });
  } catch (error) {
    console.error('Bookmark blog error:', error);
    res.status(500).json({ message: 'Server error while bookmarking blog' });
  }
});

module.exports = router;
