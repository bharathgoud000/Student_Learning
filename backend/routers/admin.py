from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from database import get_db
from models import User, Course, Enrollment, TopicProgress
from schemas import AdminAnalytics, StudentInfo
from auth import get_current_admin

router = APIRouter()

@router.get("/analytics", response_model=AdminAnalytics)
async def get_admin_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    # Total courses
    total_courses = db.query(Course).count()
    
    # Total students
    total_students = db.query(User).filter(User.role == "student").count()
    
    # Total enrollments
    total_enrollments = db.query(Enrollment).count()
    
    # Total completions (completed topics)
    total_completions = db.query(TopicProgress).filter(
        TopicProgress.is_completed == True
    ).count()
    
    return AdminAnalytics(
        total_courses=total_courses,
        total_students=total_students,
        total_enrollments=total_enrollments,
        total_completions=total_completions
    )

@router.get("/students", response_model=List[StudentInfo])
async def get_all_students(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    students = db.query(User).filter(User.role == "student").all()
    
    student_info_list = []
    for student in students:
        # Count enrolled courses
        enrolled_count = db.query(Enrollment).filter(
            Enrollment.user_id == student.id
        ).count()
        
        # Calculate completion rate
        completed_topics = db.query(TopicProgress).filter(
            TopicProgress.user_id == student.id,
            TopicProgress.is_completed == True
        ).count()
        
        total_progress = db.query(TopicProgress).filter(
            TopicProgress.user_id == student.id
        ).count()
        
        completion_rate = (completed_topics / total_progress * 100) if total_progress > 0 else 0
        
        student_info_list.append(StudentInfo(
            id=student.id,
            name=student.name,
            email=student.email,
            enrolled_count=enrolled_count,
            completion_rate=round(completion_rate, 2)
        ))
    
    return student_info_list
