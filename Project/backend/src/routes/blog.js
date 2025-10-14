const express = require('express');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const User = require('../models/User');
const { auth, optionalAuth, writerAuth } = require('../middleware/auth');
const { validateBlog } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/blogs
// @desc    Get all published blogs with advanced filtering and search
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const category = req.query.category || '';
    const tag = req.query.tag || '';
    const author = req.query.author || '';
    const sortBy = req.query.sortBy || 'publishedAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    const featured = req.query.featured === 'true';
    const minReadTime = parseInt(req.query.minReadTime) || 0;
    const maxReadTime = parseInt(req.query.maxReadTime) || 999;

    // Build query
    let query = { status: 'published', isVisible: true };

    // Text search across title, content, and tags
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
        { metaDescription: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = new RegExp(category, 'i');
    }

    if (tag) {
      query.tags = { $in: [new RegExp(tag, 'i')] };
    }

    if (author) {
      // Find user by username
      const authorUser = await User.findOne({ username: new RegExp(author, 'i') });
      if (authorUser) {
        query.author = authorUser._id;
      } else {
        return res.json({ blogs: [], pagination: { current: 1, pages: 0, total: 0 } });
      }
    }

    if (featured) {
      query.isFeatured = true;
    }

    if (minReadTime > 0 || maxReadTime < 999) {
      query.readTime = { $gte: minReadTime, $lte: maxReadTime };
    }

    // Build sort object
    let sortObj = {};
    switch (sortBy) {
      case 'popular':
        sortObj = { likes: -1, views: -1 };
        break;
      case 'trending':
        sortObj = { views: -1, likes: -1, publishedAt: -1 };
        break;
      case 'oldest':
        sortObj = { publishedAt: 1 };
        break;
      case 'title':
        sortObj = { title: sortOrder };
        break;
      case 'readTime':
        sortObj = { readTime: sortOrder };
        break;
      default:
        sortObj = { [sortBy]: sortOrder };
    }

    // Execute query
    const blogs = await Blog.find(query)
      .populate('author', 'username firstName lastName avatar bio')
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .lean();

    // Get total count for pagination
    const total = await Blog.countDocuments(query);

    // Add computed fields
    blogs.forEach(blog => {
      blog.likeCount = blog.likes ? blog.likes.length : 0;
      blog.isLiked = req.user ? blog.likes?.some(like => like.user.toString() === req.user.id) : false;
      blog.isBookmarked = req.user ? req.user.bookmarkedPosts?.includes(blog._id) : false;
      
      // Remove likes array for cleaner response
      delete blog.likes;
    });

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

