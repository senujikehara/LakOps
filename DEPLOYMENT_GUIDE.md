# 🌐 Deployment Guide - LakOps

Complete guide for deploying your LakOps Issue Tracking System to production.

## 🎯 Pre-Deployment Checklist

- [ ] All features tested locally
- [ ] Environment variables documented
- [ ] Database schema is finalized
- [ ] Telegram bot tested
- [ ] Images upload/display correctly
- [ ] Dark/Light mode works
- [ ] Mobile responsive design verified
- [ ] No console errors in browser

## 🚀 Deployment Options

### Option 1: Vercel (Recommended) ⭐

**Pros**: Free tier, automatic deployments, built for Next.js, CDN included
**Best for**: Most use cases

#### Step-by-Step Vercel Deployment

1. **Prepare Your Repository**
   ```bash
   # Initialize git if not already done
   git init
   git add .
   git commit -m "Initial commit"
   
   # Push to GitHub
   git remote add origin https://github.com/yourusername/lakops.git
   git branch -M main
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to https://vercel.com
   - Click "Add New" → "Project"
   - Import your GitHub repository
   - Configure project:
     - **Framework Preset**: Next.js
     - **Root Directory**: ./
     - **Build Command**: `npm run build`
     - **Output Directory**: `.next`

3. **Add Environment Variables**
   
   In Vercel dashboard → Settings → Environment Variables, add:
   
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key
   TELEGRAM_BOT_TOKEN = your-bot-token
   TELEGRAM_CHAT_ID = your-chat-id
   ```
   
   Select: ✅ Production, ✅ Preview, ✅ Development

4. **Redeploy**
   - Click "Deployments" tab
   - Click "..." menu on latest deployment
   - Select "Redeploy"

5. **Update Supabase Settings**
   
   In Supabase dashboard → Authentication → URL Configuration:
   - Add your Vercel URL to allowed redirect URLs
   - Example: `https://your-app.vercel.app`

6. **Test Production Deploy**
   - Visit your Vercel URL
   - Test issue submission
   - Verify Telegram notification
   - Check image uploads

#### Custom Domain (Optional)
1. In Vercel → Settings → Domains
2. Add your domain
3. Update DNS records as instructed
4. Wait for SSL certificate (automatic)

---

### Option 2: Netlify

**Pros**: Free tier, easy setup, good documentation

1. **Build Settings**
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Functions directory: `netlify/functions`

2. **Add Next.js Runtime**
   Create `netlify.toml`:
   ```toml
   [build]
     command = "npm run build"
     publish = ".next"

   [[plugins]]
     package = "@netlify/plugin-nextjs"
   ```

3. **Environment Variables**
   Settings → Build & Deploy → Environment → Add variables

4. **Deploy**
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod
   ```

---

### Option 3: Railway

**Pros**: Database + app hosting, good for full-stack apps

1. **Create Railway Project**
   - Go to https://railway.app
   - Click "New Project" → "Deploy from GitHub repo"

2. **Configure Service**
   - Framework: Next.js
   - Build command: `npm run build`
   - Start command: `npm start`

3. **Add Environment Variables**
   - Click on service → Variables tab
   - Add all environment variables

4. **Generate Domain**
   - Settings → Generate Domain
   - Use provided railway.app subdomain

---

### Option 4: Self-Hosted (VPS/Docker)

**Pros**: Full control, no vendor lock-in
**Best for**: Enterprise, custom requirements

#### Using Docker

1. **Create Dockerfile**
   ```dockerfile
   FROM node:18-alpine AS builder
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci
   COPY . .
   RUN npm run build

   FROM node:18-alpine AS runner
   WORKDIR /app
   ENV NODE_ENV production
   COPY --from=builder /app/next.config.js ./
   COPY --from=builder /app/public ./public
   COPY --from=builder /app/.next ./.next
   COPY --from=builder /app/node_modules ./node_modules
   COPY --from=builder /app/package.json ./package.json

   EXPOSE 3000
   CMD ["npm", "start"]
   ```

2. **Create docker-compose.yml**
   ```yaml
   version: '3.8'
   services:
     app:
       build: .
       ports:
         - "3000:3000"
       environment:
         - NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
         - NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
         - TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN}
         - TELEGRAM_CHAT_ID=${TELEGRAM_CHAT_ID}
       restart: unless-stopped
   ```

3. **Deploy**
   ```bash
   docker-compose up -d
   ```

4. **Nginx Reverse Proxy** (Optional)
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

---

## 🔒 Production Security Hardening

### 1. Enable Supabase Row Level Security (RLS)

```sql
-- Restrict dashboard access (implement auth first)
CREATE POLICY "Managers can view all issues"
ON issues FOR SELECT
TO authenticated
USING (auth.uid() IN (
  SELECT id FROM profiles WHERE role = 'manager'
));

