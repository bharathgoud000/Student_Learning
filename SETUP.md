# AI-Powered Student Learning Portal - Setup Guide

This guide will help you set up and run the AI-Powered Student Learning Portal on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **Python** (v3.9 or higher) - [Download here](https://www.python.org/downloads/)
- **PostgreSQL** (v14 or higher) - [Download here](https://www.postgresql.org/download/)
- **Git** - [Download here](https://git-scm.com/downloads)
- **Google Gemini API Key** - [Get one here](https://makersuite.google.com/app/apikey)

## Project Structure

```
learning-portal/
├── frontend/          # React + Vite + Tailwind CSS
├── backend/           # FastAPI + Python
└── SETUP.md          # This file
```

## Step 1: Database Setup

### Install PostgreSQL

1. Download and install PostgreSQL for your operating system
2. During installation, set a password for the `postgres` user (default: `postgres`)
3. Start the PostgreSQL service

### Create Database

**Windows:**
```bash
# Open SQL Shell (psql) from PostgreSQL installation
# Enter your password when prompted
CREATE DATABASE learning_portal;
\q
```

**Linux/Mac:**
```bash
sudo -u postgres psql
CREATE DATABASE learning_portal;
\q
```

## Step 2: Backend Setup

### Navigate to Backend Directory

```bash
cd backend
```

### Create Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**Linux/Mac:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Configure Environment Variables

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` with your configuration:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost/learning_portal
SECRET_KEY=your-secret-key-here-generate-with-openssl-rand-hex-32
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
GOOGLE_API_KEY=your-google-gemini-api-key
```

**Generate a secure SECRET_KEY:**
```bash
# Windows
python -c "import secrets; print(secrets.token_hex(32))"

# Linux/Mac
python3 -c "import secrets; print(secrets.token_hex(32))"
```

### Initialize Database

The database tables will be automatically created when you first run the backend server (via SQLAlchemy's `create_all` in the lifespan function).

### Run Backend Server

```bash
uvicorn main:app --reload --port 8000
```

The backend API will be available at:
- **API:** http://localhost:8000
- **Documentation:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/health

## Step 3: Frontend Setup

### Navigate to Frontend Directory

Open a new terminal and navigate to the frontend:

```bash
cd frontend
```

### Install Dependencies

```bash
npm install
```

### Run Frontend Development Server

```bash
npm run dev
```

The frontend will be available at:
- **Frontend:** http://localhost:3500

## Step 4: Initial Setup

### Create Admin Account

1. Navigate to http://localhost:3500/register
2. Fill in the registration form:
   - **Name:** Your name
   - **Email:** Your email
   - **Password:** Choose a strong password
   - **Role:** Select "Admin"
3. Click "Register"
4. You'll be redirected to login - log in with your credentials

### Create Your First Course

1. After logging in as admin, you'll be on the Admin Dashboard
2. Click the "Courses" tab
3. Click "Create Course"
4. Fill in:
   - **Course Title:** e.g., "Introduction to Python"
   - **Description:** Course description
   - **Syllabus:** Course syllabus/content
5. Click "Create"

### Add Topics to Course

1. In the Courses tab, find your course
2. Click "Add Topic"
3. Fill in:
   - **Topic Title:** e.g., "Variables and Data Types"
   - **Description:** Topic description
   - **Video URL:** YouTube URL or direct video link
   - **Notes:** Topic notes/content
   - **PDF URL:** URL to PDF material (optional)
   - **Order:** Topic order (0, 1, 2, ...)
4. Click "Add Topic"

### Create Student Account

1. Open http://localhost:3500/register in a new browser window (or logout)
2. Register as a "Student"
3. Log in as the student
4. Browse courses and enroll

## Step 5: AI Features Setup

### Google Gemini API Key

1. Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Add it to your backend `.env` file:
```env
GOOGLE_API_KEY=your-actual-api-key-here
```

### Index Course Content for RAG

The RAG system automatically indexes content when you first use AI features. You can also manually index:

```bash
# Using the API
curl -X POST http://localhost:8000/api/ai/index-course/{course_id}
```

Or use the API documentation at http://localhost:8000/docs

## Troubleshooting

### Database Connection Issues

**Error:** "could not connect to server"

**Solutions:**
1. Ensure PostgreSQL is running
2. Check your DATABASE_URL in `.env`
3. Verify the database name is correct

### Port Already in Use

**Error:** "Address already in use"

**Solutions:**
1. Change the port in the respective config:
   - Backend: Change port in `uvicorn` command
   - Frontend: Change port in `vite.config.js`

### CORS Errors

**Error:** "CORS policy blocked"

**Solutions:**
1. Ensure backend is running
2. Check CORS configuration in `backend/main.py`
3. Verify frontend proxy settings in `vite.config.js`

### AI Features Not Working

**Error:** "Failed to get AI response"

**Solutions:**
1. Verify your GOOGLE_API_KEY is correct
2. Check if you have API credits/quota
3. Ensure internet connection is available

### Module Import Errors

**Error:** "Module not found"

**Solutions:**
1. Ensure virtual environment is activated
2. Run `pip install -r requirements.txt` again
3. Check Python version compatibility

## Development Tips

### Backend Development

- Use the auto-generated API docs at http://localhost:8000/docs
- The `--reload` flag enables hot-reloading during development
- Check the terminal for SQL queries and errors

### Frontend Development

- React Fast Refresh is enabled by default
- Changes to CSS are hot-reloaded
- Check browser console for JavaScript errors

### Database Management

To reset the database (delete all data):
```bash
# Drop and recreate database
psql -U postgres -c "DROP DATABASE learning_portal;"
psql -U postgres -c "CREATE DATABASE learning_portal;"
```

Tables will be automatically recreated on next server start.

## Production Deployment

### Backend Deployment

1. **Environment Variables:** Set production values for all `.env` variables
2. **Database:** Use a production PostgreSQL instance (e.g., AWS RDS, Heroku Postgres)
3. **Secret Key:** Generate a strong SECRET_KEY for production
4. **Run with Gunicorn:**
```bash
pip install gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Frontend Deployment

1. **Build for production:**
```bash
npm run build
```

2. **Deploy the `dist` folder** to:
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - Any static hosting service

3. **Configure API Proxy:** Update the API base URL for production

### Security Considerations

- Use HTTPS in production
- Set strong SECRET_KEY
- Use environment-specific DATABASE_URL
- Enable CORS only for your frontend domain
- Implement rate limiting
- Use a production-grade WSGI server

## API Endpoints Reference

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Courses
- `GET /api/courses` - List all courses
- `GET /api/courses/{id}` - Get course details
- `POST /api/courses` - Create course (Admin)
- `DELETE /api/courses/{id}` - Delete course (Admin)
- `POST /api/courses/{id}/enroll` - Enroll in course (Student)
- `POST /api/courses/{id}/topics` - Add topic (Admin)
- `POST /api/courses/{id}/upload-pdf` - Upload PDF (Admin)

### Topics
- `GET /api/topics/{id}` - Get topic progress
- `PUT /api/topics/{id}/progress` - Update video progress
- `POST /api/topics/{id}/complete` - Mark topic complete
- `GET /api/topics/{id}/recommendation` - Get AI recommendation
- `POST /api/topics/{id}/ask-ai` - Ask AI about topic

### Students
- `GET /api/student/courses` - Get enrolled courses
- `GET /api/student/progress` - Get student progress
- `GET /api/student/recommendations` - Get AI recommendations

### Admin
- `GET /api/admin/analytics` - Get admin analytics
- `GET /api/admin/students` - List all students

### AI
- `POST /api/ai/index-course/{id}` - Index course for RAG
- `POST /api/ai/ask-ai/{topic_id}` - Ask AI question
- `GET /api/ai/recommendations/{topic_id}` - Get AI recommendation
- `POST /api/ai/generate-quiz/{topic_id}` - Generate quiz

## Support

For issues or questions:
1. Check the API documentation at `/docs`
2. Review the troubleshooting section above
3. Check the terminal/console for error messages
4. Verify all environment variables are set correctly

## License

MIT License