// @route   GET /api/blogs/categories
// @desc    Get all unique categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await Blog.distinct('category', { 
      status: 'published', 
      isVisible: true 
    });
    
    // Get category counts
    const categoryStats = await Blog.aggregate([
      { $match: { status: 'published', isVisible: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({ categories, categoryStats });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error while fetching categories' });
  }
});

// @route   GET /api/blogs/tags
// @desc    Get all unique tags
// @access  Public
router.get('/tags', async (req, res) => {
  try {
    const tagStats = await Blog.aggregate([
      { $match: { status: 'published', isVisible: true } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 50 }
    ]);

    const tags = tagStats.map(tag => tag._id);

    res.json({ tags, tagStats });
  } catch (error) {
    console.error('Get tags error:', error);
    res.status(500).json({ message: 'Server error while fetching tags' });
  }
});

// @route   GET /api/blogs/search/suggestions
// @desc    Get search suggestions
// @access  Public
router.get('/search/suggestions', async (req, res) => {
  try {
    const query = req.query.q || '';
    
    if (!query || query.length < 2) {
      return res.json({ suggestions: [] });
    }

    // Get title suggestions
    const titleSuggestions = await Blog.find({
      status: 'published',
      isVisible: true,
      title: { $regex: query, $options: 'i' }
    })
      .select('title slug')
      .limit(5)
      .lean();

    // Get tag suggestions
    const tagSuggestions = await Blog.aggregate([
      { $match: { status: 'published', isVisible: true } },
      { $unwind: '$tags' },
      { $match: { tags: { $regex: query, $options: 'i' } } },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Get author suggestions
    const authorSuggestions = await User.find({
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { firstName: { $regex: query, $options: 'i' } },
        { lastName: { $regex: query, $options: 'i' } }
      ]
    })
      .select('username firstName lastName avatar')
      .limit(3)
      .lean();

    res.json({
      suggestions: {
        titles: titleSuggestions,
        tags: tagSuggestions.map(tag => tag._id),
        authors: authorSuggestions
      }
    });
  } catch (error) {
    console.error('Get search suggestions error:', error);
    res.status(500).json({ message: 'Server error while fetching suggestions' });
  }
});

// @route   GET /api/blogs/similar/:slug
// @desc    Get similar blogs based on tags and category
// @access  Public
router.get('/similar/:slug', async (req, res) => {
  try {
    const currentBlog = await Blog.findOne({ slug: req.params.slug })
      .select('tags category _id');

    if (!currentBlog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const similarBlogs = await Blog.find({
      _id: { $ne: currentBlog._id },
      status: 'published',
      isVisible: true,
      $or: [
        { tags: { $in: currentBlog.tags } },
        { category: currentBlog.category }
      ]
    })
      .populate('author', 'username firstName lastName avatar')
      .select('title slug excerpt publishedAt readTime category tags likes views featuredImage')
      .sort({ likes: -1, views: -1 })
      .limit(5)
      .lean();

    // Add computed fields
    similarBlogs.forEach(blog => {
      blog.likeCount = blog.likes ? blog.likes.length : 0;
      delete blog.likes;
    });

    res.json({ similarBlogs });
  } catch (error) {
    console.error('Get similar blogs error:', error);
    res.status(500).json({ message: 'Server error while fetching similar blogs' });
  }
});

// @route   POST /api/blogs/schedule
// @desc    Schedule a blog post for future publishing
// @access  Private
router.post('/schedule', auth, validateBlog, async (req, res) => {
  try {
    const { scheduledAt, ...blogData } = req.body;
    
    if (!scheduledAt || new Date(scheduledAt) <= new Date()) {
      return res.status(400).json({ message: 'Scheduled time must be in the future' });
    }

    const blog = new Blog({
      ...blogData,
      author: req.user.id,
      status: 'draft',
      scheduledAt: new Date(scheduledAt)
    });

    // Generate unique slug
    const baseSlug = blog.title
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    let slug = baseSlug;
    let counter = 1;

    while (await Blog.findOne({ slug })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    blog.slug = slug;
    await blog.save();

    await blog.populate('author', 'username firstName lastName avatar');

    res.status(201).json({
      message: 'Blog scheduled successfully',
      blog
    });
  } catch (error) {
    console.error('Schedule blog error:', error);
    res.status(500).json({ message: 'Server error while scheduling blog' });
  }
});

// @route   GET /api/blogs/feed/:userId
// @desc    Get personalized feed for user based on followed authors
// @access  Private
router.get('/feed/:userId', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.params.userId).select('followedUsers');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const feedBlogs = await Blog.find({
      author: { $in: user.followedUsers },
      status: 'published',
      isVisible: true
    })
      .populate('author', 'username firstName lastName avatar')
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Blog.countDocuments({
      author: { $in: user.followedUsers },
      status: 'published',
      isVisible: true
    });

    // Add computed fields
    feedBlogs.forEach(blog => {
      blog.likeCount = blog.likes ? blog.likes.length : 0;
      blog.isLiked = blog.likes?.some(like => like.user.toString() === req.user.id) || false;
      blog.isBookmarked = req.user.bookmarkedPosts?.includes(blog._id) || false;
      delete blog.likes;
    });

    res.json({
      blogs: feedBlogs,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get feed error:', error);
    res.status(500).json({ message: 'Server error while fetching feed' });
  }
});

// @route   GET /api/blogs/trending
// @desc    Get trending blogs (most viewed in last 7 days)
// @access  Public
router.get('/trending', async (req, res) => {
  try {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const blogs = await Blog.find({ 
      status: 'published', 
      isVisible: true,
      publishedAt: { $gte: weekAgo }
    })
      .populate('author', 'username firstName lastName avatar')
      .sort({ views: -1, likes: -1 })
      .limit(10);

    res.json({ blogs });
  } catch (error) {
    console.error('Get trending blogs error:', error);
    res.status(500).json({ message: 'Server error while fetching trending blogs' });
  }
});

// @route   GET /api/blogs/:slug
// @desc    Get single blog by slug
// @access  Public
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    const blog = await Blog.findOne({ 
      slug: req.params.slug,
      $or: [
        { status: 'published', isVisible: true },
        ...(req.user ? [{ author: req.user.id }] : [])
      ]
    })
      .populate('author', 'username firstName lastName avatar bio')
      .populate({
        path: 'commentCount',
        populate: {
          path: 'author',
          select: 'username firstName lastName avatar'
        }
      });

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    // Increment view count
    if (!req.user || req.user.id !== blog.author._id.toString()) {
      blog.views += 1;
      await blog.save();
    }

    // Add user-specific data if authenticated
    if (req.user) {
      blog.isLiked = blog.likes.some(like => like.user.toString() === req.user.id);
      blog.isBookmarked = req.user.bookmarkedPosts.includes(blog._id);
    }

    res.json({ blog });
  } catch (error) {
    console.error('Get blog error:', error);
    res.status(500).json({ message: 'Server error while fetching blog' });
  }
});

