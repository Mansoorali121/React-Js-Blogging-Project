const express = require('express');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Follow a user
router.post('/follow/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    // Prevent users from following themselves
    if (userId === currentUserId) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    // Check if target user exists
    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already following
    const currentUser = await User.findById(currentUserId);
    if (currentUser.followedUsers.includes(userId)) {
      return res.status(400).json({ message: 'You are already following this user' });
    }

    // Add to following list and followers list
    await User.findByIdAndUpdate(currentUserId, {
      $addToSet: { followedUsers: userId }
    });

    await User.findByIdAndUpdate(userId, {
      $addToSet: { followers: currentUserId }
    });

    res.json({ 
      message: 'Successfully followed user',
      isFollowing: true
    });
  } catch (error) {
    console.error('Follow error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Unfollow a user
router.post('/unfollow/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    // Remove from following list and followers list
    await User.findByIdAndUpdate(currentUserId, {
      $pull: { followedUsers: userId }
    });

    await User.findByIdAndUpdate(userId, {
      $pull: { followers: currentUserId }
    });

    res.json({ 
      message: 'Successfully unfollowed user',
      isFollowing: false
    });
  } catch (error) {
    console.error('Unfollow error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get following status
router.get('/status/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    const currentUser = await User.findById(currentUserId);
    const isFollowing = currentUser.followedUsers.includes(userId);

    res.json({ isFollowing });
  } catch (error) {
    console.error('Follow status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove a follower (for profile management)
router.delete('/remove-follower/:followerId', auth, async (req, res) => {
  try {
    const { followerId } = req.params;
    const currentUserId = req.user.id;

    // Remove follower from current user's followers list
    await User.findByIdAndUpdate(currentUserId, {
      $pull: { followers: followerId }
    });

    // Remove current user from follower's following list
    await User.findByIdAndUpdate(followerId, {
      $pull: { followedUsers: currentUserId }
    });

    res.json({ message: 'Follower removed successfully' });
  } catch (error) {
    console.error('Remove follower error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's followers
router.get('/followers/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const user = await User.findById(userId).select('followers');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const totalFollowers = user.followers.length;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get paginated followers
    const followerIds = user.followers.slice(skip, skip + parseInt(limit));
    const followers = await User.find({ _id: { $in: followerIds } })
      .select('username firstName lastName avatar bio');

    res.json({
      followers,
      totalFollowers,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalFollowers / parseInt(limit))
    });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's following
router.get('/following/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const user = await User.findById(userId).select('followedUsers');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const totalFollowing = user.followedUsers.length;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get paginated following
    const followingIds = user.followedUsers.slice(skip, skip + parseInt(limit));
    const following = await User.find({ _id: { $in: followingIds } })
      .select('username firstName lastName avatar bio');

    res.json({
      following,
      totalFollowing,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalFollowing / parseInt(limit))
    });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
