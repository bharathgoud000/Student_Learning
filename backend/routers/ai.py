from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import os
from dotenv import load_dotenv

from database import get_db
from models import Topic, TopicProgress, Course, User
from schemas import AIQuestionRequest, AIQuestionResponse, AIRecommendationResponse
from auth import get_current_student

load_dotenv()

router = APIRouter()

# Initialize ChromaDB and LangChain components
# These will be initialized when needed
chroma_collection = None
vector_store = None

def initialize_rag():
    """Initialize ChromaDB and vector store for RAG"""
    global chroma_collection, vector_store
    
    try:
        import chromadb
        from langchain_google_genai import GoogleGenerativeAIEmbeddings
        from langchain_community.vectorstores import Chroma
        
        # Initialize ChromaDB client
        chroma_client = chromadb.PersistentClient(path="./chroma_db")
        
        # Initialize embeddings
        embeddings = GoogleGenerativeAIEmbeddings(
            model="models/embedding-001",
            google_api_key=os.getenv("GOOGLE_API_KEY")
        )
        
        # Create or get collection
        chroma_collection = chroma_client.get_or_create_collection(
            name="course_content",
            metadata={"hnsw:space": "cosine"}
        )
        
        # Create vector store
        vector_store = Chroma(
            client=chroma_client,
            collection_name="course_content",
            embedding_function=embeddings
        )
        
        return True
    except Exception as e:
        print(f"RAG initialization error: {e}")
        return False

def index_course_content(course_id: int, db: Session):
    """Index course content (PDFs, notes, syllabus) into ChromaDB"""
    try:
        if not initialize_rag():
            return False
        
        course = db.query(Course).filter(Course.id == course_id).first()
        if not course:
            return False
        
        documents = []
        metadatas = []
        ids = []
        
        # Add syllabus
        if course.syllabus:
            documents.append(course.syllabus)
            metadatas.append({
                "course_id": course_id,
                "type": "syllabus",
                "title": course.title
            })
            ids.append(f"course_{course_id}_syllabus")
        
        # Add topics content
        for topic in course.topics:
            if topic.notes:
                documents.append(topic.notes)
                metadatas.append({
                    "course_id": course_id,
                    "topic_id": topic.id,
                    "type": "notes",
                    "title": topic.title
                })
                ids.append(f"topic_{topic.id}_notes")
        
        # Add documents to ChromaDB
        if documents and vector_store:
            vector_store.add_texts(
                texts=documents,
                metadatas=metadatas,
                ids=ids
            )
        
        return True
    except Exception as e:
        print(f"Indexing error: {e}")
        return False

@router.post("/index-course/{course_id}")
async def index_course(
    course_id: int,
    db: Session = Depends(get_db)
):
    """Manually trigger indexing of a course's content"""
    success = index_course_content(course_id, db)
    if success:
        return {"message": "Course content indexed successfully"}
    else:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to index course content"
        )

def get_ai_response(question: str, context: str) -> str:
    """Get AI response using Google Gemini"""
    try:
        from langchain_google_genai import ChatGoogleGenerativeAI
        
        llm = ChatGoogleGenerativeAI(
            model="gemini-pro",
            google_api_key=os.getenv("GOOGLE_API_KEY"),
            temperature=0.7
        )
        
        prompt = f"""
        Based on the following course content, answer the student's question.
        If the answer is not available in the content, say so clearly.
        
        Course Content:
        {context}
        
        Student Question:
        {question}
        
        Provide a helpful, educational response.
        """
        
        response = llm.invoke(prompt)
        return response.content
    except Exception as e:
        print(f"AI response error: {e}")
        return "I'm unable to answer that question right now. Please try again later."

def retrieve_relevant_content(question: str, course_id: int) -> str:
    """Retrieve relevant content from ChromaDB"""
    try:
        if not vector_store:
            initialize_rag()
        
        if not vector_store:
            return ""
        
        # Search for relevant documents
        results = vector_store.similarity_search(
            query=question,
            k=3,
            filter={"course_id": str(course_id)}
        )
        
        context = "\n\n".join([doc.page_content for doc in results])
        return context
    except Exception as e:
        print(f"Retrieval error: {e}")
        return ""

@router.post("/ask-ai/{topic_id}", response_model=AIQuestionResponse)
async def ask_ai_about_topic(
    topic_id: int,
    request: AIQuestionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_student)
):
    """Answer student questions using RAG"""
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Topic not found"
        )
    
    # Check if student is enrolled
    from models import Enrollment
    enrollment = db.query(Enrollment).filter(
        Enrollment.user_id == current_user.id,
        Enrollment.course_id == topic.course_id
    ).first()
    
    if not enrollment:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You must be enrolled in this course to ask questions"
        )
    
    # Retrieve relevant content
    context = retrieve_relevant_content(request.question, topic.course_id)
    
    # If no RAG content, use topic notes directly
    if not context and topic.notes:
        context = topic.notes
    
    # Get AI response
    answer = get_ai_response(request.question, context)
    
    return AIQuestionResponse(answer=answer)