// @route   POST /api/blogs
// @desc    Create a new blog
// @access  Private (Writer or Admin)
router.post('/', writerAuth, validateBlog, async (req, res) => {
  try {
    const plagiarismService = require('../services/plagiarismService');
    
    const blogData = {
      ...req.body,
      author: req.user.id
    };

    // Perform plagiarism check for pending/published blogs
    if (blogData.status === 'pending' || blogData.status === 'published') {
      console.log('Performing plagiarism check before submission...');
      
      const plagiarismResult = await plagiarismService.checkPlagiarism(
        blogData.content,
        blogData.title,
        null
      );

      // Store plagiarism check results
      blogData.plagiarismCheck = {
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

      // Block submission if plagiarism is detected
      if (plagiarismResult.isPlagiarized) {
        return res.status(400).json({
          message: 'Cannot submit blog: High plagiarism detected',
          plagiarismCheck: {
            ...plagiarismResult,
            blocked: true
          }
        });
      }
    }

    // Generate unique slug
    const baseSlug = req.body.title
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    let slug = baseSlug;
    let counter = 1;

    while (await Blog.findOne({ slug })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    blogData.slug = slug;

    const blog = new Blog(blogData);
    await blog.save();

    await blog.populate('author', 'username firstName lastName avatar');

    res.status(201).json({
      message: blogData.plagiarismCheck 
        ? `Blog created successfully. Plagiarism score: ${blogData.plagiarismCheck.score.toFixed(2)}%`
        : 'Blog created successfully',
      blog,
      plagiarismCheck: blogData.plagiarismCheck || null
    });
  } catch (error) {
    console.error('Create blog error:', error);
    res.status(500).json({ message: 'Server error while creating blog' });
  }
});

// @route   PUT /api/blogs/:id
// @desc    Update a blog
// @access  Private (Author only - Writer or Admin)
router.put('/:id', writerAuth, validateBlog, async (req, res) => {
  try {
    const plagiarismService = require('../services/plagiarismService');
    
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    // Check if user is the author
    if (blog.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Perform plagiarism check if content/title changed and status is pending/published
    const contentChanged = req.body.content && req.body.content !== blog.content;
    const titleChanged = req.body.title && req.body.title !== blog.title;
    const statusChangesToPending = req.body.status === 'pending' || req.body.status === 'published';

    if ((contentChanged || titleChanged) && (statusChangesToPending || blog.status === 'pending')) {
      console.log('Performing plagiarism check for updated blog...');
      
      const plagiarismResult = await plagiarismService.checkPlagiarism(
        req.body.content || blog.content,
        req.body.title || blog.title,
        blog._id
      );

      req.body.plagiarismCheck = {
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

      // Block update if plagiarism is detected
      if (plagiarismResult.isPlagiarized) {
        return res.status(400).json({
          message: 'Cannot update blog: High plagiarism detected',
          plagiarismCheck: {
            ...plagiarismResult,
            blocked: true
          }
        });
      }
    }

    // Update slug if title changed
    if (req.body.title && req.body.title !== blog.title) {
      const baseSlug = req.body.title
        .toLowerCase()
        .replace(/[^a-zA-Z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

      let slug = baseSlug;
      let counter = 1;

      while (await Blog.findOne({ slug, _id: { $ne: blog._id } })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      req.body.slug = slug;
    }

    Object.assign(blog, req.body);
    await blog.save();

    await blog.populate('author', 'username firstName lastName avatar');

    res.json({
      message: req.body.plagiarismCheck 
        ? `Blog updated successfully. Plagiarism score: ${req.body.plagiarismCheck.score.toFixed(2)}%`
        : 'Blog updated successfully',
      blog,
      plagiarismCheck: req.body.plagiarismCheck || null
    });
  } catch (error) {
    console.error('Update blog error:', error);
    res.status(500).json({ message: 'Server error while updating blog' });
  }
});

// @route   DELETE /api/blogs/:id
// @desc    Delete a blog
// @access  Private (Author only - Writer or Admin)
router.delete('/:id', writerAuth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    // Check if user is the author
    if (blog.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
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

// @route   POST /api/blogs/:id/like
// @desc    Like/Unlike a blog
// @access  Private
router.post('/:id/like', auth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const likeIndex = blog.likes.findIndex(
      like => like.user.toString() === req.user.id
    );

    if (likeIndex > -1) {
      // Unlike
      blog.likes.splice(likeIndex, 1);
    } else {
      // Like
      blog.likes.push({ user: req.user.id });
    }

    await blog.save();

    res.json({
      message: likeIndex > -1 ? 'Blog unliked' : 'Blog liked',
      likeCount: blog.likes.length,
      isLiked: likeIndex === -1
    });
  } catch (error) {
    console.error('Like blog error:', error);
    res.status(500).json({ message: 'Server error while liking blog' });
  }
});

// @route   POST /api/blogs/:id/share
// @desc    Increment share count
// @access  Public
router.post('/:id/share', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    blog.shares += 1;
    await blog.save();

    res.json({ 
      message: 'Share count updated',
      shares: blog.shares 
    });
  } catch (error) {
    console.error('Share blog error:', error);
    res.status(500).json({ message: 'Server error while sharing blog' });
  }
});

module.exports = router;
