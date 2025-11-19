# LakOps - Technical Issue Tracking System

A modern, responsive technical issue tracking system built for technical managers to efficiently manage and resolve team-reported issues with real-time Telegram notifications.

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

## 🚀 Features

### Employee Portal
- 📝 Simple issue submission form
- 📸 Image/screenshot upload capability
- 🎯 Priority level selection (High/Medium/Low)
- 📍 Location tracking
- ⏰ Automatic timestamp capture

### Manager Dashboard
- 📊 Real-time issue tracking
- 🔍 Advanced filtering (Status & Priority)
- 📈 Statistics cards (Total, Pending, Resolved, High Priority)
- ✅ One-click status toggle
- 📜 Issue history with visual differentiation
- 🔄 Real-time updates via Supabase subscriptions

### Telegram Integration
- 🔔 Instant notifications on new issues
- 📱 Formatted messages with full issue details
- 🖼️ Automatic image sharing
- 📲 Mobile-friendly notifications

### UI/UX
- 🌓 Dark/Light mode toggle
- 📱 Mobile-first responsive design
- ✨ Glassmorphism design aesthetic
- 🎨 Color-coded priorities
- 🎭 Smooth animations with Framer Motion
- ⚡ Optimistic UI updates

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **Notifications**: Telegram Bot API
- **Theme**: next-themes
- **Language**: TypeScript

## 📁 Project Structure

```
LakOps/
├── app/
│   ├── api/
│   │   └── telegram/
│   │       └── route.ts          # Telegram notification API
│   ├── dashboard/
│   │   └── page.tsx              # Manager Dashboard
│   ├── report/
│   │   └── page.tsx              # Employee Issue Report Form
│   ├── layout.tsx                # Root layout with theme provider
│   ├── page.tsx                  # Home page
│   └── globals.css               # Global styles
├── components/
│   ├── Providers.tsx             # Theme provider wrapper
│   └── ThemeToggle.tsx           # Dark/Light mode toggle
├── lib/
│   ├── supabase.ts               # Supabase client & types
│   └── constants.ts              # Priority & status configs
├── supabase/
│   └── schema.sql                # Database schema
├── .env.example                  # Environment variables template
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## 🔧 Installation & Setup

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Telegram account

### Step 1: Clone & Install Dependencies

```bash
# Clone the repository
git clone <your-repo-url>
cd LakOps

# Install dependencies
npm install
```

### Step 2: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Once created, go to **Project Settings** → **API**
3. Copy your `Project URL` and `anon/public` key
4. Go to **SQL Editor** and run the schema from `supabase/schema.sql`
5. Go to **Storage** and verify the `issue-images` bucket was created

### Step 3: Set Up Telegram Bot

#### Create a Telegram Bot

1. Open Telegram and search for `@BotFather`
2. Send `/newbot` command
3. Follow the instructions:
   - Choose a name for your bot (e.g., "LakOps Issue Bot")
   - Choose a username (must end in 'bot', e.g., "lakops_issue_bot")
4. Copy the **Bot Token** (looks like: `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`)

#### Get Your Chat ID

**Method 1: Using @userinfobot**
1. Search for `@userinfobot` in Telegram
2. Start a chat with it
3. It will send you your Chat ID

**Method 2: Using the Bot**
1. Start a chat with your newly created bot
2. Send any message to it
3. Visit: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
4. Look for `"chat":{"id":123456789}` in the response
5. That number is your Chat ID

**Method 3: For Group Chats**
1. Add your bot to a group
2. Send a message in the group
3. Visit: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
4. Look for `"chat":{"id":-123456789}` (note the negative sign for groups)

### Step 4: Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
TELEGRAM_CHAT_ID=123456789
```

### Step 5: Update Supabase Image Domain

Edit `next.config.js` and replace `your-supabase-project` with your actual Supabase project reference:

```javascript
const nextConfig = {
  images: {
    domains: ['your-project-ref.supabase.co'],
  },
}
```

