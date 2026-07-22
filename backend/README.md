# AI Learning Portal - Backend

FastAPI backend for the AI-Powered Student Learning Portal.

## Setup

1. Create virtual environment:
```bash
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your settings
```

4. Run the server:
```bash
uvicorn main:app --reload --port 8000
```

API documentation available at: http://localhost:8000/docs

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string
- `SECRET_KEY`: JWT secret key
- `ALGORITHM`: JWT algorithm (default: HS256)
- `ACCESS_TOKEN_EXPIRE_MINUTES`: Token expiration time
- `GOOGLE_API_KEY`: Google Gemini API key for AI features

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token

### Courses
- `GET /api/courses` - List all courses
- `GET /api/courses/{id}` - Get course with topics
- `POST /api/courses` - Create course (Admin)
- `DELETE /api/courses/{id}` - Delete course (Admin)
- `POST /api/courses/{id}/enroll` - Enroll in course (Student)
- `POST /api/courses/{id}/topics` - Add topic (Admin)

### Topics
- `GET /api/topics/{id}` - Get topic progress
- `PUT /api/topics/{id}/progress` - Update progress
- `POST /api/topics/{id}/complete` - Mark complete
- `GET /api/topics/{id}/recommendation` - Get AI recommendation
- `POST /api/topics/{id}/ask-ai` - Ask AI question

### Students
- `GET /api/student/courses` - Get enrolled courses
- `GET /api/student/progress` - Get progress analytics
- `GET /api/student/recommendations` - Get recommendations

### Admin
- `GET /api/admin/analytics` - Platform analytics
- `GET /api/admin/students` - List students

### AI
- `POST /api/ai/index-course/{id}` - Index content for RAG
- `POST /api/ai/ask-ai/{topic_id}` - AI Q&A
- `GET /api/ai/recommendations/{topic_id}` - AI recommendations
- `POST /api/ai/generate-quiz/{topic_id}` - Generate quiz

## Database Models

- **User**: Admin and student accounts
- **Course**: Course information and syllabus
- **Topic**: Individual learning topics with content
- **Enrollment**: Student-course relationships
- **TopicProgress**: Student progress tracking
- **Quiz**: Generated quizzes
- **QuizAttempt**: Student quiz attempts

## AI Features

### RAG System
- ChromaDB for vector storage
- Google Gemini embeddings
- Contextual content retrieval

### Recommendations
- Topic sequence analysis
- Prerequisite understanding
- Personalized suggestions

### Quiz Generation
- AI-generated questions
- Multiple choice format
- Explanations included
