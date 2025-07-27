# 🚀 Production Deployment Guide

This guide covers deploying the City Transfer application to production environments.

## 📋 Pre-Deployment Checklist

### ✅ Environment Variables
Ensure all production environment variables are properly configured:

```bash
# Required for production
VITE_SUPABASE_URL=https://your-production-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-production-anon-key
VITE_STRIPE_PUBLISHABLE_KEY=your-production-stripe-key

# Optional: Analytics and monitoring
VITE_APP_ENV=production
VITE_APP_VERSION=1.0.0
```

### ✅ Database Setup
1. **Run all migrations** in your production Supabase database:
   ```sql
   -- Run these in your Supabase SQL Editor
   -- 1. Complete booking system
   -- 2. Driver operation hours
   -- 3. Driver approval system
   -- 4. Updated bookings view with driver info
   ```

2. **Configure Row Level Security (RLS)** policies
3. **Set up storage buckets** for driver documents
4. **Deploy edge functions** for payment processing

### ✅ Security Configuration
1. **Environment variables** are properly set and secured
2. **API keys** are production keys (not development)
3. **CORS settings** are configured for your domain
4. **Security headers** are enabled

## 🏗️ Build Process

### Local Build Test
```bash
# Install dependencies
npm install

# Run production build
npm run build

# Test the build locally
npm run preview
```

### Build Output
The build creates a `dist/` folder containing:
- `index.html` - Main entry point
- `assets/` - Compiled CSS and JavaScript
- Optimized and minified code for production

## 🌐 Deployment Options

### 1. Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Or connect to GitHub for automatic deployments
```

**Environment Variables in Vercel:**
- Go to Project Settings > Environment Variables
- Add all required environment variables
- Set production environment

### 2. Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

**Environment Variables in Netlify:**
- Go to Site Settings > Environment Variables
- Add all required environment variables

### 3. AWS S3 + CloudFront
```bash
# Build the project
npm run build

# Upload to S3
aws s3 sync dist/ s3://your-bucket-name

# Configure CloudFront for HTTPS and caching
```

### 4. Docker Deployment
```dockerfile
# Dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 🔧 Post-Deployment Configuration

### 1. Domain Configuration
- Set up custom domain in your hosting provider
- Configure SSL/HTTPS certificates
- Update CORS settings in Supabase for your domain

### 2. Monitoring Setup
- Set up error tracking (Sentry, LogRocket)
- Configure performance monitoring
- Set up uptime monitoring

### 3. Database Monitoring
- Monitor Supabase usage and limits
- Set up alerts for storage and bandwidth
- Monitor edge function performance

## 🚨 Production Security Checklist

### ✅ Environment Security
- [ ] All API keys are production keys
- [ ] Environment variables are encrypted
- [ ] No development keys in production
- [ ] Database connection uses SSL

### ✅ Application Security
- [ ] HTTPS is enforced
- [ ] Security headers are configured
- [ ] CORS is properly configured
- [ ] Rate limiting is in place

### ✅ Data Security
- [ ] RLS policies are active
- [ ] File uploads are restricted
- [ ] Payment data is PCI compliant
- [ ] User data is encrypted

## 📊 Performance Optimization

### Build Optimization
- Code splitting is implemented
- Assets are optimized and compressed
- Bundle size is monitored
- Lazy loading is used where appropriate

### Runtime Optimization
- Images are optimized
- Caching strategies are implemented
- CDN is configured
- Database queries are optimized

## 🔍 Monitoring and Maintenance

### Health Checks
- Set up health check endpoints
- Monitor application performance
- Track error rates and response times
- Monitor database performance

### Regular Maintenance
- Keep dependencies updated
- Monitor security advisories
- Regular database backups
- Performance audits

## 🆘 Troubleshooting

### Common Issues

**Build Failures:**
- Check environment variables
- Verify all dependencies are installed
- Check for TypeScript errors

**Runtime Errors:**
- Check browser console for errors
- Verify API endpoints are accessible
- Check database connectivity

**Performance Issues:**
- Monitor bundle size
- Check for memory leaks
- Optimize database queries

### Support
For deployment issues:
1. Check the application logs
2. Verify environment configuration
3. Test locally with production settings
4. Contact the development team

## 📈 Analytics and Tracking

### Recommended Tools
- **Google Analytics** - User behavior tracking
- **Sentry** - Error tracking and monitoring
- **LogRocket** - Session replay and debugging
- **Supabase Analytics** - Database performance

### Setup Instructions
1. Add tracking codes to `index.html`
2. Configure environment variables for analytics
3. Set up custom events for important actions
4. Monitor conversion funnels

---

**Last Updated:** January 2025
**Version:** 1.0.0 