-- Allow anyone to insert (reporters)
CREATE POLICY "Anyone can report issues"
ON issues FOR INSERT
TO anon
WITH CHECK (true);

-- Only managers can update
CREATE POLICY "Managers can update issues"
ON issues FOR UPDATE
TO authenticated
USING (auth.uid() IN (
  SELECT id FROM profiles WHERE role = 'manager'
));
```

### 2. Add Authentication

Install Supabase Auth:
```bash
npm install @supabase/auth-helpers-nextjs
```

Update `lib/supabase.ts`:
```typescript
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

export const supabase = createClientComponentClient()
```

### 3. Secure API Routes

Add authentication check in `app/api/telegram/route.ts`:
```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { session } } = await supabase.auth.getSession()
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  // ... rest of code
}
```

### 4. Environment Variables Security

- ✅ Never commit `.env.local` to git
- ✅ Use different credentials for production
- ✅ Rotate secrets regularly
- ✅ Use secrets management (AWS Secrets Manager, etc.)
- ✅ Limit API key permissions

### 5. Rate Limiting

Add to API routes:
```typescript
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'),
})

export async function POST(request: NextRequest) {
  const ip = request.ip ?? '127.0.0.1'
  const { success } = await ratelimit.limit(ip)
  
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }
  
  // ... rest of code
}
```

### 6. Content Security Policy

Add to `next.config.js`:
```javascript
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; img-src 'self' data: https:; script-src 'self' 'unsafe-eval' 'unsafe-inline';"
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          }
        ]
      }
    ]
  }
}
```

---

## 📊 Monitoring & Analytics

### 1. Vercel Analytics

```bash
npm install @vercel/analytics
```

Add to `app/layout.tsx`:
```typescript
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

### 2. Error Tracking (Sentry)

```bash
npm install @sentry/nextjs
```

Initialize:
```typescript
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
})
```

### 3. Logging

Use structured logging:
```typescript
// lib/logger.ts
export const logger = {
  info: (message: string, data?: any) => {
    console.log(JSON.stringify({ level: 'info', message, data, timestamp: new Date() }))
  },
  error: (message: string, error?: any) => {
    console.error(JSON.stringify({ level: 'error', message, error, timestamp: new Date() }))
  }
}
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run tests
      run: npm test
      
    - name: Build
      run: npm run build
      env:
        NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}
        NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
        
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v25
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
```

---

## 📈 Performance Optimization

### 1. Image Optimization

Already configured with Next.js Image component:
```typescript
import Image from 'next/image'

<Image 
  src={issue.image_url} 
  alt="Issue" 
  width={500} 
  height={300}
  loading="lazy"
/>
```

### 2. Code Splitting

Implement dynamic imports:
```typescript
import dynamic from 'next/dynamic'

const DashboardStats = dynamic(() => import('@/components/DashboardStats'), {
  loading: () => <p>Loading...</p>,
})
```

### 3. Database Indexing

Already configured in schema.sql:
- Index on `status`
- Index on `priority`
- Index on `created_at`

### 4. Caching

Add Redis caching (optional):
```typescript
import { Redis } from '@upstash/redis'

const redis = Redis.fromEnv()

export async function fetchIssues() {
  // Try cache first
  const cached = await redis.get('issues')
  if (cached) return cached
  
  // Fetch from DB
  const data = await supabase.from('issues').select('*')
  
  // Cache for 5 minutes
  await redis.set('issues', data, { ex: 300 })
  
  return data
}
```

---

## 🧪 Testing in Production

### Smoke Tests Checklist

- [ ] Home page loads
- [ ] Report form submits successfully
- [ ] Telegram notification received
- [ ] Image uploads to Supabase
- [ ] Dashboard displays issues
- [ ] Filters work correctly
- [ ] Status toggle works
- [ ] Dark/Light mode persists
- [ ] Mobile layout correct
- [ ] Real-time updates work
- [ ] Error messages display correctly

### Load Testing

Use Artillery:
```bash
npm install -g artillery

# Create test.yml
artillery quick --count 10 --num 100 https://your-app.vercel.app
```

---

## 🆘 Rollback Procedure

### Vercel
1. Go to Deployments
2. Find previous working deployment
3. Click "..." → "Promote to Production"

### Docker
```bash
# List containers
docker ps -a

# Restore previous image
docker-compose down
git checkout <previous-commit>
docker-compose up -d
```

---

## 📞 Support Resources

- **Vercel**: https://vercel.com/docs
- **Supabase**: https://supabase.com/docs
- **Next.js**: https://nextjs.org/docs
- **Telegram Bot API**: https://core.telegram.org/bots/api

---

## ✅ Post-Deployment

- [ ] Test all features in production
- [ ] Set up monitoring alerts
- [ ] Document deployment process
- [ ] Train team on using the system
- [ ] Set up backup procedures
- [ ] Create incident response plan
- [ ] Schedule regular maintenance

**Congratulations! Your app is now in production! 🎉**
