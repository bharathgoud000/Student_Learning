from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import datetime, timedelta

from database import get_db
from models import Course, Topic, Enrollment, TopicProgress, User
from schemas import Course as CourseSchema, StudentProgress, StudentInfo
from auth import get_current_student

router = APIRouter()

@router.get("/courses", response_model=List[CourseSchema])
async def get_enrolled_courses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_student)
):
    enrollments = db.query(Enrollment).filter(Enrollment.user_id == current_user.id).all()
    
    courses_with_progress = []
    for enrollment in enrollments:
        course = enrollment.course
        topics = course.topics
        
        # Calculate progress
        completed_topics = db.query(TopicProgress).filter(
            TopicProgress.user_id == current_user.id,
            TopicProgress.is_completed == True
        ).count()
        
        progress = (completed_topics / len(topics) * 100) if topics else 0
        
        course_dict = {
            "id": course.id,
            "title": course.title,
            "description": course.description,
            "syllabus": course.syllabus,
            "created_at": course.created_at,
            "topics_count": len(topics),
            "enrolled_count": len(course.enrollments),
            "is_enrolled": True,
            "progress": round(progress, 2)
        }
        
        courses_with_progress.append(CourseSchema(**course_dict))
    
    return courses_with_progress

@router.get("/progress", response_model=StudentProgress)
async def get_student_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_student)
):
    # Get enrolled courses count
    enrolled_count = db.query(Enrollment).filter(
        Enrollment.user_id == current_user.id
    ).count()
    
    # Get completed topics count
    completed_topics = db.query(TopicProgress).filter(
        TopicProgress.user_id == current_user.id,
        TopicProgress.is_completed == True
    ).count()
    
    # Calculate overall progress
    enrollments = db.query(Enrollment).filter(Enrollment.user_id == current_user.id).all()
    total_topics = 0
    for enrollment in enrollments:
        total_topics += len(enrollment.course.topics)
    
    overall_progress = (completed_topics / total_topics * 100) if total_topics > 0 else 0
    
    # Calculate learning streak (consecutive days with activity)
    streak = 0
    today = datetime.now().date()
    for i in range(30):  # Check last 30 days
        check_date = today - timedelta(days=i)
        has_activity = db.query(TopicProgress).filter(
            TopicProgress.user_id == current_user.id,
            func.date(TopicProgress.last_accessed) == check_date
        ).first()
        
        if has_activity:
            streak += 1
        elif i > 0:  # Allow for today to not have activity yet
            break
    
    # Find continue learning (last accessed incomplete topic)
    continue_learning = None
    last_progress = db.query(TopicProgress).filter(
        TopicProgress.user_id == current_user.id,
        TopicProgress.is_completed == False
    ).order_by(TopicProgress.last_accessed.desc()).first()
    
    if last_progress:
        topic = last_progress.topic
        continue_learning = {
            "topic_id": topic.id,
            "topic_title": topic.title,
            "course_title": topic.course.title,
            "course_id": topic.course_id
        }
    
    # Identify weak areas (topics with low quiz scores or low progress)
    weak_areas = []
    # This is a simplified version - in production, use quiz scores
    incomplete_topics = db.query(TopicProgress).filter(
        TopicProgress.user_id == current_user.id,
        TopicProgress.is_completed == False,
        TopicProgress.video_progress < 30
    ).all()
    
    for progress in incomplete_topics:
        weak_areas.append({
            "topic": progress.topic.title,
            "score": progress.video_progress
        })
    
    return StudentProgress(
        enrolled_courses=enrolled_count,
        topics_completed=completed_topics,
        overall_progress=round(overall_progress, 2),
        streak=streak,
        continue_learning=continue_learning,
        weak_areas=weak_areas[:5]  # Top 5 weak areas
    )

@router.get("/recommendations", response_model=List[dict])
async def get_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_student)
):
    # Get AI-powered recommendations
    # This is a simplified version - the full AI integration is in the AI router
    recommendations = []
    
    # Find next incomplete topic in enrolled courses
    enrollments = db.query(Enrollment).filter(Enrollment.user_id == current_user.id).all()
    
    for enrollment in enrollments:
        course = enrollment.course
        for topic in course.topics:
            progress = db.query(TopicProgress).filter(
                TopicProgress.user_id == current_user.id,
                TopicProgress.topic_id == topic.id
            ).first()
            
            if not progress or not progress.is_completed:
                recommendations.append({
                    "topic_id": topic.id,
                    "topic_title": topic.title,
                    "course_title": course.title,
                    "reason": f"Continue your learning journey in {course.title}"
                })
                break  # Only recommend one topic per course
    
    return recommendations[:5]  # Return top 5 recommendations
