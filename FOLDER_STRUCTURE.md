# 📁 Complete Project Structure

```
LakOps/
│
├── 📂 app/                          # Next.js 14 App Router
│   ├── 📂 api/                      # API Routes
│   │   └── 📂 telegram/
│   │       └── route.ts             # Telegram notification endpoint
│   │
│   ├── 📂 dashboard/                # Manager Dashboard
│   │   └── page.tsx                 # Main dashboard with filters & stats
│   │
│   ├── 📂 report/                   # Employee Portal
│   │   └── page.tsx                 # Issue submission form
│   │
│   ├── layout.tsx                   # Root layout (theme provider)
│   ├── page.tsx                     # Home page (landing)
│   └── globals.css                  # Global styles + Tailwind
│
├── 📂 components/                   # Reusable Components
│   ├── Providers.tsx                # Theme provider wrapper
│   └── ThemeToggle.tsx              # Dark/Light mode toggle
│
├── 📂 lib/                          # Utility Libraries
│   ├── supabase.ts                  # Supabase client + TypeScript types
│   └── constants.ts                 # Priority & status configurations
│
├── 📂 supabase/                     # Database Schema
│   └── schema.sql                   # PostgreSQL schema + RLS policies
│
├── 📂 .github/                      # GitHub Configuration
│   └── workflows/
│       └── deploy.yml               # CI/CD pipeline (optional)
│
├── 📄 .env.example                  # Environment variables template
├── 📄 .env.local                    # Your actual env vars (gitignored)
├── 📄 .gitignore                    # Git ignore rules
├── 📄 next.config.js                # Next.js configuration
├── 📄 package.json                  # Dependencies & scripts
├── 📄 postcss.config.js             # PostCSS configuration
├── 📄 tailwind.config.ts            # Tailwind CSS configuration
├── 📄 tsconfig.json                 # TypeScript configuration
│
├── 📘 README.md                     # Main documentation
├── 📗 SETUP_GUIDE.md                # Quick setup instructions
├── 📙 DEPLOYMENT_GUIDE.md           # Production deployment guide
└── 📕 FOLDER_STRUCTURE.md           # This file
```

## 📋 File Descriptions

### Core Application Files

#### `app/page.tsx`
- **Purpose**: Landing page with navigation cards
- **Features**: 
  - Glassmorphism design
  - Links to Report & Dashboard
  - Theme toggle
  - Responsive layout

#### `app/report/page.tsx`
- **Purpose**: Employee portal for issue submission
- **Features**:
  - Form with validation
  - Image upload with preview
  - Priority selection buttons
  - Success/error notifications
  - Supabase integration
  - Telegram notification trigger

#### `app/dashboard/page.tsx`
- **Purpose**: Manager dashboard for issue management
- **Features**:
  - Real-time issue list
  - Statistics cards
  - Filters (status & priority)
  - Status toggle buttons
  - Real-time Supabase subscriptions
  - Responsive grid layout

#### `app/api/telegram/route.ts`
- **Purpose**: Server-side API for Telegram notifications
- **Features**:
  - Formats issue data
  - Sends message to Telegram Bot API
  - Sends image separately (if exists)
  - Error handling

### Component Files

#### `components/ThemeToggle.tsx`
- **Purpose**: Dark/Light mode switcher
- **Features**:
  - Icon toggle (Sun/Moon)
  - Persistent theme preference
  - Smooth transitions
  - SSR-safe rendering

#### `components/Providers.tsx`
- **Purpose**: Wraps app with theme provider
- **Features**:
  - next-themes integration
  - System theme detection
  - Client-side rendering

### Library Files

#### `lib/supabase.ts`
- **Purpose**: Supabase client configuration
- **Exports**:
  - `supabase` client instance
  - `Issue` TypeScript type
  - Database type definitions

#### `lib/constants.ts`
- **Purpose**: Centralized configuration
- **Exports**:
  - `priorityConfig` (colors, labels, emojis)
  - `statusConfig` (colors, labels)

### Configuration Files

#### `tailwind.config.ts`
- Tailwind CSS customization
- Custom color palette
- Dark mode configuration
- Custom utilities

#### `next.config.js`
- Next.js settings
- Image domain whitelist
- Environment variables

#### `tsconfig.json`
- TypeScript compiler options
- Path aliases (`@/*`)
- Strict mode enabled

