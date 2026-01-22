import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'
import { useUserStore } from '../stores/userStore'

function Navbar() {
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { user, isLoadingUser: isUserLoading } = useUserStore()

  const isActive = (path: string) => location.pathname === path

  const displayName = useMemo(() => {
    const n = user?.nickname?.trim()
    return n && n.length > 0 ? n : '사용자'
  }, [user?.nickname])

  const avatarLetter = useMemo(() => {
    return displayName.slice(0, 1).toUpperCase()
  }, [displayName])

  return (
    <nav className="bg-black shadow-2xl border-b border-gray-900 relative z-10 backdrop-blur-sm bg-black/95">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 md:h-16">
          <div className="flex items-center">
            <Link to="/" className="text-xl md:text-2xl font-bold text-white hover:text-gray-300 transition-colors">
              BananaHub
            </Link>
          </div>
          
          <div className="hidden md:flex md:items-center md:space-x-4">
            <Link
              to="/"
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/')
                  ? 'bg-white text-black'
                  : 'text-white hover:bg-gray-800'
              }`}
            >
              Home
            </Link>
            <Link
              to="/community"
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/community')
                  ? 'bg-white text-black'
                  : 'text-white hover:bg-gray-800'
              }`}
            >
              Community
            </Link>
            <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-gray-900">
              <Link
                to="/profile"
                className="flex items-center space-x-2 group"
              >
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-white flex items-center justify-center text-black font-semibold text-xs md:text-sm">
                  {avatarLetter}
                </div>
                <span className="text-white text-sm font-medium hidden lg:inline group-hover:text-gray-300 transition-colors">
                  {isUserLoading ? '로딩중...' : displayName}
                </span>
              </Link>
            </div>
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {createPortal(
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[9999] md:hidden flex items-center justify-center p-4"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative bg-gray-900 border border-gray-800 rounded-lg p-6 w-full max-w-sm shadow-2xl z-50"
            >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-white font-semibold text-lg">메뉴</h2>
                    <button
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="p-2 text-gray-400 hover:text-white transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                <Link
                  to="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                      className={`block w-full px-4 py-3 rounded-md text-sm font-medium transition-colors text-center ${
                    isActive('/')
                      ? 'bg-white text-black'
                          : 'text-white bg-gray-800 hover:bg-gray-700'
                  }`}
                >
                  Home
                </Link>
                <Link
                  to="/community"
                  onClick={() => setIsMobileMenuOpen(false)}
                      className={`block w-full px-4 py-3 rounded-md text-sm font-medium transition-colors text-center ${
                    isActive('/community')
                      ? 'bg-white text-black'
                          : 'text-white bg-gray-800 hover:bg-gray-700'
                  }`}
                >
                  Community
                </Link>
                  <Link
                    to="/profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full px-4 py-3 rounded-md text-sm font-medium transition-colors text-white bg-gray-800 hover:bg-gray-700"
                  >
                      <div className="flex items-center justify-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black font-semibold text-xs flex-shrink-0">
                      {avatarLetter}
                    </div>
                    <span className="text-sm font-medium">
                      {isUserLoading ? '로딩중...' : displayName}
                    </span>
                      </div>
                  </Link>
                </div>
                </motion.div>
            </motion.div>
          )}
          </AnimatePresence>,
          document.body
        )}
      </div>
    </nav>
  )
}

export default Navbar

