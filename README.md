# TimeFlow - AI-Powered Daily Time Tracking & Analytics Dashboard

A beautiful web application for tracking how you spend every minute of your day with powerful analytics and insights.

## 🎯 Features

- **User Authentication**: Secure Google OAuth login via Mocha Users Service
- **Daily Time Tracking**: Log activities with title, category, and duration
- **24-Hour Validation**: Smart validation ensures total time never exceeds 1440 minutes (24 hours)
- **Beautiful Analytics Dashboard**: 
  - Summary cards showing total time, activity count, and top categories
  - Interactive pie chart showing time distribution by category
  - Bar chart displaying duration per activity
  - Category breakdown with detailed statistics
- **No Data State**: Friendly empty state when no activities are logged
- **Fully Responsive**: Works beautifully on mobile, tablet, and desktop
- **Real-time Updates**: Activities and analytics update instantly
- **Edit & Delete**: Modify or remove activities with ease

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Recharts** for data visualizations
- **Lucide React** for icons
- **date-fns** for date formatting
- **Vite** for build tooling

### Backend
- **Hono** - Modern web framework running on Cloudflare Workers
- **Cloudflare D1** - SQLite-based database
- **Cloudflare Workers** - Serverless compute platform

### Authentication
- **Mocha Users Service** - OAuth and user management
- **Google OAuth** - Sign in with Google

## 📋 Requirements

- Node.js 18+ or Bun
- Cloudflare account (for deployment)
- Google Cloud account (for OAuth credentials)

## 🚀 Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd timeflow
```

### 2. Install Dependencies

```bash
npm install
# or
bun install
```

### 3. Configure Secrets

The following secrets are pre-configured in Mocha apps:
- `MOCHA_USERS_SERVICE_API_URL` - Base URL for the Mocha Users Service
- `MOCHA_USERS_SERVICE_API_KEY` - API key for authentication

These are automatically available in your Cloudflare Worker environment.

### 4. Run Database Migrations

Database migrations are automatically applied when you start the development server.

### 5. Run Locally

```bash
npm run dev
# or
bun run dev
```

The app will be available at `http://localhost:5173`

### 6. Build for Production

```bash
npm run build
# or
bun run build
```

## 📱 How to Use

1. **Sign In**: Click "Get Started with Google" to sign in with your Google account
2. **Select Date**: Use the date picker to select which day you want to log activities for
3. **Add Activities**: 
   - Enter activity title (e.g., "Morning workout")
   - Select category (Work, Study, Sleep, Entertainment, Exercise, Other)
   - Enter duration in minutes
   - Click "Add Activity"
4. **Manage Activities**: Edit or delete activities using the action buttons
5. **View Analytics**: Click "View Analytics" to see beautiful visualizations and insights
6. **Track Progress**: Monitor remaining minutes to ensure your day adds up to exactly 24 hours

## 🎨 Design Philosophy

TimeFlow features a modern, premium design with:
- Gradient accents in indigo and purple
- Smooth animations and transitions
- Card-based layout for content organization
- Clear visual hierarchy
- Mobile-first responsive design
- Glassmorphism effects on headers
- Color-coded categories for easy identification

## 📊 Analytics Features

The analytics dashboard provides:
- **Total Time Spent**: Hours and minutes logged for the selected date
- **Activity Count**: Number of activities and categories used
- **Top Category**: Most time-consuming category
- **Pie Chart**: Visual breakdown of time by category
- **Bar Chart**: Duration comparison across all activities
- **Category Breakdown**: Detailed statistics per category with activity counts

## 🤖 AI Usage

This project was built with assistance from AI tools for:
- **Requirements Analysis**: Understanding and structuring the feature requirements
- **Code Generation**: Creating boilerplate code and component structures
- **UI/UX Design**: Suggesting modern design patterns and best practices
- **Database Schema**: Designing optimal data structures
- **API Design**: Creating RESTful endpoints following best practices

## 🔒 Security

- Authentication handled via Mocha Users Service with OAuth
- Session tokens stored in HTTP-only cookies
- API endpoints protected with authentication middleware
- User data isolated by user ID
- No sensitive data exposed to client-side code

## 🌐 Deployment

This app is designed to run on Cloudflare Workers with D1 database. Deployment is handled automatically through the Mocha platform.

## 📸 Screenshots

_Screenshots will be added here_

## 🎥 Video Walkthrough

_Video walkthrough URL will be added here_

## 🔗 Live Demo

_Live demo URL will be added here_

## 📄 License

This project is built using the Mocha platform.

## 🙏 Acknowledgments

- Built with [Mocha](https://getmocha.com) - AI-powered app development platform
- Icons by [Lucide](https://lucide.dev)
- Charts by [Recharts](https://recharts.org)
- UI framework by [Tailwind CSS](https://tailwindcss.com)
