const express = require('express');
const User = require('../models/User');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/admin/pending-posts
// @desc    Get all pending posts for approval
// @access  Private (Admin only)
router.get('/pending-posts', adminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const pendingPosts = await Blog.find({ status: 'pending' })
      .populate('author', 'username firstName lastName email')
      .select('title excerpt content category tags createdAt readTime featuredImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPending = await Blog.countDocuments({ status: 'pending' });
    const totalPages = Math.ceil(totalPending / limit);

    res.json({
      posts: pendingPosts,
      pagination: {
        current: page,
        total: totalPending,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get pending posts error:', error);
    res.status(500).json({ message: 'Server error while fetching pending posts' });
  }
});

// @route   PUT /api/admin/approve-post/:id
// @desc    Approve a pending post
// @access  Private (Admin only)
router.put('/approve-post/:id', adminAuth, async (req, res) => {
  try {
    const plagiarismService = require('../services/plagiarismService');
    const post = await Blog.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.status !== 'pending') {
      return res.status(400).json({ message: 'Post is not pending approval' });
    }

    // Check plagiarism before approval
    console.log('Checking plagiarism before approval...');
    
    // Re-check plagiarism or use existing check
    let plagiarismCheck = post.plagiarismCheck;
    
    if (!plagiarismCheck || plagiarismCheck.status === 'not_checked') {
      const plagiarismResult = await plagiarismService.checkPlagiarism(
        post.content,
        post.title,
        post._id
      );

      plagiarismCheck = {
        score: plagiarismResult.overallScore,
        isPlagiarized: plagiarismResult.isPlagiarized,
        checkedAt: new Date(),
        matches: plagiarismResult.matches.map(m => ({
          blogId: m.blogId,
          blogTitle: m.blogTitle,
          similarity: m.similarity
        })),
        status: plagiarismResult.isPlagiarized ? 'failed' : 'passed'
      };

      post.plagiarismCheck = plagiarismCheck;
    }

    // Block approval if plagiarism detected
    if (plagiarismCheck.isPlagiarized || plagiarismCheck.score > 60) {
      post.status = 'rejected';
      post.rejectionReason = `Rejected due to high plagiarism (${plagiarismCheck.score.toFixed(2)}%). Please rewrite the content with original ideas.`;
      post.approvedBy = req.user.id;
      post.approvedAt = new Date();
      await post.save();

      return res.status(400).json({
        message: 'Cannot approve: High plagiarism detected',
        plagiarismCheck: {
          score: plagiarismCheck.score,
          isPlagiarized: true,
          blocked: true,
          matches: plagiarismCheck.matches
        },
        post: {
          _id: post._id,
          title: post.title,
          status: 'rejected',
          rejectionReason: post.rejectionReason
        }
      });
    }

    post.status = 'published';
    post.publishedAt = new Date();
    post.approvedBy = req.user.id;
    post.approvedAt = new Date();

    await post.save();

    res.json({ 
      message: `Post approved and published successfully. Plagiarism score: ${plagiarismCheck.score.toFixed(2)}%`,
      plagiarismCheck: {
        score: plagiarismCheck.score,
        isPlagiarized: false
      },
      post: {
        _id: post._id,
        title: post.title,
        status: post.status,
        publishedAt: post.publishedAt
      }
    });
  } catch (error) {
    console.error('Approve post error:', error);
    res.status(500).json({ message: 'Server error while approving post' });
  }
});

// @route   PUT /api/admin/reject-post/:id
// @desc    Reject a pending post
// @access  Private (Admin only)
router.put('/reject-post/:id', adminAuth, async (req, res) => {
  try {
    const { reason } = req.body;
    
    if (!reason || reason.trim().length === 0) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }

    const post = await Blog.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.status !== 'pending') {
      return res.status(400).json({ message: 'Post is not pending approval' });
    }

    post.status = 'rejected';
    post.rejectionReason = reason;
    post.approvedBy = req.user.id;
    post.approvedAt = new Date();

    await post.save();

    res.json({ 
      message: 'Post rejected successfully',
      post: {
        _id: post._id,
        title: post.title,
        status: post.status,
        rejectionReason: post.rejectionReason
      }
    });
  } catch (error) {
    console.error('Reject post error:', error);
    res.status(500).json({ message: 'Server error while rejecting post' });
  }
});

// @route   GET /api/admin/stats
// @desc    Get admin dashboard statistics
// @access  Private (Admin only)
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBlogs = await Blog.countDocuments();
    const publishedBlogs = await Blog.countDocuments({ status: 'published' });
    const draftBlogs = await Blog.countDocuments({ status: 'draft' });
    const pendingBlogs = await Blog.countDocuments({ status: 'pending' });
    const rejectedBlogs = await Blog.countDocuments({ status: 'rejected' });
    const totalComments = await Comment.countDocuments();
    const flaggedComments = await Comment.countDocuments({ isFlagged: true });

    // Get recent activity
    const recentUsers = await User.find()
      .select('username firstName lastName createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentBlogs = await Blog.find()
      .select('title author status createdAt')
      .populate('author', 'username')
      .sort({ createdAt: -1 })
      .limit(5);

    const stats = {
      users: {
        total: totalUsers,
        recent: recentUsers
      },
      blogs: {
        total: totalBlogs,
        published: publishedBlogs,
        drafts: draftBlogs,
        pending: pendingBlogs,
        rejected: rejectedBlogs,
        recent: recentBlogs
      },
      comments: {
        total: totalComments,
        flagged: flaggedComments
      }
    };

    res.json({ stats });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ message: 'Server error while fetching stats' });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users for admin
