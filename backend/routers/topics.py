from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime

from database import get_db
from models import Topic, TopicProgress, User
from schemas import TopicProgressUpdate, TopicProgressResponse
from auth import get_current_student

router = APIRouter()

@router.get("/{topic_id}", response_model=TopicProgressResponse)
async def get_topic_progress(
    topic_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_student)
):
    """Get progress for a specific topic"""
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Topic not found"
        )
    
    progress = db.query(TopicProgress).filter(
        TopicProgress.user_id == current_user.id,
        TopicProgress.topic_id == topic_id
    ).first()
    
    if not progress:
        # Create initial progress record
        progress = TopicProgress(
            user_id=current_user.id,
            topic_id=topic_id,
            video_progress=0.0,
            is_completed=False
        )
        db.add(progress)
        db.commit()
        db.refresh(progress)
    
    return TopicProgressResponse(
        id=progress.id,
        topic_id=progress.topic_id,
        video_progress=progress.video_progress,
        is_completed=progress.is_completed,
        completed_at=progress.completed_at
    )

@router.put("/{topic_id}/progress", response_model=TopicProgressResponse)
async def update_topic_progress(
    topic_id: int,
    progress_update: TopicProgressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_student)
):
    """Update video progress for a topic"""
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Topic not found"
        )
    
    progress = db.query(TopicProgress).filter(
        TopicProgress.user_id == current_user.id,
        TopicProgress.topic_id == topic_id
    ).first()
    
    if not progress:
        progress = TopicProgress(
            user_id=current_user.id,
            topic_id=topic_id,
            video_progress=progress_update.video_progress,
            is_completed=False
        )
        db.add(progress)
    else:
        progress.video_progress = progress_update.video_progress
    
    # Auto-complete if progress >= 50%
    if progress.video_progress >= 50 and not progress.is_completed:
        progress.is_completed = True
        progress.completed_at = datetime.utcnow()
    
    db.commit()
    db.refresh(progress)
    
    return TopicProgressResponse(
        id=progress.id,
        topic_id=progress.topic_id,
        video_progress=progress.video_progress,
        is_completed=progress.is_completed,
        completed_at=progress.completed_at
    )

@router.post("/{topic_id}/complete", response_model=TopicProgressResponse)
async def mark_topic_complete(
    topic_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_student)
):
    """Manually mark a topic as completed"""
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Topic not found"
        )
    
    progress = db.query(TopicProgress).filter(
        TopicProgress.user_id == current_user.id,
        TopicProgress.topic_id == topic_id
    ).first()
    
    if not progress:
        progress = TopicProgress(
            user_id=current_user.id,
            topic_id=topic_id,
            video_progress=100.0,
            is_completed=True,
            completed_at=datetime.utcnow()
        )
        db.add(progress)
    else:
        progress.is_completed = True
        progress.video_progress = max(progress.video_progress, 50.0)
        progress.completed_at = datetime.utcnow()
    
    db.commit()
    db.refresh(progress)
    
    return TopicProgressResponse(
        id=progress.id,
        topic_id=progress.topic_id,
        video_progress=progress.video_progress,
        is_completed=progress.is_completed,
        completed_at=progress.completed_at
    )

@router.get("/{topic_id}/recommendation")
async def get_topic_recommendation(
    topic_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_student)
):
    """Get recommendation for next topic after completing this one"""
    # Import here to avoid circular dependency
    from routers.ai import generate_recommendation
    
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Topic not found"
    )
    
    progress = db.query(TopicProgress).filter(
        TopicProgress.user_id == current_user.id,
        TopicProgress.topic_id == topic_id
    ).first()
    
    if not progress or not progress.is_completed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Complete this topic first"
        )
    
    recommendation = generate_recommendation(current_user.id, topic_id, db)
    
    if not recommendation:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate recommendation"
        )
    
    return recommendation

@router.post("/{topic_id}/ask-ai")
async def ask_ai_about_topic(
    topic_id: int,
    request: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_student)
):
    """Ask AI a question about this topic"""
    # Import here to avoid circular dependency
    from routers.ai import retrieve_relevant_content, get_ai_response
    
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Topic not found"
        )
    
    question = request.get("question", "")
    if not question:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Question is required"
        )
    
    # Retrieve relevant content
    context = retrieve_relevant_content(question, topic.course_id)
    
    # If no RAG content, use topic notes directly
    if not context and topic.notes:
        context = topic.notes
    
    # Get AI response
    answer = get_ai_response(question, context)
    
    return {"answer": answer}
