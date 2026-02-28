import { useState, useEffect } from 'react'
import api from '../utils/api'
import { useAdmin } from '../contexts/AdminContext'

export default function Admin() {
  const { refreshAdminStatus } = useAdmin()
  const [stats, setStats] = useState(null)
  const [accessLogs, setAccessLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('stats')
  const [authenticated, setAuthenticated] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [showLogin, setShowLogin] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const response = await api.get('/api/admin/check-auth')
      const isAuth = response.data.authenticated
      setAuthenticated(isAuth)
      setShowLogin(!isAuth)
      
      if (isAuth) {
        fetchStats()
        fetchAccessLogs()
      }
    } catch (error) {
      console.error('检查登录状态失败:', error)
      setShowLogin(true)
    } finally {
      setCheckingAuth(false)
      setLoading(false)
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    
    try {
      const response = await api.post('/api/admin/login', { password })
      setMessage('登录成功')
      setAuthenticated(true)
      setShowLogin(false)
      setPassword('')
      refreshAdminStatus() // 刷新全局管理员状态
      fetchStats()
      fetchAccessLogs()
    } catch (error) {
      setError(error.response?.data?.error || '登录失败，请检查密码')
      setPassword('')
    }
  }

  const handleLogout = async () => {
    try {
      await api.post('/api/admin/logout')
      setAuthenticated(false)
      setShowLogin(true)
      setStats(null)
      setAccessLogs([])
      setMessage('已登出')
      refreshAdminStatus() // 刷新全局管理员状态
    } catch (error) {
      console.error('登出失败:', error)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await api.get('/api/admin/stats')
      setStats(response.data)
    } catch (error) {
      if (error.response?.status === 401) {
        setAuthenticated(false)
        setShowLogin(true)
      } else {
        console.error('获取统计信息失败:', error)
      }
    }
  }

  const fetchAccessLogs = async () => {
    try {
      const response = await api.get('/api/admin/access-logs')
      setAccessLogs(response.data)
    } catch (error) {
      if (error.response?.status === 401) {
        setAuthenticated(false)
        setShowLogin(true)
      } else {
        console.error('获取访问记录失败:', error)
      }
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('zh-CN')
  }

  if (checkingAuth) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-xl text-gray-600">检查登录状态...</div>
      </div>
    )
  }

  // 登录界面
  if (showLogin && !authenticated) {
    return (
      <div className="max-w-md mx-auto mt-16">
        <div className="backdrop-blur-xl bg-white/70 rounded-2xl shadow-xl p-8 border border-white/20">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 text-center">管理员登录</h1>
          <p className="text-gray-600 text-center mb-6">请输入管理员密码</p>
          
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}
          
          {message && (
            <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
              {message}
            </div>
          )}
          
          <form onSubmit={handleLogin}>
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-medium mb-2">
                密码
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入管理员密码"
                required
                autoFocus
              />
            </div>
            
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              登录
            </button>
          </form>
        </div>
      </div>
    )
  }

  // 管理员后台主界面
  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">管理员后台</h1>
          <p className="text-gray-600">查看系统统计和用户访问记录</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
          >
            登出
          </button>
        </div>
      </div>

      <div className="mb-6 flex gap-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-6 py-3 font-medium transition-all ${
            activeTab === 'stats'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          统计信息
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-6 py-3 font-medium transition-all ${
            activeTab === 'logs'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          访问记录
        </button>
      </div>

      {activeTab === 'stats' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="backdrop-blur-xl bg-white/70 rounded-2xl shadow-xl p-6 border border-white/20">
            <div className="text-3xl font-bold text-gray-800 mb-2">{stats.total_infos}</div>
            <div className="text-gray-600">总信息数</div>
          </div>
          <div className="backdrop-blur-xl bg-white/70 rounded-2xl shadow-xl p-6 border border-white/20">
            <div className="text-3xl font-bold text-gray-800 mb-2">{stats.total_publishers}</div>
            <div className="text-gray-600">发布者数量</div>
          </div>
          <div className="backdrop-blur-xl bg-white/70 rounded-2xl shadow-xl p-6 border border-white/20">
            <div className="text-3xl font-bold text-gray-800 mb-2">{stats.total_views}</div>
            <div className="text-gray-600">总访问次数</div>
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="backdrop-blur-xl bg-white/70 rounded-2xl shadow-xl border border-white/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/50">
                <tr>
                  <th className="px-3 sm:px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">时间</th>
                  <th className="px-3 sm:px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">操作</th>
                  <th className="px-3 sm:px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider hidden sm:table-cell">IP地址</th>
                  <th className="px-3 sm:px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider hidden md:table-cell">地理位置</th>
                  <th className="px-3 sm:px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">设备/浏览器</th>
                  <th className="px-3 sm:px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider hidden lg:table-cell">信息ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {accessLogs.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      暂无访问记录
                    </td>
                  </tr>
                ) : (
                  accessLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/30 transition-colors">
                      <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm text-gray-700">
                        <div className="whitespace-nowrap">{formatDate(log.created_at)}</div>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${
                          log.action_type === 'publish'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {log.action_type === 'publish' ? '发布' : '查看'}
                        </span>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-gray-700 font-mono hidden sm:table-cell">
                        {log.ip_address}
                      </td>
                      <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm text-gray-700 hidden md:table-cell">
                        {log.location || '未知'}
                      </td>
                      <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm text-gray-700">
                        <div>{log.device || '未知'}</div>
                        <div className="text-xs text-gray-500 hidden sm:block">{log.browser || '未知'}</div>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-gray-700 hidden lg:table-cell">
                        {log.info_id ? `#${log.info_id}` : '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
