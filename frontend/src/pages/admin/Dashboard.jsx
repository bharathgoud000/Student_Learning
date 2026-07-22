import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  LogOut,
  TrendingUp,
  Award
} from 'lucide-react'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [courses, setCourses] = useState([])
  const [students, setStudents] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [showCourseModal, setShowCourseModal] = useState(false)
  const [showTopicModal, setShowTopicModal] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    syllabus: ''
  })

  const [topicForm, setTopicForm] = useState({
    title: '',
    description: '',
    video_url: '',
    notes: '',
    pdf_url: '',
    order: 0
  })

  useEffect(() => {
    if (activeTab === 'overview') fetchAnalytics()
    if (activeTab === 'courses') fetchCourses()
    if (activeTab === 'students') fetchStudents()
  }, [activeTab])

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('/api/admin/analytics')
      setAnalytics(response.data)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    }
  }

  const fetchCourses = async () => {
    try {
      const response = await axios.get('/api/courses')
      setCourses(response.data)
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    }
  }

  const fetchStudents = async () => {
    try {
      const response = await axios.get('/api/admin/students')
      setStudents(response.data)
    } catch (error) {
      console.error('Failed to fetch students:', error)
    }
  }

  const handleCreateCourse = async () => {
    try {
      await axios.post('/api/courses', courseForm)
      setShowCourseModal(false)
      setCourseForm({ title: '', description: '', syllabus: '' })
      fetchCourses()
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to create course')
    }
  }

  const handleDeleteCourse = async (courseId) => {
    if (!confirm('Are you sure you want to delete this course?')) return
    
    try {
      await axios.delete(`/api/courses/${courseId}`)
      fetchCourses()
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to delete course')
    }
  }

  const handleCreateTopic = async () => {
    try {
      await axios.post(`/api/courses/${selectedCourse.id}/topics`, topicForm)
      setShowTopicModal(false)
      setTopicForm({ title: '', description: '', video_url: '', notes: '', pdf_url: '', order: 0 })
      fetchCourses()
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to create topic')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">Welcome, {user?.name}</span>
            <button
              onClick={handleLogout}
              className="flex items-center text-red-600 hover:text-red-800"
            >
              <LogOut className="w-5 h-5 mr-1" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center px-4 py-2 rounded-lg transition ${
              activeTab === 'overview' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <LayoutDashboard className="w-5 h-5 mr-2" />
            Overview
          </button>
          <button
            onClick={() => setActiveTab('courses')}
            className={`flex items-center px-4 py-2 rounded-lg transition ${
              activeTab === 'courses' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <BookOpen className="w-5 h-5 mr-2" />
            Courses
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`flex items-center px-4 py-2 rounded-lg transition ${
              activeTab === 'students' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Users className="w-5 h-5 mr-2" />
            Students
          </button>
        </div>

        {activeTab === 'overview' && analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Total Courses</p>
                  <p className="text-3xl font-bold text-gray-800">{analytics.total_courses}</p>
                </div>
                <BookOpen className="w-12 h-12 text-indigo-600" />
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Total Students</p>
                  <p className="text-3xl font-bold text-gray-800">{analytics.total_students}</p>
                </div>
                <Users className="w-12 h-12 text-green-600" />
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Total Enrollments</p>
                  <p className="text-3xl font-bold text-gray-800">{analytics.total_enrollments}</p>
                </div>
                <TrendingUp className="w-12 h-12 text-blue-600" />
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Completions</p>
                  <p className="text-3xl font-bold text-gray-800">{analytics.total_completions}</p>
                </div>
                <Award className="w-12 h-12 text-purple-600" />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'courses' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Manage Courses</h2>
              <button
                onClick={() => setShowCourseModal(true)}
                className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create Course
              </button>
            </div>

            <div className="space-y-4">
              {courses.map((course) => (
                <div key={course.id} className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{course.title}</h3>
                      <p className="text-gray-600 mb-2">{course.description}</p>
                      <p className="text-sm text-gray-500">{course.topics_count || 0} topics</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedCourse(course)
                          setShowTopicModal(true)
                        }}
                        className="flex items-center bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add Topic
                      </button>
                      <button
                        onClick={() => navigate(`/courses/${course.id}`)}
                        className="flex items-center bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCourse(course.id)}
                        className="flex items-center bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </button>
                    </div>
                  </div>
                  
                  {course.topics && course.topics.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Topics:</p>
                      <div className="space-y-2">
                        {course.topics.map((topic) => (
                          <div key={topic.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                            <span className="text-gray-700">{topic.order + 1}. {topic.title}</span>
                            <span className="text-xs text-gray-500">
                              {topic.video_url ? '📹 ' : ''}
                              {topic.notes ? '📝 ' : ''}
                              {topic.pdf_url ? '📄' : ''}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'students' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Manage Students</h2>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Enrolled Courses</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-900">{student.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600">{student.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600">{student.enrolled_count || 0}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600">{student.completion_rate || 0}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showCourseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Create New Course</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Course Title"
                value={courseForm.title}
                onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
              <textarea
                placeholder="Course Description"
                value={courseForm.description}
                onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                rows="3"
              />
              <textarea
                placeholder="Syllabus"
                value={courseForm.syllabus}
                onChange={(e) => setCourseForm({...courseForm, syllabus: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                rows="3"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleCreateCourse}
                  className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
                >
                  Create
                </button>
                <button
                  onClick={() => setShowCourseModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showTopicModal && selectedCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Add Topic to {selectedCourse.title}</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Topic Title"
                value={topicForm.title}
                onChange={(e) => setTopicForm({...topicForm, title: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
              <textarea
                placeholder="Topic Description"
                value={topicForm.description}
                onChange={(e) => setTopicForm({...topicForm, description: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                rows="3"
              />
              <input
                type="text"
                placeholder="Video URL (YouTube or direct)"
                value={topicForm.video_url}
                onChange={(e) => setTopicForm({...topicForm, video_url: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
              <textarea
                placeholder="Notes"
                value={topicForm.notes}
                onChange={(e) => setTopicForm({...topicForm, notes: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                rows="3"
              />
              <input
                type="text"
                placeholder="PDF URL"
                value={topicForm.pdf_url}
                onChange={(e) => setTopicForm({...topicForm, pdf_url: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="number"
                placeholder="Order"
                value={topicForm.order}
                onChange={(e) => setTopicForm({...topicForm, order: parseInt(e.target.value)})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleCreateTopic}
                  className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
                >
                  Add Topic
                </button>
                <button
                  onClick={() => setShowTopicModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
