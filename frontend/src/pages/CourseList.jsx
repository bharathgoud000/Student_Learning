import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import { BookOpen, Clock, Users, Star } from 'lucide-react'

export default function CourseList() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const response = await axios.get('/api/courses')
      setCourses(response.data)
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const enrollCourse = async (courseId) => {
    try {
      await axios.post(`/api/courses/${courseId}/enroll`)
      alert('Successfully enrolled!')
      fetchCourses()
    } catch (error) {
      alert(error.response?.data?.detail || 'Enrollment failed')
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Available Courses</h1>
          {user && (
            <div className="flex items-center gap-4">
              <span className="text-gray-600">Welcome, {user.name}</span>
              <a href={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} className="text-indigo-600 hover:underline">
                Dashboard
              </a>
            </div>
          )}
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition">
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{course.title}</h3>
                <p className="text-gray-600 mb-4 line-clamp-2">{course.description}</p>
                
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {course.topics_count || 0} topics
                  </div>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    {course.enrolled_count || 0} enrolled
                  </div>
                </div>

                {user?.role === 'student' && (
                  <div className="flex items-center justify-between">
                    {course.is_enrolled ? (
                      <span className="text-green-600 font-semibold">Enrolled</span>
                    ) : (
                      <button
                        onClick={() => enrollCourse(course.id)}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                      >
                        Enroll Now
                      </button>
                    )}
                    <a
                      href={`/courses/${course.id}`}
                      className="text-indigo-600 hover:underline font-semibold"
                    >
                      View Details
                    </a>
                  </div>
                )}
                
                {user?.role === 'admin' && (
                  <a
                    href={`/courses/${course.id}`}
                    className="text-indigo-600 hover:underline font-semibold"
                  >
                    Manage Course
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {courses.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No courses available yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
