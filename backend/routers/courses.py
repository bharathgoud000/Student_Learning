from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import os
import shutil
from pathlib import Path

from database import get_db
from models import Course, Topic, Enrollment, TopicProgress, User
from schemas import CourseCreate, Course, CourseWithTopics, TopicCreate, Topic
from auth import get_current_user, get_current_admin

router = APIRouter()

# Create uploads directory if it doesn't exist
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
PDF_DIR = UPLOAD_DIR / "pdfs"
PDF_DIR.mkdir(exist_ok=True)

@router.get("", response_model=List[Course])
async def get_courses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    courses = db.query(Course).all()
    
    # Add enrollment info for students
    result = []
    for course in courses:
        course_dict = {
            "id": course.id,
            "title": course.title,
            "description": course.description,
            "syllabus": course.syllabus,
            "created_at": course.created_at,
            "topics_count": len(course.topics),
            "enrolled_count": len(course.enrollments),
            "is_enrolled": False
        }
        
        if current_user.role.value == "student":
            enrollment = db.query(Enrollment).filter(
                Enrollment.user_id == current_user.id,
                Enrollment.course_id == course.id
            ).first()
            course_dict["is_enrolled"] = enrollment is not None
        
        result.append(Course(**course_dict))
    
    return result

@router.get("/{course_id}", response_model=CourseWithTopics)
async def get_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    # Check enrollment for students
    is_enrolled = False
    if current_user.role.value == "student":
        enrollment = db.query(Enrollment).filter(
            Enrollment.user_id == current_user.id,
            Enrollment.course_id == course_id
        ).first()
        is_enrolled = enrollment is not None
    
    # Add completion status to topics
    topics_with_progress = []
    for topic in course.topics:
        topic_dict = {
            "id": topic.id,
            "course_id": topic.course_id,
            "title": topic.title,
            "description": topic.description,
            "video_url": topic.video_url,
            "notes": topic.notes,
            "pdf_url": topic.pdf_url,
            "order": topic.order,
            "created_at": topic.created_at,
            "is_completed": False,
            "progress": 0.0
        }
        
        if is_enrolled:
            progress = db.query(TopicProgress).filter(
                TopicProgress.user_id == current_user.id,
                TopicProgress.topic_id == topic.id
            ).first()
            if progress:
                topic_dict["is_completed"] = progress.is_completed
                topic_dict["progress"] = progress.video_progress
        
        topics_with_progress.append(Topic(**topic_dict))
    
    return CourseWithTopics(
        id=course.id,
        title=course.title,
        description=course.description,
        syllabus=course.syllabus,
        created_at=course.created_at,
        topics_count=len(course.topics),
        enrolled_count=len(course.enrollments),
        is_enrolled=is_enrolled,
        topics=topics_with_progress
    )

@router.post("", response_model=Course, status_code=status.HTTP_201_CREATED)
async def create_course(
    course_data: CourseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    db_course = Course(
        title=course_data.title,
        description=course_data.description,
        syllabus=course_data.syllabus,
        created_by=current_user.id
    )
    db.add(db_course)
    db.commit()
    db.refresh(db_course)
    
    return db_course

@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    db.delete(course)
    db.commit()
    
    return None

@router.post("/{course_id}/enroll", status_code=status.HTTP_201_CREATED)
async def enroll_in_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.value != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can enroll in courses"
        )
    
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    # Check if already enrolled
    existing_enrollment = db.query(Enrollment).filter(
        Enrollment.user_id == current_user.id,
        Enrollment.course_id == course_id
    ).first()
    
    if existing_enrollment:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Already enrolled in this course"
        )
    
    enrollment = Enrollment(user_id=current_user.id, course_id=course_id)
    db.add(enrollment)
    db.commit()
    
    return {"message": "Successfully enrolled"}

@router.post("/{course_id}/topics", response_model=Topic, status_code=status.HTTP_201_CREATED)
async def create_topic(
    course_id: int,
    topic_data: TopicCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    db_topic = Topic(
        course_id=course_id,
        title=topic_data.title,
        description=topic_data.description,
        video_url=topic_data.video_url,
        notes=topic_data.notes,
        pdf_url=topic_data.pdf_url,
        order=topic_data.order
    )
    db.add(db_topic)
    db.commit()
    db.refresh(db_topic)
    
    return db_topic

@router.post("/{course_id}/upload-pdf")
async def upload_pdf(
    course_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Upload a PDF file for a course"""
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    # Validate file type
    if not file.filename.endswith('.pdf'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are allowed"
        )
    
    # Save file
    file_path = PDF_DIR / f"{course_id}_{file.filename}"
    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Return the URL path
        return {
            "filename": file.filename,
            "url": f"/uploads/pdfs/{course_id}_{file.filename}",
            "message": "PDF uploaded successfully"
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to upload file: {str(e)}"
        )
