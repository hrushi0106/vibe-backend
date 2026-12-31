import express from 'express';
import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';
import { createAccountLimiter, loginLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Register
router.post('/register', createAccountLimiter, async (req, res) => {
  try {
    const { username, email, password, fullName } = req.body;

    // Validation
    if (!username || !email || !password || !fullName) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user exists
    const userExists = await User.findOne({ 
      $or: [{ email }, { username: username.toLowerCase() }] 
    });

    if (userExists) {
      return res.status(400).json({ 
        error: userExists.email === email ? 'Email already in use' : 'Username already taken' 
      });
    }

    // Create user
    const user = await User.create({
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password,
      fullName
    });

    const token = generateToken(user._id);

    res.status(201).json({
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar,
        isVerified: user.isVerified,
        isAdmin: user.isAdmin
      },
      token
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    res.json({
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar,
        bio: user.bio,
        isVerified: user.isVerified,
        isAdmin: user.isAdmin,
        followers: user.followers.length,
        following: user.following.length
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Guest Login
router.post('/guest', async (req, res) => {
  try {
    const guestUsername = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const user = await User.create({
      username: guestUsername,
      email: `${guestUsername}@guest.vibe.com`,
      password: Math.random().toString(36),
      fullName: 'Guest User',
      isGuest: true
    });

    const token = generateToken(user._id);

    res.status(201).json({
      user: {
        _id: user._id,
        username: user.username,
        fullName: user.fullName,
        avatar: user.avatar,
        isGuest: true
      },
      token
    });
  } catch (error) {
    console.error('Guest login error:', error);
    res.status(500).json({ error: 'Guest login failed' });
  }
});

export default router;