### Database

#### `supabase/schema.sql`
- **Tables**: `issues`
- **Indexes**: status, priority, created_at
- **Storage**: issue-images bucket
- **Policies**: RLS policies (read/write)

### Documentation

#### `README.md`
- Complete project overview
- Feature list
- Installation guide
- Usage instructions
- Troubleshooting

#### `SETUP_GUIDE.md`
- Step-by-step setup
- Supabase configuration
- Telegram bot creation
- Testing checklist

#### `DEPLOYMENT_GUIDE.md`
- Production deployment
- Platform-specific guides
- Security hardening
- CI/CD setup

## 🔄 Data Flow

### Issue Submission Flow
```
Employee Form (report/page.tsx)
    ↓
Upload Image → Supabase Storage
    ↓
Insert Issue → Supabase Database
    ↓
Trigger API → api/telegram/route.ts
    ↓
Send Notification → Telegram Bot API
    ↓
Success Response → User Feedback
```

### Dashboard Real-time Flow
```
Dashboard Loads (dashboard/page.tsx)
    ↓
Fetch Issues → Supabase Database
    ↓
Subscribe to Changes → Supabase Realtime
    ↓
New Issue Added → Trigger Subscription
    ↓
Auto-refresh List → Re-render UI
```

### Theme Toggle Flow
```
User Clicks Toggle (ThemeToggle.tsx)
    ↓
Update Theme → next-themes
    ↓
Save to LocalStorage → Browser Storage
    ↓
Apply CSS Class → document.documentElement
    ↓
Tailwind dark: variants → Style Update
```

## 🎨 Styling Architecture

### Utility Classes (Tailwind)
- **Layout**: `flex`, `grid`, `max-w-*`
- **Spacing**: `p-*`, `m-*`, `gap-*`
- **Colors**: `bg-*`, `text-*`, `border-*`
- **Effects**: `hover:*`, `dark:*`, `transition-*`

### Custom Classes (globals.css)
- `.glass` - Glassmorphism effect (light mode)
- `.glass-dark` - Glassmorphism effect (dark mode)

### Responsive Breakpoints
- `sm:` - 640px and up
- `md:` - 768px and up
- `lg:` - 1024px and up

## 🔐 Security Layers

### Current Implementation
- ✅ Environment variables for secrets
- ✅ Public RLS policies (for demo)
- ✅ Input validation
- ✅ Error handling

### Production Requirements
- ⚠️ Implement authentication
- ⚠️ Restrict RLS policies
- ⚠️ Add rate limiting
- ⚠️ Validate file uploads
- ⚠️ Secure API routes

## 📦 Dependencies Overview

### Production
- `next` - React framework
- `react` & `react-dom` - UI library
- `@supabase/supabase-js` - Database client
- `framer-motion` - Animations
- `lucide-react` - Icons
- `next-themes` - Theme management

### Development
- `typescript` - Type safety
- `tailwindcss` - Utility CSS
- `autoprefixer` - CSS compatibility
- `eslint` - Code linting

## 🚀 Scripts

```json
{
  "dev": "next dev",           // Start development server
  "build": "next build",       // Build for production
  "start": "next start",       // Start production server
  "lint": "next lint"          // Run ESLint
}
```

## 📊 Performance Features

- ✅ **Server Components**: Default in Next.js 14
- ✅ **Image Optimization**: Next.js Image component
- ✅ **Code Splitting**: Automatic in Next.js
- ✅ **Lazy Loading**: Images with `loading="lazy"`
- ✅ **Real-time Updates**: Supabase subscriptions
- ✅ **Optimistic UI**: Instant feedback

## 🎯 Future Enhancements

Potential additions to the structure:

```
├── 📂 middleware/               # Route protection
├── 📂 hooks/                    # Custom React hooks
├── 📂 types/                    # Shared TypeScript types
├── 📂 utils/                    # Helper functions
├── 📂 public/                   # Static assets
│   ├── images/
│   └── fonts/
├── 📂 tests/                    # Test files
│   ├── unit/
│   └── integration/
└── 📂 docs/                     # Additional documentation
```

---

**This structure is designed for:**
- 🎯 Scalability
- 🧩 Maintainability
- 📱 Responsiveness
- 🔒 Security
- ⚡ Performance

