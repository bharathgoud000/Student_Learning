from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    ADMIN = "admin"
    STUDENT = "student"

# User Schemas
class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: UserRole = UserRole.STUDENT

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

# Course Schemas
class CourseBase(BaseModel):
    title: str
    description: Optional[str] = None
    syllabus: Optional[str] = None

class CourseCreate(CourseBase):
    pass

class Course(CourseBase):
    id: int
    created_at: datetime
    topics_count: Optional[int] = 0
    enrolled_count: Optional[int] = 0
    is_enrolled: Optional[bool] = False
    
    class Config:
        from_attributes = True

class CourseWithTopics(Course):
    topics: List['Topic'] = []

# Topic Schemas
class TopicBase(BaseModel):
    title: str
    description: Optional[str] = None
    video_url: Optional[str] = None
    notes: Optional[str] = None
    pdf_url: Optional[str] = None
    order: int = 0

class TopicCreate(TopicBase):
    pass

class Topic(TopicBase):
    id: int
    course_id: int
    created_at: datetime
    is_completed: Optional[bool] = False
    progress: Optional[float] = 0.0
    
    class Config:
        from_attributes = True

# Progress Schemas
class TopicProgressUpdate(BaseModel):
    video_progress: float

class TopicProgressResponse(BaseModel):
    id: int
    topic_id: int
    video_progress: float
    is_completed: bool
    completed_at: Optional[datetime] = None

# AI Schemas
class AIQuestionRequest(BaseModel):
    question: str

class AIQuestionResponse(BaseModel):
    answer: str

class AIRecommendationResponse(BaseModel):
    next_topic: str
    next_topic_id: Optional[int] = None
    reason: str

# Analytics Schemas
class AdminAnalytics(BaseModel):
    total_courses: int
    total_students: int
    total_enrollments: int
    total_completions: int

class StudentProgress(BaseModel):
    enrolled_courses: int
    topics_completed: int
    overall_progress: float
    streak: int
    continue_learning: Optional[dict] = None
    weak_areas: Optional[List[dict]] = []

class StudentInfo(BaseModel):
    id: int
    name: str
    email: str
    enrolled_count: int
    completion_rate: float