### Step 6: Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🎯 Usage Guide

### For Employees (Reporting Issues)

1. Navigate to the home page
2. Click **"Report Issue"**
3. Fill in the form:
   - Your name
   - Detailed issue description
   - Location (department/floor)
   - Priority level (High/Medium/Low)
   - Optional: Upload a screenshot
4. Click **"Submit Issue"**
5. You'll see a success message and be redirected

### For Managers (Dashboard)

1. Navigate to the home page
2. Click **"Manager Dashboard"**
3. View statistics at the top:
   - Total issues
   - Pending issues
   - Resolved issues
   - High priority pending issues
4. Use filters to narrow down issues:
   - Filter by Status (All/Pending/Resolved)
   - Filter by Priority (All/High/Medium/Low)
5. Click **"Mark Resolved"** to resolve an issue
6. Resolved issues appear with reduced opacity and strikethrough
7. Click **"Reopen"** to change status back to pending

### Telegram Notifications

When an employee submits an issue, the manager receives:
- 📱 Instant Telegram notification
- 📋 Complete issue details (reporter, description, location, priority)
- 🖼️ Attached image (if uploaded)
- 🆔 Issue ID for reference

## 🎨 Design Features

### Glassmorphism Style
- Semi-transparent backgrounds
- Backdrop blur effects
- Subtle borders
- Modern, clean aesthetic

### Color System
- **High Priority**: Red (#ef4444)
- **Medium Priority**: Orange (#f97316)
- **Low Priority**: Green (#22c55e)
- **Pending Status**: Yellow
- **Resolved Status**: Gray

### Responsive Design
- Mobile-first approach
- Breakpoints: `sm` (640px), `md` (768px), `lg` (1024px)
- Touch-friendly buttons and controls
- Optimized for phones, tablets, and desktops

## 🔐 Security Considerations

### For Production Deployment:

1. **Enable Row Level Security (RLS)** in Supabase
2. **Implement Authentication**:
   - Add Supabase Auth
   - Restrict dashboard access to managers only
   - Use user roles/policies
3. **Secure API Routes**:
   - Add authentication middleware
   - Validate request origins
4. **Environment Variables**:
   - Never commit `.env.local` to version control
   - Use secure secrets management in production
5. **Image Upload**:
   - Implement file size limits
   - Validate file types
   - Use signed URLs for sensitive images

## 📦 Database Schema

```sql
CREATE TABLE issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_name VARCHAR(255) NOT NULL,
  issue_description TEXT NOT NULL,
  location VARCHAR(255) NOT NULL,
  priority VARCHAR(10) CHECK (priority IN ('high', 'medium', 'low')),
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'resolved')),
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);
```

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Add environment variables in Vercel dashboard
5. Deploy!

```bash
# Or use Vercel CLI
npm install -g vercel
vercel
```

### Deploy to Other Platforms

The app can be deployed to:
- Netlify
- Railway
- AWS Amplify
- DigitalOcean App Platform

Make sure to set environment variables on your chosen platform.

## 🐛 Troubleshooting

### Issue: Telegram notifications not working
- Verify bot token is correct
- Check that chat ID is correct (including negative sign for groups)
- Ensure you've sent at least one message to the bot
- Check API route logs for errors

### Issue: Images not uploading
- Verify Supabase storage bucket exists
- Check storage policies are configured
- Ensure file size is under limits
- Check browser console for errors

### Issue: Database errors
- Verify schema.sql was executed correctly
- Check Supabase project status
- Verify RLS policies if authentication is enabled

### Issue: Styles not loading
- Run `npm run build` to check for build errors
- Clear `.next` folder and restart dev server
- Verify Tailwind config is correct

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Built with ❤️ for efficient technical issue management

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Supabase for the backend infrastructure
- Telegram for the Bot API
- Lucide for beautiful icons
- Tailwind CSS for rapid styling

---

**Need Help?** Open an issue on GitHub or contact the maintainer.

**Happy Issue Tracking! 🎉**
