import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'

export default function Home() {
  const [infos, setInfos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInfos()
  }, [])

  const fetchInfos = async () => {
    try {
      const response = await api.get('/api/infos')
      setInfos(response.data)
    } catch (error) {
      console.error('获取信息失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case 'photo':
        return '📷'
      case 'file':
        return '📄'
      case 'video':
        return '🎬'
      default:
        return '📌'
    }
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'photo':
        return 'bg-pink-100 text-pink-700'
      case 'file':
        return 'bg-blue-100 text-blue-700'
      case 'video':
        return 'bg-purple-100 text-purple-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-xl text-gray-600">加载中...</div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">信息集散中心</h1>
        <p className="text-gray-600">浏览和分享各类信息资源</p>
      </div>

      {infos.length === 0 ? (
        <div className="backdrop-blur-xl bg-white/70 rounded-2xl shadow-xl p-12 text-center">
          <p className="text-gray-500 text-lg">暂无信息，快来发布第一条吧！</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {infos.map((info) => (
            <Link
              key={info.id}
              to={`/info/${info.id}`}
              className="backdrop-blur-xl bg-white/70 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 border border-white/20 hover:scale-105"
            >
              <div className="flex items-start justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(info.type)}`}>
                  {getTypeIcon(info.type)} {info.type === 'photo' ? '照片' : info.type === 'file' ? '文件' : '视频'}
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(info.created_at).toLocaleDateString('zh-CN')}
                </span>
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2 line-clamp-2">
                {info.title}
              </h2>
              {info.content && (
                <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                  {info.content}
                </p>
              )}
              {info.drive_link && (
                <div className="flex items-center text-blue-600 text-sm">
                  <span>🔗 网盘链接</span>
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
