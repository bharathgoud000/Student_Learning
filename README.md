# AI-Powered Student Learning Portal

A comprehensive, production-ready learning management system with AI-powered adaptive learning, RAG-based content indexing, and intelligent recommendations.

## Features

### Admin Features
- User registration and authentication
- Course creation and management
- Topic creation with ordered curriculum
- Content upload (videos, notes, PDFs, syllabus)
- Student management
- Analytics dashboard

### Student Features
- Course enrollment
- Video learning with progress tracking
- Access to notes and PDFs
- Personalized dashboard
- Progress tracking (50% video completion = topic complete)
- AI-powered Q&A based on course content
- Intelligent topic recommendations
- Learning streaks and analytics

### AI Features
- **RAG (Retrieval-Augmented Generation)**: Course content indexed using ChromaDB
- **Google Gemini Integration**: AI-powered responses using LangChain
- **Adaptive Learning**: Intelligent topic recommendations based on progress
- **Q&A System**: Ask questions about course content with AI answers
- **Quiz Generation**: Auto-generate quizzes from topic content

## Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide Icons
- Recharts

### Backend
- FastAPI
- PostgreSQL
- SQLAlchemy ORM
- JWT Authentication
- LangChain
- Google Gemini API
- ChromaDB

## Project Structure

```
learning-portal/
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   └── Dashboard.jsx
│   │   │   ├── student/
│   │   │   │   └── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── CourseList.jsx
│   │   │   ├── CourseDetail.jsx
│   │   │   └── TopicView.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── backend/
    ├── routers/
    │   ├── auth.py
    │   ├── courses.py
    │   ├── topics.py
    │   ├── students.py
    │   ├── admin.py
    │   └── ai.py
    ├── models.py
    ├── schemas.py
    ├── database.py
    ├── auth.py
    ├── main.py
    ├── requirements.txt
    └── .env.example
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- Python 3.9+
- PostgreSQL 14+
- Google Gemini API Key

### Backend Setup

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Create virtual environment**
```bash
python -m venv venv
venv\Scripts\activate  # On Windows
source venv/bin/activate  # On Linux/Mac
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```
DATABASE_URL=postgresql://user:password@localhost/learning_portal
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
GOOGLE_API_KEY=your-google-gemini-api-key
```

5. **Create PostgreSQL database**
```sql
CREATE DATABASE learning_portal;
```

6. **Run the server**
```bash
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`
API documentation at `http://localhost:8000/docs`

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Run the development server**
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Database Schema

### Users
- id, name, email, hashed_password, role, created_at

### Courses
- id, title, description, syllabus, created_by, created_at

### Topics
- id, course_id, title, description, video_url, notes, pdf_url, order, created_at

### Enrollments
- id, user_id, course_id, enrolled_at

### TopicProgress
- id, user_id, topic_id, video_progress, is_completed, completed_at, last_accessed

### Quizzes
- id, topic_id, title, questions, created_at

### QuizAttempts
- id, user_id, quiz_id, answers, score, attempted_at

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user

### Courses
- GET `/api/courses` - List all courses
- GET `/api/courses/{id}` - Get course details with topics
- POST `/api/courses` - Create course (Admin only)
- DELETE `/api/courses/{id}` - Delete course (Admin only)
- POST `/api/courses/{id}/enroll` - Enroll in course (Student only)
- POST `/api/courses/{id}/topics` - Add topic to course (Admin only)

### Topics
- GET `/api/topics/{id}` - Get topic progress
- PUT `/api/topics/{id}/progress` - Update video progress
- POST `/api/topics/{id}/complete` - Mark topic as complete
- GET `/api/topics/{id}/recommendation` - Get AI recommendation
- POST `/api/topics/{id}/ask-ai` - Ask AI about topic

### Students
- GET `/api/student/courses` - Get enrolled courses
- GET `/api/student/progress` - Get student progress
- GET `/api/student/recommendations` - Get AI recommendations

### Admin
- GET `/api/admin/analytics` - Get admin analytics
- GET `/api/admin/students` - List all students

### AI
- POST `/api/ai/index-course/{id}` - Index course content for RAG
- POST `/api/ai/ask-ai/{topic_id}` - Ask AI about topic
- GET `/api/ai/recommendations/{topic_id}` - Get AI recommendation
- POST `/api/ai/generate-quiz/{topic_id}` - Generate quiz for topic

## Usage

### Admin Workflow
1. Register as admin
2. Create a course with title, description, and syllabus
3. Add topics in order with videos, notes, and PDFs
4. Index course content for RAG (optional - auto-indexed on first AI query)
5. Monitor analytics and student progress

### Student Workflow
1. Register as student
2. Browse available courses
3. Enroll in courses of interest
4. Watch videos (50% completion marks topic as complete)
5. Access notes and PDFs
6. Ask AI questions about content
7. Receive intelligent recommendations for next topics
8. Track progress on dashboard

## AI Features

### RAG Implementation
- Course content (syllabus, notes, PDFs) is indexed in ChromaDB
- When students ask questions, relevant content is retrieved
- Google Gemini provides contextual answers based on course material

### Recommendation Engine
- Analyzes completed topics and course structure
- Suggests next logical topic based on prerequisites
- Provides reasoning for recommendations
- Handles course completion and suggests new courses

### Quiz Generation
- Auto-generates multiple choice questions from topic content
- Includes explanations for correct answers
- Can be used for assessment and revision

## Security

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control (Admin/Student)
- CORS configuration
- SQL injection prevention via SQLAlchemy ORM

## Deployment

### Backend Deployment
1. Set up PostgreSQL database on production server
2. Configure environment variables
3. Install dependencies
4. Run with gunicorn: `gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker`

### Frontend Deployment
1. Build for production: `npm run build`
2. Deploy dist folder to hosting service (Vercel, Netlify, etc.)
3. Configure API proxy if needed

## Development

### Adding New Features
1. Update models.py for database changes
2. Update schemas.py for API contracts
3. Add router in routers/ directory
4. Include router in main.py
5. Create corresponding frontend components

### Testing
- Backend: Use FastAPI's automatic docs at `/docs` for API testing
- Frontend: Test UI flows manually

## License

MIT License

## Support

For issues and questions, please open an issue on the repository.
