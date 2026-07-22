# AI Learning Portal - Frontend

React frontend for the AI-Powered Student Learning Portal.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

Frontend available at: http://localhost:3000

3. Build for production:
```bash
npm run build
```

## Pages

### Public Pages
- `/login` - User login
- `/register` - User registration
- `/courses` - Course catalog
- `/courses/:id` - Course details

### Admin Pages
- `/admin/dashboard` - Admin dashboard with:
  - Overview analytics
  - Course management
  - Student management

### Student Pages
- `/dashboard` - Student dashboard with:
  - Progress overview
  - Enrolled courses
  - AI recommendations
- `/topics/:id` - Topic view with:
  - Video player
  - Notes and materials
  - AI Q&A
  - Progress tracking

## Components

### AuthContext
Provides authentication state and functions:
- `user`: Current user object
- `login()`: Login function
- `register()`: Registration function
- `logout()`: Logout function
- `loading`: Loading state

### Protected Routes
Routes that require authentication and role verification:
- Admin routes require admin role
- Student routes require student role

## Features

### Video Progress Tracking
- Tracks video watch progress
- Auto-completes topic at 50% progress
- Manual completion option

### AI Integration
- Ask questions about topics
- Receive contextual answers
- Get intelligent recommendations
- View AI-suggested next topics

### Dashboards
- Admin: Platform analytics, course/student management
- Student: Personal progress, learning streak, weak areas

## Styling

Uses Tailwind CSS for styling with:
- Responsive design
- Modern UI components
- Consistent color scheme (indigo primary)
- Lucide icons

## API Integration

All API calls use axios with:
- Automatic JWT token inclusion
- Error handling
- Proxy configuration for development

## State Management

Uses React Context for:
- Authentication state
- User session management
