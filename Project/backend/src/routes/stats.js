const express = require('express');
const User = require('../models/User');
const Blog = require('../models/Blog');

const router = express.Router();

// @route   GET /api/stats
// @desc    Get platform statistics
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Get total users count
    const totalUsers = await User.countDocuments();
    
    // Get active writers count (users with 'user' or 'admin' role who have published blogs)
    const activeWriters = await Blog.distinct('author', { 
      status: 'published' 
    }).then(authors => authors.length);
    
    // Get published blogs count
    const publishedBlogs = await Blog.countDocuments({ 
      status: 'published',
      isVisible: true 
    });
    
    // Get unique categories count
    const categories = await Blog.distinct('category', { 
      status: 'published' 
    });
    const totalCategories = categories.length;
    
    // Get total views
    const viewsResult = await Blog.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: null, totalViews: { $sum: '$views' } } }
    ]);
    const totalViews = viewsResult.length > 0 ? viewsResult[0].totalViews : 0;
    
    // Get total likes
    const likesResult = await Blog.aggregate([
      { $match: { status: 'published' } },
      { $project: { likeCount: { $size: '$likes' } } },
      { $group: { _id: null, totalLikes: { $sum: '$likeCount' } } }
    ]);
    const totalLikes = likesResult.length > 0 ? likesResult[0].totalLikes : 0;
    
    // Calculate monthly readers (approximate based on recent views)
    // Assuming we track views, this is a simplified calculation
    const monthlyReaders = Math.floor(totalViews / 3); // Rough estimate
    
    res.json({
      success: true,
      stats: {
        totalUsers,
        activeWriters,
        publishedBlogs,
        totalCategories,
        totalViews,
        totalLikes,
        monthlyReaders: monthlyReaders || totalUsers * 2 // Fallback calculation
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message 
    });
  }
});

// @route   GET /api/stats/detailed
// @desc    Get detailed platform statistics with trends
// @access  Public
router.get('/detailed', async (req, res) => {
  try {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    
    // Get basic stats
    const totalUsers = await User.countDocuments();
    const activeWriters = await Blog.distinct('author', { status: 'published' }).then(authors => authors.length);
    const publishedBlogs = await Blog.countDocuments({ status: 'published', isVisible: true });
    const totalCategories = await Blog.distinct('category', { status: 'published' }).then(cats => cats.length);
    
    // Get new users this month
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: lastMonth }
    });
    
    // Get new blogs this month
    const newBlogsThisMonth = await Blog.countDocuments({
      publishedAt: { $gte: lastMonth },
      status: 'published'
    });
    
    // Get most active category
    const categoryStats = await Blog.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);
    const topCategory = categoryStats.length > 0 ? categoryStats[0]._id : 'Technology';
    
    // Get total engagement
    const totalViews = await Blog.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: null, total: { $sum: '$views' } } }
    ]).then(result => result.length > 0 ? result[0].total : 0);
    
    const totalLikes = await Blog.aggregate([
      { $match: { status: 'published' } },
      { $project: { likeCount: { $size: '$likes' } } },
      { $group: { _id: null, total: { $sum: '$likeCount' } } }
    ]).then(result => result.length > 0 ? result[0].total : 0);
    
    res.json({
      success: true,
      stats: {
        totalUsers,
        activeWriters,
        publishedBlogs,
        totalCategories,
        totalViews,
        totalLikes,
        monthlyReaders: Math.floor(totalViews / 2),
        newUsersThisMonth,
        newBlogsThisMonth,
        topCategory,
        growthRate: {
          users: totalUsers > 0 ? Math.round((newUsersThisMonth / totalUsers) * 100) : 0,
          blogs: publishedBlogs > 0 ? Math.round((newBlogsThisMonth / publishedBlogs) * 100) : 0
        }
      }
    });
  } catch (error) {
    console.error('Get detailed stats error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch detailed statistics',
      error: error.message 
    });
  }
});

module.exports = router;
