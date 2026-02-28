import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { useAdmin } from '../contexts/AdminContext'

export default function InfoDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAdmin } = useAdmin()
  const [info, setInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetchInfo()
  }, [id])

  const fetchInfo = async () => {
    try {
      const response = await api.get(`/api/infos/${id}`)
      setInfo(response.data)
    } catch (error) {
      console.error('获取信息详情失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('确定要删除这条信息吗？此操作不可恢复。')) {
      return
    }

    setDeleting(true)
    try {
      await api.delete(`/api/infos/${id}`)
      alert('删除成功！')
      navigate('/')
    } catch (error) {
      console.error('删除失败:', error)
      if (error.response?.status === 401) {
        alert('需要管理员权限才能删除信息')
      } else {
        alert('删除失败，请重试')
      }
    } finally {
      setDeleting(false)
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

  const getTypeLabel = (type) => {
    switch (type) {
      case 'photo':
        return '照片'
      case 'file':
        return '文件'
      case 'video':
        return '视频'
      default:
        return '其他'
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-xl text-gray-600">加载中...</div>
      </div>
    )
  }

  if (!info) {
    return (
      <div className="backdrop-blur-xl bg-white/70 rounded-2xl shadow-xl p-12 text-center">
        <p className="text-gray-500 text-lg">信息不存在</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="backdrop-blur-xl bg-white/70 rounded-2xl shadow-xl p-8 border border-white/20">
        <div className="flex items-center justify-between mb-6">
          <span className="px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-medium">
            {getTypeIcon(info.type)} {getTypeLabel(info.type)}
          </span>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">
              {new Date(info.created_at).toLocaleString('zh-CN')}
            </span>
            {isAdmin && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deleting ? '删除中...' : '删除'}
              </button>
            )}
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-800 mb-6">{info.title}</h1>

        {info.content && (
          <div className="prose max-w-none mb-6">
            <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {info.content}
            </div>
          </div>
        )}

        {info.drive_link && (
          <div className="mt-8 p-6 rounded-lg bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">🔗 网盘链接</h3>
            <a
              href={info.drive_link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 break-all underline"
            >
              {info.drive_link}
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
