# Deployment Guide - AI-Powered Digital Krishi Officer

This guide covers deploying the Krishi Officer application to various cloud platforms.

## 🚀 Production Deployment Options

### 1. Heroku Deployment

#### Prerequisites
- Heroku CLI installed
- Git repository

#### Backend Deployment
```bash
# Create Heroku app for backend
heroku create krishi-officer-api

# Add MongoDB Atlas addon
heroku addons:create mongolab:sandbox

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set OPENAI_API_KEY=your_openai_key
heroku config:set EMAIL_USER=your_email
heroku config:set EMAIL_PASS=your_password

# Deploy backend
cd backend
git init
git add .
git commit -m "Initial backend deployment"
heroku git:remote -a krishi-officer-api
git push heroku main
```

#### Frontend Deployment
```bash
# Build frontend
cd frontend
npm run build

# Deploy to Heroku or Netlify
# For Heroku:
heroku create krishi-officer-app
# Set build pack
heroku buildpacks:set mars/create-react-app
git push heroku main
```

### 2. Railway Deployment

#### Backend on Railway
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway new
railway add
railway deploy

# Set environment variables via Railway dashboard
```

### 3. Vercel + PlanetScale

#### Frontend on Vercel
```bash
npm i -g vercel
vercel

# Configure environment variables in Vercel dashboard
```

#### Database on PlanetScale
```bash
# Create PlanetScale database
npx @planetscale/cli database create krishi-officer

# Update MONGODB_URI to PlanetScale connection string
```

### 4. DigitalOcean Droplet

#### Server Setup
```bash
# Create Ubuntu 20.04 droplet
# SSH into droplet

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Install PM2 for process management
sudo npm install -g pm2

# Clone and setup application
git clone <your-repo-url>
cd krishi-officer-app
./setup.sh

# Configure environment
cp .env.template backend/.env
# Edit backend/.env with production values

# Start services
pm2 start backend/server.js --name "krishi-api"
pm2 save
pm2 startup
```

#### Nginx Configuration
```nginx
# /etc/nginx/sites-available/krishi-officer
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        root /path/to/krishi-officer-app/frontend/build;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 5. AWS Deployment

#### EC2 + RDS + S3
```bash
# Launch EC2 instance
# Setup RDS MongoDB-compatible database (DocumentDB)
# Create S3 bucket for file uploads

# Update environment variables
MONGODB_URI=mongodb://username:password@docdb-cluster.cluster-xyz.region.docdb.amazonaws.com:27017/krishi-officer?ssl=true&replicaSet=rs0&readPreference=secondaryPreferred&retryWrites=false
AWS_S3_BUCKET=krishi-officer-uploads
AWS_REGION=us-east-1
```

## 🔧 Environment Configuration

### Production Environment Variables

```bash
# Backend (.env)
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/krishi-officer

# OpenAI
OPENAI_API_KEY=sk-your-openai-key
OPENAI_MODEL=gpt-3.5-turbo

# Email Service
EMAIL_SERVICE=gmail
EMAIL_USER=your-production-email@gmail.com
EMAIL_PASS=your-app-password

# Security
JWT_SECRET=your-super-secure-jwt-secret-for-production
SESSION_SECRET=your-session-secret

# External APIs
PLANT_ID_API_KEY=your-plant-id-key
OPENWEATHER_API_KEY=your-weather-key

# CORS
ALLOWED_ORIGINS=https://your-domain.com,https://www.your-domain.com

# Logging
LOG_LEVEL=info
```

### Frontend Environment Variables

```bash
# Frontend (.env.production)
REACT_APP_API_URL=https://api.your-domain.com/api
REACT_APP_ENVIRONMENT=production
REACT_APP_GA_TRACKING_ID=your-google-analytics-id
```

## 🔒 Security Checklist

### Pre-Deployment Security
- [ ] All API keys are stored in environment variables
- [ ] CORS is configured for production domains only
- [ ] Rate limiting is enabled
- [ ] Input validation is implemented
- [ ] File upload restrictions are in place
- [ ] HTTPS is configured
- [ ] Security headers are set (Helmet.js)

### Post-Deployment Security
- [ ] Regular security updates
- [ ] Monitor logs for suspicious activity
- [ ] Backup database regularly
- [ ] Monitor API usage and rate limits
- [ ] Set up error tracking (Sentry)

## 📊 Monitoring & Analytics

### Application Monitoring
```bash
# Install monitoring tools
npm install --save @sentry/node @sentry/react

# Setup application performance monitoring
# Configure error tracking
# Setup uptime monitoring
```

### Database Monitoring
```bash
# MongoDB Atlas monitoring (recommended)
# Setup alerts for:
# - High CPU usage
# - Memory usage
# - Connection count
# - Slow queries
```

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: |
          npm install
          cd frontend && npm install
          cd ../backend && npm install
      
      - name: Run tests
        run: npm test
      
      - name: Build frontend
        run: cd frontend && npm run build
      
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: "krishi-officer-api"
          heroku_email: "your-email@example.com"
```

## 📱 Mobile App Deployment (Future)

### React Native Setup
```bash
# Future mobile app deployment
npx react-native init KrishiOfficerMobile
cd KrishiOfficerMobile

# Install additional dependencies for multi-language support
npm install react-native-voice react-native-image-picker

# Configure for multiple languages
# Setup push notifications
# Configure deep linking
```

## 🌍 CDN & Performance

### Content Delivery Network
```bash
# Setup CloudFlare for:
# - Static asset caching
# - DDoS protection
# - SSL termination
# - Global content delivery

# Optimize images for web
# Enable gzip compression
# Setup browser caching headers
```

## 📈 Scaling Considerations

### Load Balancing
```bash
# Setup load balancer for multiple backend instances
# Configure session persistence
# Database connection pooling
# Implement caching (Redis)
```

### Database Scaling
```bash
# MongoDB replica sets
# Sharding for large datasets
# Read replicas for improved performance
# Index optimization
```

## 🛠️ Maintenance

### Regular Tasks
- [ ] Update dependencies monthly
- [ ] Review and rotate API keys quarterly
- [ ] Database backup verification
- [ ] Performance monitoring review
- [ ] Security audit (annual)
- [ ] User feedback review and feature updates

### Emergency Procedures
- [ ] Database restore procedure
- [ ] API key compromise response
- [ ] Server failure recovery
- [ ] DDoS attack mitigation

---

**Production Deployment Checklist**
- [ ] Environment variables configured
- [ ] Database setup and secured
- [ ] Domain and SSL configured
- [ ] Monitoring and logging enabled
- [ ] Backup strategy implemented
- [ ] CI/CD pipeline configured
- [ ] Performance testing completed
- [ ] Security audit passed
- [ ] Documentation updated
- [ ] Team training completed

For support during deployment, contact: support@krishiofficer.com