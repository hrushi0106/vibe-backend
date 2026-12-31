import express from 'express';
import Message from '../models/Message.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get conversations
router.get('/conversations', protect, async (req, res) => {
  try {
    const messages = await Message.aggregate([
      {
        $match: {
          $or: [
            { sender: req.user._id },
            { recipient: req.user._id }
          ],
          isDeleted: false
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ['$sender', req.user._id] },
              '$recipient',
              '$sender'
            ]
          },
          lastMessage: { $first: '$$ROOT' }
        }
      },
      {
        $replaceRoot: { newRoot: '$lastMessage' }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'sender',
          foreignField: '_id',
          as: 'sender'
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'recipient',
          foreignField: '_id',
          as: 'recipient'
        }
      },
      {
        $unwind: '$sender'
      },
      {
        $unwind: '$recipient'
      }
    ]);

    res.json(messages);
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// Get messages with a user
router.get('/:userId', protect, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, recipient: req.params.userId },
        { sender: req.params.userId, recipient: req.user._id }
      ],
      isDeleted: false
    })
    .populate('sender', 'username fullName avatar isVerified')
    .populate('recipient', 'username fullName avatar isVerified')
    .sort({ createdAt: 1 })
    .limit(100);

    // Mark messages as read
    await Message.updateMany(
      { 
        sender: req.params.userId, 
        recipient: req.user._id,
        isRead: false 
      },
      { 
        isRead: true,
        readAt: new Date()
      }
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Send message
router.post('/', protect, async (req, res) => {
  try {
    const { recipient, text, media, mediaType } = req.body;

    if (!recipient || (!text && !media)) {
      return res.status(400).json({ error: 'Recipient and message content are required' });
    }

    const message = await Message.create({
      sender: req.user._id,
      recipient,
      text,
      media,
      mediaType
    });

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'username fullName avatar isVerified')
      .populate('recipient', 'username fullName avatar isVerified');

    // Send via Socket.IO
    const io = req.app.get('io');
    io.to(recipient).emit('message', populatedMessage);

    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Delete message
router.delete('/:messageId', protect, async (req, res) => {
  try {
    const message = await Message.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    if (!message.sender.equals(req.user._id)) {
      return res.status(403).json({ error: 'Not authorized to delete this message' });
    }

    message.isDeleted = true;
    await message.save();

    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

export default router;
