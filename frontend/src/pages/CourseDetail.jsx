import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import { ArrowLeft, PlayCircle, FileText, BookOpen, CheckCircle } from 'lucide-react'

export default function CourseDetail() {
  const { id } = useParams()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    fetchCourse()
  }, [id])

  const fetchCourse = async () => {
    try {
      const response = await axios.get(`/api/courses/${id}`)
      setCourse(response.data)
    } catch (error) {
      console.error('Failed to fetch course:', error)
    } finally {
      setLoading(false)
    }
  }

  const enrollCourse = async () => {
    try {
      await axios.post(`/api/courses/${id}/enroll`)
      alert('Successfully enrolled!')
      fetchCourse()
    } catch (error) {
      alert(error.response?.data?.detail || 'Enrollment failed')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!course) {
    return <div className="flex items-center justify-center min-h-screen">Course not found</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center">
          <button
            onClick={() => navigate('/courses')}
            className="flex items-center text-gray-600 hover:text-gray-800 mr-4"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            Back to Courses
          </button>
          <h1 className="text-2xl font-bold text-gray-800">{course.title}</h1>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">{course.title}</h2>
          <p className="text-gray-600 mb-6">{course.description}</p>
          
          {user?.role === 'student' && !course.is_enrolled && (
            <button
              onClick={enrollCourse}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition font-semibold"
            >
              Enroll in this Course
            </button>
          )}
          
          {course.is_enrolled && (
            <div className="flex items-center text-green-600">
              <CheckCircle className="w-5 h-5 mr-2" />
              <span className="font-semibold">You are enrolled in this course</span>
            </div>
          )}
        </div>

        <h3 className="text-2xl font-bold text-gray-800 mb-4">Course Topics</h3>
        
        <div className="space-y-4">
          {course.topics && course.topics.map((topic, index) => (
            <div key={topic.id} className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-semibold mr-3">
                      {index + 1}
                    </span>
                    <h4 className="text-xl font-bold text-gray-800">{topic.title}</h4>
                  </div>
                  <p className="text-gray-600 mb-4">{topic.description}</p>
                  
                  <div className="flex flex-wrap gap-4">
                    {topic.video_url && (
                      <div className="flex items-center text-gray-600">
                        <PlayCircle className="w-4 h-4 mr-1" />
                        Video
                      </div>
                    )}
                    {topic.notes && (
                      <div className="flex items-center text-gray-600">
                        <FileText className="w-4 h-4 mr-1" />
                        Notes
                      </div>
                    )}
                    {topic.pdf_url && (
                      <div className="flex items-center text-gray-600">
                        <BookOpen className="w-4 h-4 mr-1" />
                        PDF
                      </div>
                    )}
                  </div>
                </div>
                
                {course.is_enrolled && (
                  <a
                    href={`/topics/${topic.id}`}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                  >
                    {topic.is_completed ? 'Review' : 'Start Learning'}
                  </a>
                )}
              </div>
              
              {topic.is_completed && (
                <div className="mt-4 flex items-center text-green-600">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  <span className="font-semibold">Completed</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {!course.topics || course.topics.length === 0 && (
          <div className="text-center py-12 text-gray-600">
            No topics added to this course yet.
          </div>
        )}
      </div>
    </div>
  )
}