// @access  Private (Admin only)
router.get('/users', adminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    let query = {};
    if (search) {
      query = {
        $or: [
          { username: new RegExp(search, 'i') },
          { email: new RegExp(search, 'i') },
          { firstName: new RegExp(search, 'i') },
          { lastName: new RegExp(search, 'i') }
        ]
      };
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error while fetching users' });
  }
});

// @route   PUT /api/admin/users/:id/status
// @desc    Update user status (activate/deactivate)
// @access  Private (Admin only)
router.put('/users/:id/status', adminAuth, async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      user
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ message: 'Server error while updating user status' });
  }
});

// @route   PUT /api/admin/users/:id
// @desc    Edit user details
// @access  Private (Admin only)
router.put('/users/:id', adminAuth, async (req, res) => {
  try {
    const { firstName, lastName, username, email, role, isActive } = req.body;
    
    // Check if username or email already exists (excluding current user)
    const existingUser = await User.findOne({
      $and: [
        { _id: { $ne: req.params.id } },
        { $or: [{ username }, { email }] }
      ]
    });

    if (existingUser) {
      return res.status(400).json({
        message: existingUser.username === username 
          ? 'Username already exists' 
          : 'Email already exists'
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { firstName, lastName, username, email, role, isActive },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update user error:', error);
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({ message: `${field} already exists` });
    }
    
    res.status(500).json({ message: 'Server error while updating user' });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user
// @access  Private (Admin only)
router.delete('/users/:id', adminAuth, async (req, res) => {
  try {
    const userToDelete = await User.findById(req.params.id);

    if (!userToDelete) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent admin from deleting themselves
    if (userToDelete._id.toString() === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }

    // Prevent deleting other admins (optional security measure)
    if (userToDelete.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin users' });
    }

    // Delete user's blogs and comments
    await Blog.deleteMany({ author: req.params.id });
    await Comment.deleteMany({ author: req.params.id });

    // Remove user from all likes and follows
    await Blog.updateMany(
      { 'likes.user': req.params.id },
      { $pull: { likes: { user: req.params.id } } }
    );
    
    await Comment.updateMany(
      { 'likes.user': req.params.id },
      { $pull: { likes: { user: req.params.id } } }
    );

    await User.updateMany(
      { $or: [{ followers: req.params.id }, { followedUsers: req.params.id }] },
      { 
        $pull: { 
          followers: req.params.id,
          followedUsers: req.params.id 
        } 
      }
    );

    await userToDelete.deleteOne();

    res.json({ message: 'User and all associated data deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error while deleting user' });
  }
});

// @route   DELETE /api/admin/users/bulk
// @desc    Bulk delete users
// @access  Private (Admin only)
router.delete('/users/bulk', adminAuth, async (req, res) => {
  try {
    const { userIds } = req.body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: 'Please provide user IDs to delete' });
    }

    // Get users to delete
    const usersToDelete = await User.find({ _id: { $in: userIds } });
    
    // Filter out current admin and other admins
    const validUserIds = usersToDelete
      .filter(user => 
        user._id.toString() !== req.user.id && 
        user.role !== 'admin'
      )
      .map(user => user._id);

    if (validUserIds.length === 0) {
      return res.status(400).json({ message: 'No valid users to delete' });
    }

    // Delete users' content
    await Blog.deleteMany({ author: { $in: validUserIds } });
    await Comment.deleteMany({ author: { $in: validUserIds } });

    // Clean up likes and follows
    await Blog.updateMany(
      { 'likes.user': { $in: validUserIds } },
      { $pull: { likes: { user: { $in: validUserIds } } } }
    );
    
    await Comment.updateMany(
      { 'likes.user': { $in: validUserIds } },
      { $pull: { likes: { user: { $in: validUserIds } } } }
    );

    await User.updateMany(
      { $or: [
        { followers: { $in: validUserIds } }, 
        { followedUsers: { $in: validUserIds } }
      ]},
      { 
        $pull: { 
          followers: { $in: validUserIds },
          followedUsers: { $in: validUserIds }
        } 
      }
    );

    // Delete the users
    const result = await User.deleteMany({ _id: { $in: validUserIds } });

    res.json({
      message: `${result.deletedCount} users deleted successfully`,
      deletedCount: result.deletedCount,
      skipped: userIds.length - validUserIds.length
    });
  } catch (error) {
    console.error('Bulk delete users error:', error);
    res.status(500).json({ message: 'Server error while deleting users' });
  }
});

// @route   GET /api/admin/blogs
// @desc    Get all blogs for admin
// @access  Private (Admin only)
router.get('/blogs', adminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status || '';

    let query = {};
    if (status) {
      query.status = status;
    }

    const blogs = await Blog.find(query)
      .populate('author', 'username firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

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
    console.error('Get blogs error:', error);
    res.status(500).json({ message: 'Server error while fetching blogs' });
  }
});

// @route   PUT /api/admin/blogs/:id/feature
// @desc    Feature/Unfeature a blog
// @access  Private (Admin only)
router.put('/blogs/:id/feature', adminAuth, async (req, res) => {
  try {
    const { isFeatured } = req.body;
    
    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      { isFeatured },
      { new: true }
    ).populate('author', 'username firstName lastName');

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    res.json({
      message: `Blog ${isFeatured ? 'featured' : 'unfeatured'} successfully`,
      blog
    });
  } catch (error) {
    console.error('Feature blog error:', error);
    res.status(500).json({ message: 'Server error while featuring blog' });
  }
});

