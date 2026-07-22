import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { ArrowLeft, PlayCircle, FileText, BookOpen, Send, Sparkles, Brain, CheckCircle2 } from 'lucide-react'

export default function TopicView() {
  const { id } = useParams()
  const [topic, setTopic] = useState(null)
  const [loading, setLoading] = useState(true)
  const [videoProgress, setVideoProgress] = useState(0)
  const [question, setQuestion] = useState('')
  const [aiResponse, setAiResponse] = useState('')
  const [recommendation, setRecommendation] = useState(null)
  const [showQuiz, setShowQuiz] = useState(false)
  const [quiz, setQuiz] = useState(null)
  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizScore, setQuizScore] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchTopic()
  }, [id])

  const fetchTopic = async () => {
    try {
      const response = await axios.get(`/api/topics/${id}`)
      setTopic(response.data)
      setVideoProgress(response.data.progress || 0)
      
      if (response.data.is_completed) {
        fetchRecommendation()
      }
    } catch (error) {
      console.error('Failed to fetch topic:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRecommendation = async () => {
    try {
      const response = await axios.get(`/api/topics/${id}/recommendation`)
      setRecommendation(response.data)
    } catch (error) {
      console.error('Failed to fetch recommendation:', error)
    }
  }

  const handleVideoProgress = (progress) => {
    setVideoProgress(progress)
    if (progress >= 50 && !topic.is_completed) {
      markCompleted()
    }
  }

  const markCompleted = async () => {
    try {
      await axios.post(`/api/topics/${id}/complete`)
      fetchTopic()
      fetchRecommendation()
    } catch (error) {
      console.error('Failed to mark topic as completed:', error)
    }
  }

  const askAI = async () => {
    if (!question.trim()) return
    
    try {
      const response = await axios.post(`/api/topics/${id}/ask-ai`, { question })
      setAiResponse(response.data.answer)
    } catch (error) {
      setAiResponse(error.response?.data?.detail || 'Failed to get AI response')
    }
  }

  const generateQuiz = async () => {
    try {
      const response = await axios.post(`/api/ai/generate-quiz/${id}`)
      setQuiz(response.data.questions)
      setShowQuiz(true)
      setQuizAnswers({})
      setQuizScore(null)
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to generate quiz')
    }
  }

  const handleQuizAnswer = (questionIndex, answerIndex) => {
    setQuizAnswers({
      ...quizAnswers,
      [questionIndex]: answerIndex
    })
  }

  const submitQuiz = () => {
    let correct = 0
    quiz.forEach((q, index) => {
      if (quizAnswers[index] === q.correct_answer) {
        correct++
      }
    })
    const score = (correct / quiz.length) * 100
    setQuizScore(score)
  }

  const resetQuiz = () => {
    setShowQuiz(false)
    setQuiz(null)
    setQuizAnswers({})
    setQuizScore(null)
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!topic) {
    return <div className="flex items-center justify-center min-h-screen">Topic not found</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center">
          <button
            onClick={() => navigate(`/courses/${topic.course_id}`)}
            className="flex items-center text-gray-600 hover:text-gray-800 mr-4"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            Back to Course
          </button>
          <h1 className="text-2xl font-bold text-gray-800">{topic.title}</h1>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {topic.video_url && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Video Lesson</h3>
                <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center mb-4">
                  {topic.video_url.includes('youtube') ? (
                    <iframe
                      className="w-full h-full rounded-lg"
                      src={topic.video_url}
                      title="Video"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      className="w-full h-full rounded-lg"
                      controls
                      onTimeUpdate={(e) => {
                        const progress = (e.target.currentTime / e.target.duration) * 100
                        handleVideoProgress(progress)
                      }}
                    >
                      <source src={topic.video_url} type="video/mp4" />
                    </video>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Progress: {Math.round(videoProgress)}%</span>
                  {topic.is_completed && (
                    <span className="text-green-600 font-semibold">Completed ✓</span>
                  )}
                </div>
              </div>
            )}

            {topic.notes && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center mb-4">
                  <FileText className="w-5 h-5 text-indigo-600 mr-2" />
                  <h3 className="text-xl font-bold text-gray-800">Notes</h3>
                </div>
                <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                  {topic.notes}
                </div>
              </div>
            )}

            {topic.pdf_url && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center mb-4">
                  <BookOpen className="w-5 h-5 text-indigo-600 mr-2" />
                  <h3 className="text-xl font-bold text-gray-800">PDF Material</h3>
                </div>
                <a
                  href={topic.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:underline"
                >
                  Open PDF
                </a>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {topic.is_completed && recommendation && (
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl shadow-md p-6 border border-indigo-200">
                <div className="flex items-center mb-4">
                  <Sparkles className="w-5 h-5 text-indigo-600 mr-2" />
                  <h3 className="text-xl font-bold text-gray-800">AI Recommendation</h3>
                </div>
                <p className="text-gray-700 mb-4">{recommendation.next_topic}</p>
                <p className="text-sm text-gray-600 italic">{recommendation.reason}</p>
                {recommendation.next_topic_id && (
                  <a
                    href={`/topics/${recommendation.next_topic_id}`}
                    className="mt-4 block bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-center"
                  >
                    Continue to Next Topic
                  </a>
                )}
              </div>
            )}

            {!showQuiz ? (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">AI Quiz</h3>
                <p className="text-gray-600 mb-4">Test your knowledge with an AI-generated quiz based on this topic.</p>
                <button
                  onClick={generateQuiz}
                  className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition flex items-center justify-center"
                >
                  <Brain className="w-4 h-4 mr-2" />
                  Generate Quiz
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <Brain className="w-5 h-5 text-purple-600 mr-2" />
                    <h3 className="text-xl font-bold text-gray-800">Quiz</h3>
                  </div>
                  <button
                    onClick={resetQuiz}
                    className="text-gray-600 hover:text-gray-800"
                  >
                    Close
                  </button>
                </div>

                {quizScore !== null ? (
                  <div className="text-center">
                    <div className="text-4xl font-bold text-purple-600 mb-2">{quizScore}%</div>
                    <p className="text-gray-600 mb-4">
                      {quizScore >= 80 ? 'Excellent work!' : quizScore >= 60 ? 'Good job!' : 'Keep practicing!'}
                    </p>
                    <button
                      onClick={generateQuiz}
                      className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
                    >
                      Try Again
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {quiz && quiz.map((q, qIndex) => (
                      <div key={qIndex} className="border-b pb-4">
                        <p className="font-semibold text-gray-800 mb-3">{q.question}</p>
                        <div className="space-y-2">
                          {q.options.map((option, oIndex) => (
                            <button
                              key={oIndex}
                              onClick={() => handleQuizAnswer(qIndex, oIndex)}
                              className={`w-full text-left px-4 py-2 rounded-lg transition ${
                                quizAnswers[qIndex] === oIndex
                                  ? 'bg-purple-100 border-2 border-purple-600'
                                  : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                              }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={submitQuiz}
                      disabled={Object.keys(quizAnswers).length < quiz?.length}
                      className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      Submit Quiz
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Ask AI</h3>
              <div className="space-y-4">
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask a question about this topic..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                  rows="3"
                />
                <button
                  onClick={askAI}
                  className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition flex items-center justify-center"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Ask
                </button>
                {aiResponse && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700">{aiResponse}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
