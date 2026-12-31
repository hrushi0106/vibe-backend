# VIBE Backend Deployment Guide

## 🚀 Deploy to Render

### Option 1: Automatic Deployment (Recommended)

1. **Push to GitHub**:
```bash
cd vibe-backend
git init
git add .
git commit -m "Initial VIBE backend"
git branch -M main
git remote add origin https://github.com/yourusername/vibe-backend.git
git push -u origin main
```

2. **Connect to Render**:
   - Go to https://dashboard.render.com
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Render will auto-detect settings from `render.yaml`

3. **Configure Environment Variables** in Render Dashboard:
   - `MONGODB_URI` - Your MongoDB connection string
   - `CLOUDINARY_CLOUD_NAME` - `djdeuimj`
   - `CLOUDINARY_API_KEY` - `11524686172757`
   - `CLOUDINARY_API_SECRET` - Your Cloudinary API secret
   - `CORS_ORIGINS` - `https://vibe-web-rouge.vercel.app`

4. **Deploy**: Click "Create Web Service"

### Option 2: Using Render CLI

```bash
# Install Render CLI
npm install -g render-cli

# Login
render login

# Create service
render create web \
  --name vibe-backend \
  --runtime node \
  --buildCommand "npm install" \
  --startCommand "npm start" \
  --plan free

# Set environment variables
render env:set MONGODB_URI="your_mongodb_uri"
render env:set CLOUDINARY_CLOUD_NAME="djdeuimj"
render env:set CLOUDINARY_API_KEY="11524686172757"
render env:set CLOUDINARY_API_SECRET="your_secret"
render env:set CORS_ORIGINS="https://vibe-web-rouge.vercel.app"

# Deploy
render deploy
```

### Option 3: Manual Setup

1. Create new Web Service on Render dashboard
2. **Build Command**: `npm install`
3. **Start Command**: `npm start`
4. **Plan**: Free
5. **Health Check Path**: `/api/health`
6. Add environment variables manually

## 🗄️ MongoDB Setup

### Using MongoDB Atlas (Free Tier)

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create a free cluster (M0 Sandbox)
3. Create database user with password
4. Add `0.0.0.0/0` to IP whitelist (allow from anywhere)
5. Get connection string:
   ```
   mongodb+srv://<username>:<password>@cluster.mongodb.net/vibe?retryWrites=true&w=majority
   ```
6. Add to Render as `MONGODB_URI` environment variable

## ☁️ Cloudinary Setup

Your credentials (from frontend):
- **Cloud Name**: `djdeuimj`
- **API Key**: `11524686172757`
- **API Secret**: Get from https://cloudinary.com/console

## 🔐 Security Checklist

- ✅ Use strong `JWT_SECRET` (Render auto-generates)
- ✅ Set proper `CORS_ORIGINS` (only your frontend domains)
- ✅ Enable MongoDB IP whitelist
- ✅ Use environment variables (never commit secrets)
- ✅ Enable HTTPS (Render provides automatically)

## 🧪 Testing After Deployment

1. **Health Check**:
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

2. **Test Registration**:
```bash
curl -X POST https://your-backend.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123","fullName":"Test User"}'
```

3. **WebSocket Test**: Open browser console on your frontend and check Socket.IO connection

## 🔄 Updating After Deployment

Your backend URLs will be:
- **API**: `https://vibe-backend-xxx.onrender.com`
- **WebSocket**: `wss://vibe-backend-xxx.onrender.com`

Update these in your frontend's Vercel environment variables:
```bash
vercel env rm VITE_API_BASE_URL production
echo "https://vibe-backend-xxx.onrender.com/api" | vercel env add VITE_API_BASE_URL production

vercel env rm VITE_SOCKET_URL production
echo "wss://vibe-backend-xxx.onrender.com" | vercel env add VITE_SOCKET_URL production

# Redeploy frontend
vercel --prod
```

## ⚠️ Free Tier Limitations

Render Free Tier:
- Spins down after 15 minutes of inactivity
- First request after spin-down takes ~30 seconds
- 750 hours/month (enough for 1 service)
- Upgrade to paid plan for always-on service

## 📊 Monitoring

- **Logs**: https://dashboard.render.com → Your Service → Logs
- **Metrics**: Dashboard shows CPU, memory, request count
- **Alerts**: Configure email alerts for downtime

## 🆘 Troubleshooting

### "Cannot connect to MongoDB"
- Check `MONGODB_URI` is correct
- Verify MongoDB Atlas IP whitelist includes `0.0.0.0/0`
- Check database user permissions

### "CORS error"
- Verify `CORS_ORIGINS` includes your frontend URL
- Check no trailing slashes in URLs

### "WebSocket connection failed"
- Ensure using `wss://` (not `ws://`) for HTTPS backend
- Check Socket.IO client configuration in frontend

### "Service unavailable"
- Free tier spun down - wait 30 seconds for cold start
- Check logs for errors
- Verify health check endpoint is responding

## 📞 Support

- Render Docs: https://render.com/docs
- MongoDB Docs: https://docs.mongodb.com/
- Need help? Check backend logs first!
