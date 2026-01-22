import { useNavigate } from 'react-router-dom'
import { AlertCircle, X } from 'lucide-react'

interface TokenInsufficientModalProps {
  isOpen: boolean
  onClose: () => void
  currentTokens: number
  requiredTokens: number
}

export default function TokenInsufficientModal({
  isOpen,
  onClose,
  currentTokens,
  requiredTokens,
}: TokenInsufficientModalProps) {
  const navigate = useNavigate()

  if (!isOpen) return null

  const handleGoToPayment = () => {
    navigate('/profile')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <h3 className="text-white font-semibold text-lg">토큰이 부족합니다</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="space-y-4">
          <div className="bg-gray-800 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">현재 보유 토큰</span>
              <span className="text-red-400 font-medium">{currentTokens.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">필요한 토큰</span>
              <span className="text-white font-medium">{requiredTokens.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm border-t border-gray-700 pt-2">
              <span className="text-gray-400">부족한 토큰</span>
              <span className="text-red-400 font-medium">
                {(requiredTokens - currentTokens).toLocaleString()}
              </span>
            </div>
          </div>

          <p className="text-gray-300 text-sm">
            이미지 생성을 위해 추가 토큰이 필요합니다. 결제 페이지에서 토큰을 충전해주세요.
          </p>

          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-800 text-white border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors"
            >
              취소
            </button>
            <button
              onClick={handleGoToPayment}
              className="flex-1 px-4 py-2 bg-white text-black rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              결제 페이지로 이동
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

