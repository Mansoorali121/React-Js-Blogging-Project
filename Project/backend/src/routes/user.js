const express = require('express');
const User = require('../models/User');
const Blog = require('../models/Blog');
const { auth } = require('../middleware/auth');
const { validateProfileUpdate } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/users/writers
// @desc    Get all writers with stats
// @access  Public
router.get('/writers', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    // Build query - include all active users (including admins)
    let query = { 
      isActive: true
      // Removed role filter to include admin users as writers too
    };

    // Search by name or username
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } }
      ];
    }

    // Get writers with blog counts
    const writers = await User.aggregate([
      { $match: query },
      {
        $lookup: {
          from: 'blogs',
          let: { userId: '$_id' },
          pipeline: [
            { 
              $match: { 
                $expr: { $eq: ['$author', '$$userId'] },
                status: 'published',
                isVisible: true
              }
            },
            { $count: 'count' }
          ],
          as: 'blogStats'
        }
      },
      {
        $addFields: {
          blogsCount: { $ifNull: [{ $arrayElemAt: ['$blogStats.count', 0] }, 0] },
          followersCount: { $size: { $ifNull: ['$followers', []] } },
          followingCount: { $size: { $ifNull: ['$followedUsers', []] } }
        }
      },
      {
        $project: {
          password: 0,
          email: 0,
          resetPasswordToken: 0,
          resetPasswordExpires: 0,
          emailVerificationToken: 0,
          blogStats: 0
        }
      },
      { 
        $addFields: {
          stats: {
            blogsCount: '$blogsCount',
            followersCount: '$followersCount',
            followingCount: '$followingCount'
          }
        }
      },
      { $sort: { blogsCount: -1, followersCount: -1 } },
      { $skip: skip },
      { $limit: limit }
    ]);

    // Get total count for pagination
    const totalWriters = await User.countDocuments(query);
    const totalPages = Math.ceil(totalWriters / limit);

    res.json({
      writers,
      pagination: {
        current: page,
        total: totalWriters,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get writers error:', error);
    res.status(500).json({ message: 'Server error while fetching writers' });
  }
});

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

// @route   GET /api/users/my-posts
// @desc    Get current user's posts (including pending)
// @access  Private
router.get('/my-posts', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status || 'all'; // all, draft, pending, published, rejected

    let query = { author: req.user.id };
    
    if (status !== 'all') {
      query.status = status;
    }

    const posts = await Blog.find(query)
      .select('title slug excerpt status createdAt publishedAt approvedAt rejectionReason category tags readTime views likes')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPosts = await Blog.countDocuments(query);
    const totalPages = Math.ceil(totalPosts / limit);

    // Get counts by status
    const statusCounts = await Blog.aggregate([
      { $match: { author: req.user.id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const counts = {
      all: totalPosts,
      draft: 0,
      pending: 0,
      published: 0,
      rejected: 0
    };

    statusCounts.forEach(item => {
      counts[item._id] = item.count;
    });

    res.json({
      posts,
      counts,
      pagination: {
        current: page,
        total: totalPosts,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({ message: 'Server error while fetching posts' });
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
