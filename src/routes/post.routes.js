import express from 'express';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Create post
router.post('/', protect, async (req, res) => {
  try {
    const { caption, media, tags, location, isReel } = req.body;

    const post = await Post.create({
      author: req.user._id,
      caption,
      media,
      tags,
      location,
      isReel
    });

    await User.findByIdAndUpdate(req.user._id, {
      $push: { posts: post._id }
    });

    const populatedPost = await Post.findById(post._id)
      .populate('author', 'username fullName avatar isVerified');

    res.status(201).json(populatedPost);
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// Get feed posts
router.get('/feed', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.user._id);
    const followingIds = user.following;

    const posts = await Post.find({
      $or: [
        { author: { $in: followingIds } },
        { author: user._id }
      ],
      isHidden: false,
      isReel: false
    })
    .populate('author', 'username fullName avatar isVerified')
    .populate('comments.user', 'username fullName avatar isVerified')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch feed' });
  }
});

// Get reels
router.get('/reels', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reels = await Post.find({ isReel: true, isHidden: false })
      .populate('author', 'username fullName avatar isVerified')
      .populate('comments.user', 'username fullName avatar isVerified')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json(reels);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reels' });
  }
});

// Get discover posts
router.get('/discover', protect, async (req, res) => {
  try {
    const posts = await Post.find({ isHidden: false })
      .populate('author', 'username fullName avatar isVerified')
      .sort({ likes: -1, viewCount: -1, createdAt: -1 })
      .limit(30);

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch discover posts' });
  }
});

// Get post by ID
router.get('/:postId', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId)
      .populate('author', 'username fullName avatar isVerified')
      .populate('comments.user', 'username fullName avatar isVerified');

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Increment view count
    post.viewCount += 1;
    await post.save();

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// Like post
router.post('/:postId/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const likeIndex = post.likes.indexOf(req.user._id);

    if (likeIndex > -1) {
      // Unlike
      post.likes.splice(likeIndex, 1);
    } else {
      // Like
      post.likes.push(req.user._id);

      // Send notification
      if (!post.author.equals(req.user._id)) {
        const io = req.app.get('io');
        io.to(post.author.toString()).emit('notification', {
          type: 'like',
          sender: req.user,
          post: post._id,
          message: `${req.user.username} liked your post`
        });
      }
    }

    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: 'Failed to like post' });
  }
});

// Comment on post
router.post('/:postId/comments', protect, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    post.comments.push({
      user: req.user._id,
      text: text.trim()
    });

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate('comments.user', 'username fullName avatar isVerified');

    // Send notification
    if (!post.author.equals(req.user._id)) {
      const io = req.app.get('io');
      io.to(post.author.toString()).emit('notification', {
        type: 'comment',
        sender: req.user,
        post: post._id,
        message: `${req.user.username} commented on your post`
      });
    }

    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// Delete post
router.delete('/:postId', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (!post.author.equals(req.user._id) && !req.user.isAdmin) {
      return res.status(403).json({ error: 'Not authorized to delete this post' });
    }

    await post.deleteOne();

    await User.findByIdAndUpdate(post.author, {
      $pull: { posts: post._id }
    });

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

// Save post
router.post('/:postId/save', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    const saveIndex = user.savedPosts.indexOf(req.params.postId);

    if (saveIndex > -1) {
      user.savedPosts.splice(saveIndex, 1);
    } else {
      user.savedPosts.push(req.params.postId);
    }

    await user.save();
    res.json({ saved: saveIndex === -1 });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save post' });
  }
});

export default router;
