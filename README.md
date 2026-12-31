# VIBE Backend API

Complete Node.js/Express backend for VIBE Social Media Platform with MongoDB, Socket.IO, JWT authentication, and real-time features.

## 🚀 Features

- **Authentication**: JWT-based auth with bcrypt password hashing
- **User Management**: Profiles, follow/unfollow, search
- **Posts**: Create, like, comment, share posts and reels
- **Real-time Messaging**: Socket.IO-powered instant messaging
- **Notifications**: Real-time notifications for interactions
- **Admin Dashboard**: User and content management
- **Cloudinary Integration**: Image and video uploads
- **Security**: Helmet, CORS, rate limiting
- **Performance**: Compression, MongoDB indexing

## 📋 Prerequisites

- Node.js >= 16.0.0
- MongoDB database (MongoDB Atlas recommended)
- Cloudinary account for media uploads

## 🛠️ Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env`:
```env
PORT=5000
NODE_ENV=production
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CORS_ORIGINS=https://your-frontend.vercel.app,http://localhost:3000
```

4. Start the server:
```bash
# Production
npm start

# Development (with nodemon)
npm run dev
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/guest` - Guest login

### Users
- `GET /api/users/me` - Get current user profile
- `GET /api/users/:username` - Get user by username
- `PUT /api/users/profile` - Update profile
- `POST /api/users/:userId/follow` - Follow user
- `DELETE /api/users/:userId/follow` - Unfollow user
- `GET /api/users/search/:query` - Search users
- `GET /api/users/:userId/posts` - Get user posts

### Posts
- `POST /api/posts` - Create post
- `GET /api/posts/feed` - Get feed posts
- `GET /api/posts/reels` - Get reels
- `GET /api/posts/discover` - Get discover posts
- `GET /api/posts/:postId` - Get post by ID
- `POST /api/posts/:postId/like` - Like/unlike post
- `POST /api/posts/:postId/comments` - Add comment
- `DELETE /api/posts/:postId` - Delete post
- `POST /api/posts/:postId/save` - Save/unsave post

### Messages
- `GET /api/messages/conversations` - Get conversations
- `GET /api/messages/:userId` - Get messages with user
- `POST /api/messages` - Send message
- `DELETE /api/messages/:messageId` - Delete message

### Notifications
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:notificationId/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:notificationId` - Delete notification

### Admin (requires admin role)
- `GET /api/admin/stats` - Get dashboard stats
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:userId` - Update user
- `DELETE /api/admin/users/:userId` - Delete user
- `DELETE /api/admin/posts/:postId` - Delete post

## 🔌 Socket.IO Events

### Client → Server
- `typing:start` - User starts typing
- `typing:stop` - User stops typing
- `message:read` - Message read receipt
- `call:initiate` - Initiate video call
- `call:answer` - Answer video call
- `call:ice-candidate` - WebRTC ICE candidate
- `call:end` - End video call

### Server → Client
- `notification` - New notification
- `message` - New message
- `user:online` - User comes online
- `user:offline` - User goes offline
- `typing:start` - User is typing
- `typing:stop` - User stopped typing
- `message:read` - Message read
- `call:incoming` - Incoming call
- `call:answered` - Call answered
- `call:ice-candidate` - ICE candidate
- `call:ended` - Call ended

## 🔒 Security Features

- **Helmet**: Security headers
- **CORS**: Configurable origins
- **Rate Limiting**: Prevents abuse
- **JWT**: Secure authentication
- **bcrypt**: Password hashing
- **Input Validation**: Prevents injection attacks

## 📊 Database Models

- **User**: User profiles and relationships
- **Post**: Posts and reels with media
- **Message**: Direct messages
- **Notification**: User notifications

## 🚀 Deployment

### Deploy to Render

1. Create new Web Service on Render
2. Connect your GitHub repository
3. Set environment variables in Render dashboard
4. Deploy!

Render will automatically:
- Install dependencies
- Start the server
- Provide HTTPS endpoint

## 📝 Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `production` |
| `MONGODB_URI` | MongoDB connection | `mongodb+srv://...` |
| `JWT_SECRET` | JWT secret key | `random_string_here` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud | `your_cloud` |
| `CLOUDINARY_API_KEY` | Cloudinary key | `123456789` |
| `CLOUDINARY_API_SECRET` | Cloudinary secret | `abc123...` |
| `CORS_ORIGINS` | Allowed origins | `https://app.com,http://localhost:3000` |

## 🧪 Testing

Health check endpoint:
```bash
curl https://your-backend.onrender.com/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected",
  "uptime": 1234.56
}
```

## 📄 License

MIT