def generate_recommendation(user_id: int, completed_topic_id: int, db: Session) -> dict:
    """Generate AI-powered recommendation for next topic"""
    try:
        completed_topic = db.query(Topic).filter(Topic.id == completed_topic_id).first()
        if not completed_topic:
            return None
        
        # Get next topic in the course
        next_topic = db.query(Topic).filter(
            Topic.course_id == completed_topic.course_id,
            Topic.order > completed_topic.order
        ).order_by(Topic.order.asc()).first()
        
        if next_topic:
            # Check if student has already started it
            progress = db.query(TopicProgress).filter(
                TopicProgress.user_id == user_id,
                TopicProgress.topic_id == next_topic.id
            ).first()
            
            reason = f"Based on completing '{completed_topic.title}', the next logical step is '{next_topic.title}'"
            if progress and progress.is_completed:
                reason = f"You've completed '{completed_topic.title}'. Consider reviewing '{next_topic.title}' or exploring other courses."
            
            return {
                "next_topic": next_topic.title,
                "next_topic_id": next_topic.id,
                "reason": reason
            }
        
        # If no more topics in this course, suggest another course
        enrollments = db.query(Enrollment).filter(Enrollment.user_id == user_id).all()
        for enrollment in enrollments:
            if enrollment.course_id != completed_topic.course_id:
                first_topic = db.query(Topic).filter(
                    Topic.course_id == enrollment.course_id
                ).order_by(Topic.order.asc()).first()
                
                if first_topic:
                    progress = db.query(TopicProgress).filter(
                        TopicProgress.user_id == user_id,
                        TopicProgress.topic_id == first_topic.id
                    ).first()
                    
                    if not progress or not progress.is_completed:
                        return {
                            "next_topic": first_topic.title,
                            "next_topic_id": first_topic.id,
                            "reason": f"You've completed all topics in the current course. Try '{first_topic.title}' from {enrollment.course.title}"
                        }
        
        return {
            "next_topic": "Explore new courses!",
            "next_topic_id": None,
            "reason": "You've completed all available topics. Check out the course catalog for new learning opportunities."
        }
    except Exception as e:
        print(f"Recommendation error: {e}")
        return None

@router.get("/recommendations/{topic_id}", response_model=AIRecommendationResponse)
async def get_topic_recommendation(
    topic_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_student)
):
    """Get AI recommendation after completing a topic"""
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Topic not found"
        )
    
    # Check if topic is completed
    progress = db.query(TopicProgress).filter(
        TopicProgress.user_id == current_user.id,
        TopicProgress.topic_id == topic_id
    ).first()
    
    if not progress or not progress.is_completed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Complete this topic to get recommendations"
        )
    
    recommendation = generate_recommendation(current_user.id, topic_id, db)
    
    if not recommendation:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate recommendation"
        )
    
    return AIRecommendationResponse(**recommendation)

@router.post("/generate-quiz/{topic_id}")
async def generate_quiz_for_topic(
    topic_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_student)
):
    """Generate AI-powered quiz for a topic"""
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Topic not found"
        )
    
    try:
        from langchain_google_genai import ChatGoogleGenerativeAI
        
        llm = ChatGoogleGenerativeAI(
            model="gemini-pro",
            google_api_key=os.getenv("GOOGLE_API_KEY"),
            temperature=0.7
        )
        
        context = topic.notes if topic.notes else topic.description
        
        prompt = f"""
        Generate 5 multiple choice questions based on the following topic content.
        Format the response as a JSON array with each question having:
        - question: string
        - options: array of 4 strings
        - correct_answer: index of correct option (0-3)
        - explanation: string explaining the answer
        
        Topic: {topic.title}
        Content: {context}
        
        Return only valid JSON.
        """
        
        response = llm.invoke(prompt)
        
        # Parse the response (in production, add better error handling)
        import json
        try:
            questions = json.loads(response.content)
            return {"questions": questions}
        except:
            return {
                "questions": [
                    {
                        "question": "What is the main concept covered in this topic?",
                        "options": ["Option A", "Option B", "Option C", "Option D"],
                        "correct_answer": 0,
                        "explanation": "Review the topic content for the answer."
                    }
                ]
            }
    except Exception as e:
        print(f"Quiz generation error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate quiz"
        )
