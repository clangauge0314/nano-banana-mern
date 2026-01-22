import { useState, useRef, useEffect } from 'react'
import { Send, Upload, X, Repeat } from 'lucide-react'
import type { Message } from '../../hooks/useChatApi'
import { uploadToCommunity } from '../../hooks/useCommunityApi'
import { useUserStore } from '../../stores/userStore'

interface ChatWindowProps {
  messages: Message[]
  onSendMessage: (message: string, image?: string | null) => void
  isLoading?: boolean
  disabled?: boolean
  onDisabledClick?: () => void
  initialImage?: string | null
  chatId?: string | null
}

function ChatWindow({ messages, onSendMessage, isLoading, disabled, onDisabledClick, initialImage, chatId }: ChatWindowProps) {
  const [input, setInput] = useState('')
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const visitorId = useUserStore((state) => state.visitorId)
  const [uploadingMessageId, setUploadingMessageId] = useState<string | null>(null)

  useEffect(() => {
    if (initialImage) {
      setSelectedImage(initialImage)
    }
  }, [initialImage])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      const reader = new FileReader()
      reader.onloadend = () => {
        setSelectedImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const blob = items[i].getAsFile()
        if (blob) {
          const reader = new FileReader()
          reader.onloadend = () => {
            setSelectedImage(reader.result as string)
          }
          reader.readAsDataURL(blob)
        }
      }
    }
  }

  const clearImage = () => {
    setSelectedImage(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleUploadToCommunity = async (message: Message) => {
    if (!visitorId || !message.imageUrl || uploadingMessageId) return

    if (!confirm('이 이미지를 커뮤니티에 공유하시겠습니까?')) return

    try {
      setUploadingMessageId(message.id)
      
      const genOptions = message.generationOptions || {}
      
      let prompt = genOptions.prompt
      if (!prompt && message.content && !message.content.includes('이미지가 생성되었습니다')) {
        prompt = message.content
      }
      
      const uploadData = {
        imageUrl: message.imageUrl,
        prompt: prompt || 'No prompt',
        model: genOptions.model || 'unknown',
        tokensUsed: message.tokensUsed || 0,
        generationOptions: {
          ...(genOptions.config || {}),
          negativePrompt: genOptions.negativePrompt,
          promptEnhancement: genOptions.config?.promptEnhancement,
          stylePreset: genOptions.config?.stylePreset,
          imageSize: genOptions.config?.imageSize,
        },
        isRemix: message.isRemix || false,
        originalImageUrl: message.originalImageUrl || null,
        originalPrompt: message.originalPrompt || null,
        inputImageUrl: message.inputImageUrl || null,
        chatId: chatId || null,
        messageId: message.id || null,
      }
      
      await uploadToCommunity(visitorId, uploadData)
      alert('커뮤니티에 성공적으로 공유되었습니다!')
    } catch (error) {
      console.error('Failed to upload to community:', error)
      alert('커뮤니티 공유에 실패했습니다.')
    } finally {
      setUploadingMessageId(null)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (disabled && onDisabledClick) {
      onDisabledClick()
      return
    }
    if (input.trim() && !disabled) {
      onSendMessage(input.trim(), selectedImage)
      setInput('')
      setSelectedImage(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div className="h-full flex flex-col bg-black">
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">BananaHub에 오신 것을 환영합니다</h2>
              <p className="text-gray-400">메시지를 입력하여 대화를 시작하세요</p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-full sm:max-w-2xl lg:max-w-3xl rounded-lg p-3 md:p-4 ${
                  message.role === 'user'
                    ? 'bg-white text-black'
                    : 'bg-gray-900 text-white border border-gray-800'
                }`}
              >
                {message.isRemix && message.role === 'user' && (message.originalImageUrl || message.originalPrompt) && (
                  <div className={`mb-2 p-2 rounded-lg border ${message.role === 'user' ? 'bg-gray-100 border-gray-300' : 'bg-gray-800 border-gray-700'}`}>
                    <div className={`flex items-center gap-2 mb-2 text-xs font-medium ${message.role === 'user' ? 'text-purple-600' : 'text-blue-400'}`}>
                      <Repeat className="w-3 h-3" />
                      멀티턴 프롬프트
                    </div>
                    {message.originalImageUrl && (
                      <div className="mb-2">
                        <div className="text-xs mb-1 text-gray-600">원본 이미지:</div>
                        <img 
                          src={message.originalImageUrl} 
                          alt="Original" 
                          className="h-20 w-auto rounded border border-gray-400 object-cover" 
                        />
                      </div>
                    )}
                    {message.originalPrompt && (
                      <div>
                        <div className="text-xs mb-1 text-gray-600">원본 프롬프트:</div>
                        <div className="text-xs text-gray-700 bg-gray-50 p-2 rounded border border-gray-300">
                          {message.originalPrompt}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {message.isRemix && message.role === 'assistant' && message.inputImageUrl && (
                  <div className="mb-2 p-2 bg-gray-800 rounded-lg border border-gray-700">
                    <div className="flex items-center gap-2 mb-2 text-xs text-blue-400 font-medium">
                      <Repeat className="w-3 h-3" />
                      멀티턴 리믹스 (원본 참조)
                    </div>
                    <img 
                      src={message.inputImageUrl} 
                      alt="Input" 
                      className="h-20 w-auto rounded border border-gray-600 object-cover" 
                    />
                  </div>
                )}
                {message.imageUrl && (
                  <div className="mb-3 relative group">
                    <img
                      src={message.imageUrl}
                      alt="Generated"
                      className="max-w-full rounded-lg"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleUploadToCommunity(message)
                      }}
                      disabled={uploadingMessageId === message.id}
                      className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      title="커뮤니티에 공유하기"
                    >
                      <Upload className="w-4 h-4" />
                    </button>
                  </div>
                )}
                {message.content && (
                  <div className="whitespace-pre-wrap">{message.content}</div>
                )}
                {message.textResponse && (
                  <div className="mt-3 pt-3 border-t border-gray-700">
                    <div className="text-sm text-gray-400 mb-1">AI 응답:</div>
                    <div className="whitespace-pre-wrap text-gray-300">{message.textResponse}</div>
                  </div>
                )}
                <div
                  className={`text-xs mt-2 flex items-center justify-between ${
                    message.role === 'user' ? 'text-gray-600' : 'text-gray-400'
                  }`}
                >
                  <span>{message.timestamp}</span>
                  {message.tokensUsed !== null && message.tokensUsed !== undefined && (
                    <span className="ml-2">토큰: {message.tokensUsed.toLocaleString()}</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-900 text-white border border-gray-800 rounded-lg p-3 md:p-4 max-w-full sm:max-w-2xl lg:max-w-3xl">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Image Preview Area */}
      {selectedImage && (
        <div className="px-4 pt-2 bg-black border-t border-gray-900">
          <div className="relative inline-block">
            <img src={selectedImage} alt="Preview" className="h-20 rounded-lg border border-gray-700" />
            <button
              onClick={clearImage}
              className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full p-1 hover:bg-gray-700 border border-gray-600"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-3 md:p-4 border-t border-gray-900 pb-4 md:pb-6">
        <div className="flex items-center space-x-2 md:space-x-4 max-w-4xl mx-auto">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 md:p-3 text-gray-400 hover:text-white transition-colors"
            title="이미지 첨부"
          >
            <Upload className="w-5 h-5" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept="image/*"
            className="hidden"
          />
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => !disabled && setInput(e.target.value)}
              onPaste={handlePaste}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmit(e)
                }
              }}
              onClick={disabled && onDisabledClick ? onDisabledClick : undefined}
              placeholder={disabled ? '토큰이 부족합니다. 결제 페이지에서 토큰을 충전해주세요.' : '메시지를 입력하세요...'}
              rows={1}
              disabled={disabled}
              className={`w-full px-3 md:px-4 py-2.5 md:py-3 bg-gray-900 text-white border border-gray-800 rounded-lg resize-none focus:outline-none focus:border-white transition-colors text-sm md:text-base ${
                disabled ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              style={{ minHeight: '48px', maxHeight: '200px' }}
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || isLoading || disabled}
            onClick={disabled && onDisabledClick ? (e) => { e.preventDefault(); onDisabledClick() } : undefined}
            className="p-2.5 md:p-3 bg-white text-black rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0 self-center"
          >
            <Send className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>
      </form>
    </div>
  )
}

export default ChatWindow

