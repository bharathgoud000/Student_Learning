import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { 
  LayoutDashboard, 
  BookOpen, 
  TrendingUp, 
  Award, 
  PlayCircle,
  LogOut,
  Flame,
  Target,
  Brain
} from 'lucide-react'

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [enrolledCourses, setEnrolledCourses] = useState([])
  const [progress, setProgress] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (activeTab === 'overview') fetchProgress()
    if (activeTab === 'courses') fetchEnrolledCourses()
    if (activeTab === 'recommendations') fetchRecommendations()
  }, [activeTab])

  const fetchProgress = async () => {
    try {
      const response = await axios.get('/api/student/progress')
      setProgress(response.data)
    } catch (error) {
      console.error('Failed to fetch progress:', error)
    }
  }

  const fetchEnrolledCourses = async () => {
    try {
      const response = await axios.get('/api/student/courses')
      setEnrolledCourses(response.data)
    } catch (error) {
      console.error('Failed to fetch enrolled courses:', error)
    }
  }

  const fetchRecommendations = async () => {
    try {
      const response = await axios.get('/api/student/recommendations')
      setRecommendations(response.data)
    } catch (error) {
      console.error('Failed to fetch recommendations:', error)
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
          <h1 className="text-2xl font-bold text-gray-800">Student Dashboard</h1>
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
            My Courses
          </button>
          <button
            onClick={() => setActiveTab('recommendations')}
            className={`flex items-center px-4 py-2 rounded-lg transition ${
              activeTab === 'recommendations' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Brain className="w-5 h-5 mr-2" />
            AI Recommendations
          </button>
        </div>

        {activeTab === 'overview' && progress && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600">Enrolled Courses</p>
                    <p className="text-3xl font-bold text-gray-800">{progress.enrolled_courses}</p>
                  </div>
                  <BookOpen className="w-12 h-12 text-indigo-600" />
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600">Topics Completed</p>
                    <p className="text-3xl font-bold text-gray-800">{progress.topics_completed}</p>
                  </div>
                  <Award className="w-12 h-12 text-green-600" />
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600">Learning Streak</p>
                    <p className="text-3xl font-bold text-gray-800">{progress.streak || 0} days</p>
                  </div>
                  <Flame className="w-12 h-12 text-orange-600" />
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600">Overall Progress</p>
                    <p className="text-3xl font-bold text-gray-800">{progress.overall_progress || 0}%</p>
                  </div>
                  <TrendingUp className="w-12 h-12 text-blue-600" />
                </div>
              </div>
            </div>

            {progress.continue_learning && (
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-md p-6 text-white mb-8">
                <h3 className="text-xl font-bold mb-2">Continue Learning</h3>
                <p className="mb-4">{progress.continue_learning.course_title}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm opacity-90">{progress.continue_learning.topic_title}</span>
                  <button
                    onClick={() => navigate(`/topics/${progress.continue_learning.topic_id}`)}
                    className="bg-white text-indigo-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition font-semibold"
                  >
                    <PlayCircle className="w-4 h-4 inline mr-2" />
                    Resume
                  </button>
                </div>
              </div>
            )}

            {progress.weak_areas && progress.weak_areas.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Areas for Improvement</h3>
                <div className="space-y-3">
                  {progress.weak_areas.map((area, index) => (
                    <div key={index} className="flex items-center justify-between bg-red-50 rounded-lg p-4">
                      <span className="text-gray-700">{area.topic}</span>
                      <span className="text-red-600 font-semibold">{area.score}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'courses' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">My Enrolled Courses</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrolledCourses.map((course) => (
                <div key={course.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition">
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{course.title}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-2">{course.description}</p>
                    
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{course.progress || 0}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-indigo-600 h-2 rounded-full transition"
                          style={{ width: `${course.progress || 0}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/courses/${course.id}`)}
                        className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {enrolledCourses.length === 0 && (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">You haven't enrolled in any courses yet.</p>
                <button
                  onClick={() => navigate('/courses')}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
                >
                  Browse Courses
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'recommendations' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">AI-Powered Recommendations</h2>
            <div className="space-y-4">
              {recommendations.map((rec, index) => (
                <div key={index} className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl shadow-md p-6 border border-indigo-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <Target className="w-5 h-5 text-indigo-600 mr-2" />
                        <h3 className="text-lg font-bold text-gray-800">{rec.topic_title}</h3>
                      </div>
                      <p className="text-gray-700 mb-2">{rec.course_title}</p>
                      <p className="text-sm text-gray-600 italic">{rec.reason}</p>
                    </div>
                    <button
                      onClick={() => navigate(`/topics/${rec.topic_id}`)}
                      className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                    >
                      Start Learning
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {recommendations.length === 0 && (
              <div className="text-center py-12">
                <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Complete some topics to get AI recommendations!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
