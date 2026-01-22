import { useState } from 'react'
import { Pencil, Save, X, User, Calendar, Clock, Hash, Zap } from 'lucide-react'
import { useUserStore } from '../stores/userStore'
import { motion } from 'framer-motion'

function Profile() {
  const { user, isLoadingUser, updateNickname } = useUserStore()
  const [isEditingNickname, setIsEditingNickname] = useState(false)
  const [nicknameDraft, setNicknameDraft] = useState('')
  const [isSavingNickname, setIsSavingNickname] = useState(false)
  const [nicknameError, setNicknameError] = useState<string | null>(null)

  const displayName = user?.nickname?.trim() || '사용자'
  const avatarLetter = displayName.slice(0, 1).toUpperCase()

  const formatDate = (dateString?: string) => {
    if (!dateString) return '알 수 없음'
    try {
      const date = new Date(dateString)
      return new Intl.DateTimeFormat('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date)
    } catch {
      return '알 수 없음'
    }
  }

  const handleStartEdit = () => {
    setNicknameDraft(displayName)
    setIsEditingNickname(true)
    setNicknameError(null)
  }

  const handleCancelEdit = () => {
    setIsEditingNickname(false)
    setNicknameDraft('')
    setNicknameError(null)
  }

  const handleSaveNickname = async () => {
    const trimmed = nicknameDraft.trim()
    
    if (!trimmed) {
      setNicknameError('닉네임을 입력해주세요.')
      return
    }
    
    if (trimmed.length > 20) {
      setNicknameError('닉네임은 20자 이내로 입력해주세요.')
      return
    }

    try {
      setIsSavingNickname(true)
      setNicknameError(null)
      await updateNickname(trimmed)
      setIsEditingNickname(false)
    } catch (e) {
      setNicknameError(e instanceof Error ? e.message : '닉네임 변경 실패')
    } finally {
      setIsSavingNickname(false)
    }
  }

  if (isLoadingUser) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="text-white text-lg">로딩중...</div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="text-white text-lg">사용자 정보를 불러올 수 없습니다.</div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12 pb-12 sm:pb-16 lg:pb-20">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-6 sm:mb-8"
        >
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2">프로필</h1>
          <p className="text-gray-400 text-sm sm:text-base">사용자 정보를 확인하고 관리하세요</p>
        </motion.div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="bg-gray-900 border border-gray-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-lg"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-full bg-white flex items-center justify-center text-black font-bold text-xl sm:text-2xl lg:text-3xl">
                  {avatarLetter}
                </div>
              </div>

              <div className="flex-1 w-full sm:w-auto">
                {isEditingNickname ? (
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={nicknameDraft}
                        onChange={(e) => setNicknameDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveNickname()
                          if (e.key === 'Escape') handleCancelEdit()
                        }}
                        className="flex-1 px-3 py-2 bg-gray-800 text-white border border-gray-700 rounded-lg focus:outline-none focus:border-white transition-colors text-sm sm:text-base"
                        placeholder="닉네임 (최대 20자)"
                        maxLength={20}
                        autoFocus
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={handleSaveNickname}
                          disabled={isSavingNickname}
                          className="px-4 py-2 bg-white text-black rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm sm:text-base font-semibold"
                        >
                          <Save className="w-4 h-4" />
                          {isSavingNickname ? '저장중...' : '저장'}
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          disabled={isSavingNickname}
                          className="px-4 py-2 bg-gray-800 text-white border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm sm:text-base"
                        >
                          <X className="w-4 h-4" />
                          취소
                        </button>
                      </div>
                    </div>
                    {nicknameError && (
                      <div className="text-sm text-red-400">{nicknameError}</div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold">{displayName}</h2>
                      <button
                        onClick={handleStartEdit}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                        title="닉네임 수정"
                      >
                        <Pencil className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    </div>
                    <p className="text-gray-400 text-xs sm:text-sm">프로필 정보</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6 shadow-lg"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-yellow-400" />
                    <h3 className="text-sm sm:text-base font-semibold text-gray-400">보유 토큰</h3>
                  </div>
                  <p className="text-2xl sm:text-3xl font-bold">{user.tokens?.toLocaleString() || 0}</p>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">사용 가능한 토큰</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6 shadow-lg"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Hash className="w-5 h-5 text-blue-400" />
                    <h3 className="text-sm sm:text-base font-semibold text-gray-400">Visitor ID</h3>
                  </div>
                  <p className="text-xs sm:text-sm font-mono text-gray-300 break-all">{user.visitorId}</p>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.4 }}
              className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6 shadow-lg"
            >
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm sm:text-base font-semibold text-gray-400 mb-2">가입일</h3>
                  <p className="text-sm sm:text-base text-white">{formatDate(user.createdAt)}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.5 }}
              className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6 shadow-lg"
            >
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm sm:text-base font-semibold text-gray-400 mb-2">마지막 로그인</h3>
                  <p className="text-sm sm:text-base text-white">{formatDate(user.lastLoginAt)}</p>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.6 }}
            className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6 shadow-lg mb-6 sm:mb-8"
          >
            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm sm:text-base font-semibold text-gray-400 mb-3">계정 정보</h3>
                <div className="space-y-2 text-sm sm:text-base">
                  <div className="flex justify-between items-center py-2 border-b border-gray-800">
                    <span className="text-gray-400">사용자 ID</span>
                    <span className="text-white font-mono text-xs sm:text-sm">{user._id || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-800">
                    <span className="text-gray-400">마지막 업데이트</span>
                    <span className="text-white">{formatDate(user.updatedAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default Profile

