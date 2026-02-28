import { Link, useLocation } from 'react-router-dom'

export default function Layout({ children }) {
  const location = useLocation()
  
  return (
    <div className="min-h-screen">
      <nav className="backdrop-blur-xl bg-white/70 shadow-lg sticky top-0 z-50 border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              树融信息集散
            </Link>
            <div className="flex gap-2 sm:gap-4">
              <Link
                to="/"
                className={`px-2 sm:px-4 py-2 rounded-lg transition-all text-sm sm:text-base ${
                  location.pathname === '/'
                    ? 'bg-white/50 text-blue-600 font-semibold'
                    : 'text-gray-700 hover:bg-white/30'
                }`}
              >
                首页
              </Link>
              <Link
                to="/create"
                className={`px-2 sm:px-4 py-2 rounded-lg transition-all text-sm sm:text-base ${
                  location.pathname === '/create'
                    ? 'bg-white/50 text-blue-600 font-semibold'
                    : 'text-gray-700 hover:bg-white/30'
                }`}
              >
                发布信息
              </Link>
              <Link
                to="/admin"
                className={`px-2 sm:px-4 py-2 rounded-lg transition-all text-sm sm:text-base ${
                  location.pathname === '/admin'
                    ? 'bg-white/50 text-blue-600 font-semibold'
                    : 'text-gray-700 hover:bg-white/30'
                }`}
              >
                管理员
              </Link>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {children}
      </main>
    </div>
  )
}
