const express = require('express');
const Comment = require('../models/Comment');
const Blog = require('../models/Blog');
const { auth, adminAuth } = require('../middleware/auth');
const { validateComment } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/comments/:blogId
// @desc    Get comments for a blog
// @access  Public
router.get('/:blogId', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const comments = await Comment.find({ 
      blog: req.params.blogId,
      parentComment: null,
      isApproved: true
    })
      .populate('author', 'username firstName lastName avatar')
      .populate({
        path: 'replies',
        populate: {
          path: 'author',
          select: 'username firstName lastName avatar'
        }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Comment.countDocuments({ 
      blog: req.params.blogId,
      parentComment: null,
      isApproved: true
    });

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
    console.error('Get comments error:', error);
    res.status(500).json({ message: 'Server error while fetching comments' });
  }
});

// @route   POST /api/comments/:blogId
// @desc    Add a comment to a blog
// @access  Private
router.post('/:blogId', auth, validateComment, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.blogId);
    
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const comment = new Comment({
      content: req.body.content,
      author: req.user.id,
      blog: req.params.blogId,
      parentComment: req.body.parentComment || null
    });

    await comment.save();
    await comment.populate('author', 'username firstName lastName avatar');

    // If it's a reply, add it to parent comment's replies
    if (req.body.parentComment) {
      await Comment.findByIdAndUpdate(
        req.body.parentComment,
        { $push: { replies: comment._id } }
      );
    }

    res.status(201).json({
      message: 'Comment added successfully',
      comment
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Server error while adding comment' });
  }
});

// @route   PUT /api/comments/:id
// @desc    Update a comment
// @access  Private (Author or Admin)
router.put('/:id', auth, validateComment, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Allow admin or comment author to edit
    if (comment.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. You can only edit your own comments.' });
    }

    comment.content = req.body.content;
    
    // If admin is editing, mark it as moderated
    if (req.user.role === 'admin' && comment.author.toString() !== req.user.id) {
      comment.moderatedBy = req.user.id;
      comment.moderatedAt = new Date();
    }
    
    await comment.save();

    await comment.populate('author', 'username firstName lastName avatar');

    res.json({
      message: 'Comment updated successfully',
      comment
    });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({ message: 'Server error while updating comment' });
  }
});

// @route   DELETE /api/comments/:id
// @desc    Delete a comment
// @access  Private (Author or Admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Allow admin or comment author to delete
    if (comment.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. You can only delete your own comments.' });
    }

    // Delete replies if it's a parent comment
    if (!comment.parentComment) {
      await Comment.deleteMany({ parentComment: comment._id });
    } else {
      // Remove from parent's replies array
      await Comment.findByIdAndUpdate(
        comment.parentComment,
        { $pull: { replies: comment._id } }
      );
    }

    await comment.deleteOne();

    const action = req.user.role === 'admin' && comment.author.toString() !== req.user.id 
      ? 'Comment deleted by admin' 
      : 'Comment deleted successfully';

    res.json({ message: action });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ message: 'Server error while deleting comment' });
  }
});

// @route   POST /api/comments/:id/like
// @desc    Like/Unlike a comment
// @access  Private
router.post('/:id/like', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const likeIndex = comment.likes.findIndex(
      like => like.user.toString() === req.user.id
    );

    if (likeIndex > -1) {
      comment.likes.splice(likeIndex, 1);
    } else {
      comment.likes.push({ user: req.user.id });
    }

    await comment.save();

    res.json({
      message: likeIndex > -1 ? 'Comment unliked' : 'Comment liked',
      likeCount: comment.likes.length,
      isLiked: likeIndex === -1
    });
  } catch (error) {
    console.error('Like comment error:', error);
    res.status(500).json({ message: 'Server error while liking comment' });
  }
});

// @route   GET /api/comments/admin/all
// @desc    Get all comments for admin management
// @access  Private (Admin only)
router.get('/admin/all', adminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status || '';
    const search = req.query.search || '';

    let query = {};
    
    // Filter by approval status
    if (status === 'approved') {
      query.isApproved = true;
    } else if (status === 'pending') {
      query.isApproved = false;
    } else if (status === 'flagged') {
      query.isFlagged = true;
    }

    // Search functionality
    if (search) {
      query.content = { $regex: search, $options: 'i' };
    }

    const comments = await Comment.find(query)
      .populate('author', 'username firstName lastName avatar email')
      .populate('blog', 'title slug')
      .populate('moderatedBy', 'username firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Comment.countDocuments(query);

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
    console.error('Get admin comments error:', error);
    res.status(500).json({ message: 'Server error while fetching comments' });
  }
});

// @route   PUT /api/comments/admin/:id/approve
// @desc    Approve/Reject a comment
// @access  Private (Admin only)
router.put('/admin/:id/approve', adminAuth, async (req, res) => {
  try {
    const { isApproved } = req.body;
    
    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { 
        isApproved,
        moderatedBy: req.user.id,
        moderatedAt: new Date()
      },
      { new: true }
    ).populate('author', 'username firstName lastName');

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    res.json({
      message: `Comment ${isApproved ? 'approved' : 'rejected'} successfully`,
      comment
    });
  } catch (error) {
    console.error('Approve comment error:', error);
    res.status(500).json({ message: 'Server error while moderating comment' });
  }
});

// @route   PUT /api/comments/admin/:id/flag
// @desc    Flag/Unflag a comment
// @access  Private (Admin only)
router.put('/admin/:id/flag', adminAuth, async (req, res) => {
  try {
    const { isFlagged, flagReason } = req.body;
    
    const updateData = {
      isFlagged,
      moderatedBy: req.user.id,
      moderatedAt: new Date()
    };

    if (isFlagged && flagReason) {
      updateData.flagReason = flagReason;
    } else if (!isFlagged) {
      updateData.flagReason = undefined;
    }

    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('author', 'username firstName lastName');

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    res.json({
      message: `Comment ${isFlagged ? 'flagged' : 'unflagged'} successfully`,
      comment
    });
  } catch (error) {
    console.error('Flag comment error:', error);
    res.status(500).json({ message: 'Server error while flagging comment' });
  }
});

// @route   DELETE /api/comments/admin/bulk
// @desc    Bulk delete comments
// @access  Private (Admin only)
router.delete('/admin/bulk', adminAuth, async (req, res) => {
  try {
    const { commentIds } = req.body;

    if (!commentIds || !Array.isArray(commentIds) || commentIds.length === 0) {
      return res.status(400).json({ message: 'Please provide comment IDs to delete' });
    }

    // Find all comments to be deleted
    const comments = await Comment.find({ _id: { $in: commentIds } });
    
    // Delete all replies for parent comments
    const parentComments = comments.filter(comment => !comment.parentComment);
    for (const parentComment of parentComments) {
      await Comment.deleteMany({ parentComment: parentComment._id });
    }

    // Remove replies from parent comments
    const replyComments = comments.filter(comment => comment.parentComment);
    for (const replyComment of replyComments) {
      await Comment.findByIdAndUpdate(
        replyComment.parentComment,
        { $pull: { replies: replyComment._id } }
      );
    }

    // Delete the selected comments
    const result = await Comment.deleteMany({ _id: { $in: commentIds } });

    res.json({
      message: `${result.deletedCount} comments deleted successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Bulk delete comments error:', error);
    res.status(500).json({ message: 'Server error while deleting comments' });
  }
});

module.exports = router;
