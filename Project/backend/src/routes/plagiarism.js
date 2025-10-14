const express = require('express');
const plagiarismService = require('../services/plagiarismService');
const { auth, writerAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/plagiarism/check
// @desc    Check content for plagiarism
// @access  Private (Writer or Admin)
router.post('/check', writerAuth, async (req, res) => {
  try {
    const { content, title, blogId } = req.body;

    if (!content || !title) {
      return res.status(400).json({ 
        message: 'Content and title are required for plagiarism check' 
      });
    }

    // Minimum content length requirement
    if (content.length < 100) {
      return res.status(400).json({ 
        message: 'Content is too short for plagiarism check (minimum 100 characters)' 
      });
    }

    console.log('Performing plagiarism check...');
    const result = await plagiarismService.checkPlagiarism(content, title, blogId);

    res.json({
      success: true,
      plagiarismCheck: result
    });

  } catch (error) {
    console.error('Plagiarism check error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to perform plagiarism check',
      error: error.message 
    });
  }
});

// @route   POST /api/plagiarism/quick-check
// @desc    Quick plagiarism check (faster, less comprehensive)
// @access  Private (Writer or Admin)
router.post('/quick-check', writerAuth, async (req, res) => {
  try {
    const { content, blogId } = req.body;

    if (!content) {
      return res.status(400).json({ 
        message: 'Content is required for plagiarism check' 
      });
    }

    if (content.length < 100) {
      return res.json({
        success: true,
        score: 0,
        isPlagiarized: false,
        message: 'Content too short to check'
      });
    }

    const result = await plagiarismService.quickCheck(content, blogId);

    res.json({
      success: true,
      ...result
    });

  } catch (error) {
    console.error('Quick plagiarism check error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to perform quick plagiarism check',
      error: error.message 
    });
  }
});

// @route   GET /api/plagiarism/blog/:blogId
// @desc    Get plagiarism report for a specific blog
// @access  Private (Admin or Author)
router.get('/blog/:blogId', auth, async (req, res) => {
  try {
    const Blog = require('../models/Blog');
    const blog = await Blog.findById(req.params.blogId)
      .select('plagiarismCheck title author')
      .populate('author', 'username');

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    // Check if user is admin or author
    if (req.user.role !== 'admin' && blog.author._id.toString() !== req.user.id) {
      return res.status(403).json({ 
        message: 'You do not have permission to view this plagiarism report' 
      });
    }

    if (!blog.plagiarismCheck || blog.plagiarismCheck.status === 'not_checked') {
      return res.json({
        success: true,
        message: 'No plagiarism check has been performed on this blog',
        plagiarismCheck: null
      });
    }

    res.json({
      success: true,
      plagiarismCheck: blog.plagiarismCheck
    });

  } catch (error) {
    console.error('Get plagiarism report error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to get plagiarism report',
      error: error.message 
    });
  }
});

module.exports = router;
