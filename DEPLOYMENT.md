# 🚀 Memrise Language Learning App - Vercel Deployment Guide

## Prerequisites

Before deploying to Vercel, ensure you have:

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **Git Repository**: Your code should be in a Git repository (GitHub, GitLab, or Bitbucket)
3. **Node.js**: Version 18+ installed locally

## 📋 Deployment Steps

### Method 1: Vercel CLI (Recommended)

#### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

#### Step 2: Login to Vercel
```bash
vercel login
```

#### Step 3: Deploy from your project directory
```bash
cd /path/to/your/memrise-project
vercel --prod
```

#### Step 4: Follow the prompts
- Link to existing project or create new one
- Choose project name
- Select build settings (should auto-detect Next.js)

### Method 2: Vercel Dashboard

#### Step 1: Connect Repository
1. Go to [vercel.com](https://vercel.com)
2. Click "Import Project"
3. Connect your Git repository (GitHub/GitLab/Bitbucket)
4. Select the repository containing your Memrise app

#### Step 2: Configure Build Settings
```json
{
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "installCommand": "npm install",
  "outputDirectory": ".next",
  "nodeVersion": "18.x"
}
```

#### Step 3: Environment Variables
Add these environment variables in Vercel dashboard:

```env
NEXT_PUBLIC_APP_URL=https://your-app-name.vercel.app
NEXT_PUBLIC_SOCKET_URL=wss://your-socket-server.vercel.app
NEXTAUTH_SECRET=your-nextauth-secret-here
NEXTAUTH_URL=https://your-app-name.vercel.app
```

#### Step 4: Deploy
Click "Deploy" and wait for the build to complete!

## ⚙️ Configuration Files

### vercel.json (Already Created)
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/next"
    }
  ],
  "functions": {
    "src/app/**/*.js": {
      "maxDuration": 10
    }
  },
  "regions": ["fra1"],
  "env": {
    "NEXT_PUBLIC_APP_URL": "https://memrise-language-app.vercel.app"
  }
}
```

### next.config.ts (Already Optimized)
- ✅ Static optimization enabled
- ✅ Image optimization configured
- ✅ Bundle analysis ready
- ✅ Environment variables set up

## 🌐 Environment Variables Setup

### Required Variables:
```env
NEXT_PUBLIC_APP_URL=https://your-deployment-url.vercel.app
NEXT_PUBLIC_SOCKET_URL=wss://your-socket-server.vercel.app
NEXTAUTH_SECRET=generate-a-secure-random-string
NEXTAUTH_URL=https://your-deployment-url.vercel.app
```

### Optional Variables:
```env
OPENAI_API_KEY=your-openai-key-for-ai-features
GOOGLE_TRANSLATE_API_KEY=your-google-translate-key
ANALYTICS_ID=your-analytics-tracking-id
```

## 🔧 Build Optimization

### Pre-deployment Checklist:
- [ ] All dependencies installed
- [ ] No TypeScript errors
- [ ] No ESLint errors
- [ ] Images optimized
- [ ] Environment variables configured
- [ ] Database connections ready (if using)

### Performance Optimizations Applied:
- ✅ Code splitting enabled
- ✅ Image optimization configured
- ✅ Bundle size optimized
- ✅ Static generation where possible
- ✅ CDN-ready assets

## 🚨 Troubleshooting

### Common Issues:

#### 1. Build Fails
```bash
# Check for build errors locally first
npm run build

# Common fixes:
# - Check TypeScript errors: npm run type-check
# - Check ESLint: npm run lint
# - Clear cache: rm -rf .next && npm run build
```

#### 2. Runtime Errors
```bash
# Check Vercel function logs
vercel logs your-deployment-url

# Common causes:
# - Missing environment variables
# - Database connection issues
# - API route errors
```

#### 3. Performance Issues
```bash
# Analyze bundle size
npm install --save-dev @next/bundle-analyzer
ANALYZE=true npm run build
```

## 📊 Post-Deployment

### Monitoring:
1. **Vercel Analytics**: Built-in performance monitoring
2. **Error Tracking**: Vercel function logs
3. **Performance**: Core Web Vitals in Vercel dashboard

### Maintenance:
1. **Automatic Deployments**: Push to main branch auto-deploys
2. **Rollback**: Easy rollback to previous versions
3. **Custom Domains**: Add custom domain in Vercel dashboard

## 🔗 Useful Links

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [Vercel CLI Reference](https://vercel.com/docs/cli)
- [Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)

## 🎯 Deployment Checklist

- [ ] Vercel account created
- [ ] Repository connected to Vercel
- [ ] Environment variables configured
- [ ] Build settings verified
- [ ] Domain configured (optional)
- [ ] SSL certificate enabled
- [ ] Analytics enabled
- [ ] Error monitoring set up

## 🚀 Quick Deploy Commands

```bash
# Deploy to production
vercel --prod

# Deploy to staging
vercel

# List deployments
vercel ls

# Remove deployment
vercel rm your-deployment-url
```

## 💡 Pro Tips

1. **Custom Domain**: Use a custom domain for better branding
2. **Preview Deployments**: Every PR creates a preview deployment
3. **Edge Functions**: Consider using Vercel Edge Functions for better performance
4. **Analytics**: Enable Vercel Analytics for detailed insights
5. **Security**: Use Vercel's built-in security headers

---

**🎉 Happy Deploying!**

Your Memrise Language Learning App will be live and ready to help users learn languages worldwide! 🚀