// @route   DELETE /api/admin/blogs/:id
// @desc    Delete a blog (admin)
// @access  Private (Admin only)
router.delete('/blogs/:id', adminAuth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    // Delete associated comments
    await Comment.deleteMany({ blog: blog._id });
    await blog.deleteOne();

    res.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Delete blog error:', error);
    res.status(500).json({ message: 'Server error while deleting blog' });
  }
});

// @route   GET /api/admin/comments/flagged
// @desc    Get flagged comments
// @access  Private (Admin only)
router.get('/comments/flagged', adminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const comments = await Comment.find({ isFlagged: true })
      .populate('author', 'username firstName lastName')
      .populate('blog', 'title slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Comment.countDocuments({ isFlagged: true });

    res.json({
      comments,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get flagged comments error:', error);
    res.status(500).json({ message: 'Server error while fetching flagged comments' });
  }
});

// @route   PUT /api/admin/comments/:id/moderate
// @desc    Moderate a comment
// @access  Private (Admin only)
router.put('/comments/:id/moderate', adminAuth, async (req, res) => {
  try {
    const { isApproved, isFlagged } = req.body;
    
    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { 
        isApproved,
        isFlagged,
        moderatedBy: req.user.id,
        moderatedAt: new Date()
      },
      { new: true }
    ).populate('author', 'username firstName lastName');

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    res.json({
      message: 'Comment moderated successfully',
      comment
    });
  } catch (error) {
    console.error('Moderate comment error:', error);
    res.status(500).json({ message: 'Server error while moderating comment' });
  }
});

// @route   GET /api/admin/analytics
// @desc    Get platform analytics
// @access  Private (Admin only)
router.get('/analytics', adminAuth, async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    const startDate = new Date(Date.now() - parseInt(period) * 24 * 60 * 60 * 1000);

    // User registrations over time
    const userRegistrations = await User.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Blog posts over time
    const blogPosts = await Blog.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Most popular categories
    const popularCategories = await Blog.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Most active users
    const activeUsers = await Blog.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: "$author", postCount: { $sum: 1 } } },
      { $sort: { postCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          username: '$user.username',
          firstName: '$user.firstName',
          lastName: '$user.lastName',
          postCount: 1
        }
      }
    ]);

    res.json({
      analytics: {
        userRegistrations,
        blogPosts,
        popularCategories,
        activeUsers
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error while fetching analytics' });
  }
});

// @route   PUT /api/admin/users/:id/role
// @desc    Update user role
// @access  Private (Admin only)
router.put('/users/:id/role', adminAuth, async (req, res) => {
  try {
    const { role } = req.body;
    
    if (!['visitor', 'user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: `User role updated to ${role} successfully`,
      user
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ message: 'Server error while updating user role' });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user account (admin)
// @access  Private (Admin only)
router.delete('/users/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin user' });
    }

    // Delete user's blogs and comments
    await Blog.deleteMany({ author: user._id });
    await Comment.deleteMany({ author: user._id });
    await user.deleteOne();

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error while deleting user' });
  }
});

// @route   GET /api/admin/system-health
// @desc    Get system health metrics
// @access  Private (Admin only)
router.get('/system-health', adminAuth, async (req, res) => {
  try {
    const dbStats = {
      users: await User.countDocuments(),
      blogs: await Blog.countDocuments(),
      comments: await Comment.countDocuments(),
      activeUsers: await User.countDocuments({ isActive: true }),
      publishedBlogs: await Blog.countDocuments({ status: 'published' }),
      flaggedComments: await Comment.countDocuments({ isFlagged: true })
    };

    const systemHealth = {
      database: {
        status: 'healthy',
        collections: dbStats
      },
      server: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        nodeVersion: process.version
      }
    };

    res.json({ systemHealth });
  } catch (error) {
    console.error('Get system health error:', error);
    res.status(500).json({ message: 'Server error while fetching system health' });
  }
});

module.exports = router;
