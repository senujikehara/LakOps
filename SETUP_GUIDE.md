# 🚀 Quick Setup Guide - LakOps Issue Tracker

This guide will help you get the LakOps Issue Tracking System up and running in under 15 minutes.

## ✅ Checklist

- [ ] Node.js 18+ installed
- [ ] Supabase account created
- [ ] Telegram account available
- [ ] Code editor (VS Code recommended)

## 📋 Step-by-Step Setup

### 1. Install Dependencies (2 minutes)

```bash
cd LakOps
npm install
```

### 2. Set Up Supabase Database (5 minutes)

#### A. Create Supabase Project
1. Go to https://supabase.com
2. Click "New Project"
3. Fill in:
   - **Name**: LakOps-IssueTracker
   - **Database Password**: (create a strong password)
   - **Region**: (choose closest to you)
4. Wait for project to initialize (~2 minutes)

#### B. Get API Credentials
1. Click on **Project Settings** (gear icon)
2. Navigate to **API** section
3. Copy these values:
   - **Project URL** (e.g., https://abcdefgh.supabase.co)
   - **anon public** key (long string starting with "eyJ...")

#### C. Create Database Schema
1. Click on **SQL Editor** in sidebar
2. Click **New Query**
3. Copy and paste the entire contents of `supabase/schema.sql`
4. Click **Run** or press `Ctrl+Enter`
5. You should see "Success. No rows returned"

#### D. Verify Storage Bucket
1. Click on **Storage** in sidebar
2. You should see `issue-images` bucket
3. Click on it → **Policies** tab
4. Verify policies exist (created by schema.sql)

### 3. Set Up Telegram Bot (5 minutes)

#### A. Create Bot with BotFather

1. Open Telegram app
2. Search for: `@BotFather`
3. Start chat and send: `/newbot`
4. Enter bot name: `LakOps Issue Bot` (or your preferred name)
5. Enter username: `lakops_issue_bot` (must be unique and end with 'bot')
6. **Copy the Bot Token** 
   - Looks like: `6789012345:AAHRxxx...`
   - Keep this secret!

#### B. Get Your Chat ID

**Option 1 - Personal Chat (Recommended for Testing):**
1. Search for `@userinfobot` in Telegram
2. Start chat
3. Copy your ID (e.g., `123456789`)

**Option 2 - Using Your Bot:**
1. Search for your bot username in Telegram
2. Click **START** or send any message
3. Open browser and go to:
   ```
   https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates
   ```
   (Replace `<YOUR_BOT_TOKEN>` with actual token)
4. Look for: `"chat":{"id":123456789}`
5. Copy that ID number

**Option 3 - Group Chat:**
1. Create a Telegram group
2. Add your bot to the group (Settings → Add Members)
3. Send a message in the group
4. Visit: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
5. Look for: `"chat":{"id":-123456789}` (note negative sign!)
6. Copy that ID (including the minus sign)

### 4. Configure Environment Variables (2 minutes)

Create `.env.local` in project root:

```bash
# Copy from .env.example
cp .env.example .env.local
```

Edit `.env.local` with your actual values:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=6789012345:AAHRxxx...
TELEGRAM_CHAT_ID=123456789
```

### 5. Update Next.js Config (1 minute)

Edit `next.config.js`:

Find your Supabase project reference ID from the URL (e.g., `abcdefgh` from `https://abcdefgh.supabase.co`)

Replace:
```javascript
domains: ['your-supabase-project.supabase.co'],
```

With:
```javascript
domains: ['abcdefgh.supabase.co'],
```

### 6. Run the App! (1 minute)

```bash
npm run dev
```

Open browser to: http://localhost:3000

## 🧪 Testing Your Setup

### Test 1: Report an Issue
1. Go to http://localhost:3000
2. Click **"Report Issue"**
3. Fill in the form:
   - Name: Test User
   - Description: Testing the system
   - Location: Office
   - Priority: High
4. Click **"Submit Issue"**
5. Check your Telegram - you should receive a notification! 🎉

### Test 2: Manager Dashboard
1. Go to http://localhost:3000
2. Click **"Manager Dashboard"**
3. You should see your test issue
4. Click **"Mark Resolved"**
5. Issue should change appearance

### Test 3: Image Upload
1. Report new issue
2. Upload a screenshot
3. Submit
4. Check dashboard - image should display
5. Check Telegram - image should be sent

## 🎨 Customization Tips

### Change Colors
Edit `tailwind.config.ts`:
```typescript
colors: {
  priority: {
    high: "#your-color",
    medium: "#your-color",
    low: "#your-color",
  },
}
```

### Change App Name
Edit these files:
- `app/layout.tsx` - Update metadata title
- `app/page.tsx` - Update "LakOps" heading
- `README.md` - Update project name

### Add More Fields
1. Update `supabase/schema.sql`
2. Run updated schema in Supabase
3. Update TypeScript types in `lib/supabase.ts`
4. Add fields to forms in `app/report/page.tsx`
5. Display in dashboard `app/dashboard/page.tsx`

## ❗ Common Issues & Fixes

### "Module not found" errors
```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
```

### Telegram not sending
- Double-check bot token (no spaces)
- Verify chat ID is correct
- Make sure you started chat with bot
- Check browser console for API errors

### Images not uploading
```bash
# In Supabase dashboard:
# Storage → issue-images → Policies
# Ensure "Public Access" and "Allow authenticated uploads" exist
```

### Supabase connection errors
- Verify URL doesn't have trailing slash
- Check anon key is the "anon public" key (not service role)
- Ensure project is active (not paused)

### Build errors
```bash
# Type check
npm run build

# If errors, check:
# - All imports are correct
# - No syntax errors
# - TypeScript types match
```

## 📞 Need Help?

1. Check README.md for detailed documentation
2. Review error messages in browser console
3. Check Supabase logs in dashboard
4. Verify all environment variables are set correctly

## 🎉 You're Done!

Your LakOps Issue Tracking System is now ready to use!

### Next Steps:
- [ ] Customize the design to match your branding
- [ ] Add authentication for production use
- [ ] Deploy to Vercel or your preferred platform
- [ ] Set up proper user roles and permissions
- [ ] Add email notifications (optional)
- [ ] Configure backup strategies

### Production Checklist:
- [ ] Enable Supabase RLS (Row Level Security)
- [ ] Add authentication (Supabase Auth)
- [ ] Secure environment variables
- [ ] Set up proper error logging
- [ ] Configure CDN for images
- [ ] Set up monitoring and analytics
- [ ] Add rate limiting to APIs
- [ ] Create backup procedures

Happy issue tracking! 🚀
