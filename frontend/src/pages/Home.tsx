import { useState, useEffect, useMemo } from 'react'
import { Menu, X, PanelRightOpen } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import ChatList from '../components/Home/ChatList'
import ChatWindow from '../components/Home/ChatWindow'
import RightPanel, { defaultOptions, type GenerationOptions } from '../components/Home/RightPanel'
import TokenInsufficientModal from '../components/Home/TokenInsufficientModal'
import { useUserStore } from '../stores/userStore'
import { fetchChats, fetchChatById, createChat, addMessage, deleteChat, generateImage, generateRemix, type Chat, type Message, type ImageGenerationRequest } from '../hooks/useChatApi'
import { uploadToCommunity } from '../hooks/useCommunityApi'
import { getExpectedTokens } from '../constants/ResolutionMap'

function Home() {
  const location = useLocation()
  const visitorId = useUserStore((state) => state.visitorId)
  const user = useUserStore((state) => state.user)
  const refreshTokens = useUserStore((state) => state.refreshTokens)
  const [showChatList, setShowChatList] = useState(false)
  const [showRightPanel, setShowRightPanel] = useState(false)
  const [chats, setChats] = useState<Chat[]>([])
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null)
  const [selectedChatMessages, setSelectedChatMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingChats, setIsLoadingChats] = useState(false)
  const [generationOptions, setGenerationOptions] = useState<GenerationOptions>(defaultOptions)
  const [showTokenModal, setShowTokenModal] = useState(false)
  const [remixImage, setRemixImage] = useState<string | null>(null)
  const [remixImageUrl, setRemixImageUrl] = useState<string | null>(null)
  const [remixPrompt, setRemixPrompt] = useState<string | null>(null)

  useEffect(() => {
    if (location.state?.remixImage) {
      setRemixImage(location.state.remixImage)
      setRemixImageUrl(location.state.remixImageUrl || null)
      setRemixPrompt(location.state.remixPrompt || null)
      
      // 리믹스 시 새로운 대화를 시작하기 위해 선택된 채팅 해제
      setSelectedChatId(null)
      
      if (location.state.remixModel) {
        const validModels = ['gemini-2.5-flash-image', 'gemini-3-pro-image-preview']
        if (validModels.includes(location.state.remixModel)) {
          setGenerationOptions(prev => ({ ...prev, model: location.state.remixModel }))
        }
      }
      window.history.replaceState({}, document.title)
    }
  }, [location.state])

  const currentTokens = user?.tokens ?? 0
  const expectedTokens = useMemo(() => {
    return getExpectedTokens(
      generationOptions.model,
      generationOptions.aspectRatio,
      generationOptions.model === 'gemini-3-pro-image-preview' ? generationOptions.resolution : undefined
    )
  }, [generationOptions.model, generationOptions.aspectRatio, generationOptions.resolution])

  const isTokenInsufficient = currentTokens < expectedTokens

  useEffect(() => {
    if (!visitorId) return

    const loadChats = async () => {
      try {
        setIsLoadingChats(true)
        console.log('채팅 목록 로드 시작, visitorId:', visitorId)
        const loadedChats = await fetchChats(visitorId)
        console.log('로드된 채팅 목록:', loadedChats)
        
        if (!Array.isArray(loadedChats)) {
          console.error('채팅 목록이 배열이 아닙니다:', loadedChats)
          setChats([])
          return
        }
        
        const uniqueChats = Array.from(
          new Map(loadedChats.map((chat) => [chat.id, chat])).values()
        )
        console.log('고유 채팅 목록:', uniqueChats)
        setChats(uniqueChats)
        if (uniqueChats.length > 0 && !selectedChatId) {
          setSelectedChatId(uniqueChats[0].id)
        }
      } catch (error) {
        console.error('채팅 목록 로드 실패:', error)
        setChats([])
      } finally {
        setIsLoadingChats(false)
      }
    }

    loadChats()
  }, [visitorId])

  useEffect(() => {
    if (!visitorId || !selectedChatId) {
      setSelectedChatMessages([])
      return
    }

    const loadChatMessages = async () => {
      try {
        setIsLoading(true)
        const chatDetail = await fetchChatById(visitorId, selectedChatId)
        const messages = chatDetail.messages || []
        const uniqueMessages = Array.from(
          new Map(messages.map((msg) => [msg.id, msg])).values()
        )
        setSelectedChatMessages(uniqueMessages)
      } catch (error) {
        console.error('채팅 메시지 로드 실패:', error)
        setSelectedChatMessages([])
      } finally {
        setIsLoading(false)
      }
    }

    loadChatMessages()
  }, [visitorId, selectedChatId])

  const handleSelectChat = (chatId: string) => {
    setSelectedChatId(chatId)
    setShowChatList(false)
  }

  const handleNewChat = async () => {
    if (!visitorId) return

    try {
      const newChatResponse = await createChat(visitorId)
    const newChat: Chat = {
        id: newChatResponse.id,
        title: newChatResponse.title,
      lastMessage: '',
        timestamp: new Date().toISOString(),
        messageCount: 0,
      }
      setChats((prev) => {
        const existingIds = new Set(prev.map((c) => c.id))
        if (existingIds.has(newChat.id)) {
          return prev
        }
        return [newChat, ...prev]
      })
      setSelectedChatId(newChat.id)
      setSelectedChatMessages([])
    } catch (error) {
      console.error('새 채팅 생성 실패:', error)
    }
  }

  const buildGenerationJSON = (options: GenerationOptions, prompt: string) => {
    const json: any = {
      model: options.model,
      prompt: prompt,
      negativePrompt: options.negativePrompt,
      config: {
        aspectRatio: options.aspectRatio,
        seed: options.seed,
      },
    }

    if (options.model === 'gemini-3-pro-image-preview') {
      json.config.imageSize = options.resolution
      json.config.promptEnhancement = options.promptEnhancement
      json.config.stylePreset = options.stylePreset
    }

    return json
  }

  const handleSendMessage = async (content: string, image?: string | null) => {
    console.log('handleSendMessage 호출됨, content:', content)
    
    if (isTokenInsufficient) {
      setShowTokenModal(true)
      return
    }
    
    if (!visitorId) {
      console.error('visitorId가 없습니다.')
      return
    }

    let currentChatId = selectedChatId

    if (!currentChatId) {
      try {
        console.log('새 채팅 생성 중...')
        const newChatResponse = await createChat(visitorId)
        const newChat: Chat = {
          id: newChatResponse.id,
          title: newChatResponse.title,
          lastMessage: '',
          timestamp: new Date().toISOString(),
          messageCount: 0,
        }
        setChats((prev) => {
          const existingIds = new Set(prev.map((c) => c.id))
          if (existingIds.has(newChat.id)) {
            return prev
          }
          return [newChat, ...prev]
        })
        setSelectedChatId(newChat.id)
        currentChatId = newChat.id
        console.log('새 채팅 생성 완료:', newChat.id)
      } catch (error) {
        console.error('새 채팅 생성 실패:', error)
        return
      }
    }

    console.log('현재 옵션:', generationOptions)
    const jsonPayload = buildGenerationJSON(generationOptions, content)
    console.log('='.repeat(50))
    console.log('생성 옵션 JSON:')
    console.log(JSON.stringify(jsonPayload, null, 2))
    console.log('='.repeat(50))

    try {
      const userMessage = await addMessage(visitorId, currentChatId, {
        role: 'user',
        content,
        isRemix: !!image,
        originalImageUrl: image ? remixImageUrl : null,
        originalPrompt: image ? remixPrompt : null,
      })

      // 로컬 상태 업데이트
      setSelectedChatMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.id))
        if (existingIds.has(userMessage.id)) {
          return prev
        }
        return [...prev, userMessage]
      })
      await refreshChatsList()

    setIsLoading(true)

      try {
        let generationResult;
        
        if (image) {
          const remixRequest: ImageGenerationRequest = {
            ...jsonPayload,
            inputImage: image
          }
          generationResult = await generateRemix(visitorId, currentChatId, remixRequest)
        } else {
          const generationRequest: ImageGenerationRequest = {
            ...jsonPayload
          }
          generationResult = await generateImage(visitorId, generationRequest)
        }
        
        await refreshTokens()
        
        const assistantMessage = await addMessage(visitorId, currentChatId, {
          role: 'assistant',
          content: `이미지가 생성되었습니다.`,
          imageUrl: generationResult.result.imageUrl,
          generationOptions: jsonPayload,
          tokensUsed: generationResult.result.tokensUsed,
          textResponse: generationResult.result.textResponse || null,
          isRemix: generationResult.result.isRemix,
          inputImageUrl: generationResult.result.inputImageUrl
        })

        // 자동 커뮤니티 업로드 (멀티턴 리믹스인 경우)
        if (assistantMessage.isRemix && assistantMessage.imageUrl) {
            try {
                const uploadData = {
                    imageUrl: assistantMessage.imageUrl,
                    prompt: jsonPayload.prompt || 'No prompt',
                    model: jsonPayload.model || 'unknown',
                    tokensUsed: assistantMessage.tokensUsed || 0,
                    generationOptions: {
                        ...(jsonPayload.config || {}),
                        negativePrompt: jsonPayload.negativePrompt,
                        promptEnhancement: jsonPayload.config?.promptEnhancement,
                        stylePreset: jsonPayload.config?.stylePreset,
                        imageSize: jsonPayload.config?.imageSize,
                    },
                    isRemix: assistantMessage.isRemix,
                    originalImageUrl: assistantMessage.originalImageUrl || null,
                    originalPrompt: assistantMessage.originalPrompt || null,
                    inputImageUrl: assistantMessage.inputImageUrl || null,
                    chatId: currentChatId || null,
                    messageId: assistantMessage.id || null,
                }
                
                await uploadToCommunity(visitorId, uploadData)
                console.log('커뮤니티 자동 업로드 완료')
            } catch (uploadError) {
                console.error('커뮤니티 자동 업로드 실패:', uploadError)
            }
        }

        setSelectedChatMessages((prev) => {
          const existingIds = new Set(prev.map((m) => m.id))
          if (existingIds.has(assistantMessage.id)) {
            return prev
          }
          return [...prev, assistantMessage]
        })
        await refreshChatsList()
        
        setRemixImage(null)
        setRemixImageUrl(null)
        setRemixPrompt(null)
      } catch (error) {
        console.error('이미지 생성 실패:', error)
        const errorMessage = await addMessage(visitorId, currentChatId, {
          role: 'assistant',
          content: `이미지 생성 중 오류가 발생했습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`,
        })
        setSelectedChatMessages((prev) => {
          const existingIds = new Set(prev.map((m) => m.id))
          if (existingIds.has(errorMessage.id)) {
            return prev
          }
          return [...prev, errorMessage]
        })
      } finally {
        setIsLoading(false)
      }
    } catch (error) {
      console.error('메시지 전송 실패:', error)
      setIsLoading(false)
    }
  }

  const handleResetOptions = () => {
    setGenerationOptions(defaultOptions)
  }

  const refreshChatsList = async () => {
    if (!visitorId) return

    try {
      const loadedChats = await fetchChats(visitorId)
      const uniqueChats = Array.from(
        new Map(loadedChats.map((chat) => [chat.id, chat])).values()
      )
      setChats(uniqueChats)
    } catch (error) {
      console.error('채팅 목록 새로고침 실패:', error)
    }
  }

  const handleDeleteChat = async (chatId: string) => {
    if (!visitorId) return

    try {
      await deleteChat(visitorId, chatId)
      
      if (selectedChatId === chatId) {
        setSelectedChatId(null)
        setSelectedChatMessages([])
      }
      
      await refreshChatsList()
    } catch (error) {
      console.error('채팅 삭제 실패:', error)
      alert('채팅 삭제에 실패했습니다.')
    }
  }


  const formatTimestamp = (timestamp: string) => {
    try {
      const date = new Date(timestamp)
      return new Intl.DateTimeFormat('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date)
    } catch {
      return timestamp
    }
  }

  return (
    <div className="h-full flex relative">
      <motion.div
        className="hidden lg:block w-80 flex-shrink-0"
        initial={{ x: -320 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        <ChatList
          chats={chats.map((chat) => ({
            ...chat,
            timestamp: formatTimestamp(chat.timestamp),
          }))}
          selectedChatId={selectedChatId}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
        />
      </motion.div>

      <AnimatePresence>
        {showChatList && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-30 lg:hidden"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowChatList(false)}
              className="absolute inset-0 bg-black/50"
            />
            <motion.div
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="absolute left-0 top-0 bottom-0 w-80 bg-black border-r border-gray-900 shadow-2xl z-10"
            >
              <div className="p-4 border-b border-gray-900 flex items-center justify-between bg-gray-950">
                <h2 className="text-white font-semibold">채팅 목록</h2>
                <button
                  onClick={() => setShowChatList(false)}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ChatList
                chats={chats.map((chat) => ({
                  ...chat,
                  timestamp: formatTimestamp(chat.timestamp),
                }))}
                selectedChatId={selectedChatId}
                onSelectChat={handleSelectChat}
                onNewChat={handleNewChat}
                onDeleteChat={handleDeleteChat}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0 relative">
        <div className="flex items-center justify-between p-4 border-b border-gray-900 lg:hidden fixed top-14 left-0 right-0 z-20 bg-black/95 backdrop-blur-sm shadow-2xl">
          <button
            onClick={() => setShowChatList(true)}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            title="채팅 목록"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-white font-semibold">BananaHub</h1>
          <button
            onClick={() => setShowRightPanel(!showRightPanel)}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            title="옵션"
          >
            <PanelRightOpen className="w-5 h-5" />
          </button>
        </div>
        <div className="lg:hidden h-14"></div>
        <ChatWindow
          messages={selectedChatMessages.map((msg) => ({
            id: msg.id,
            role: msg.role,
            content: msg.content,
            imageUrl: msg.imageUrl || undefined,
            timestamp: formatTimestamp(msg.timestamp),
            tokensUsed: msg.tokensUsed,
            textResponse: msg.textResponse,
            generationOptions: msg.generationOptions || undefined,
            isRemix: msg.isRemix,
            originalImageUrl: msg.originalImageUrl,
            originalPrompt: msg.originalPrompt,
            inputImageUrl: msg.inputImageUrl,
          }))}
          onSendMessage={handleSendMessage}
          isLoading={isLoading || isLoadingChats}
          disabled={isTokenInsufficient}
          onDisabledClick={() => setShowTokenModal(true)}
          initialImage={remixImage}
          chatId={selectedChatId}
        />
      </div>

      <motion.div
        className="hidden lg:block w-80 flex-shrink-0"
        initial={{ x: 320 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        <RightPanel
          options={generationOptions}
          onOptionsChange={setGenerationOptions}
          onReset={handleResetOptions}
          disabled={isTokenInsufficient}
          onDisabledClick={() => setShowTokenModal(true)}
        />
      </motion.div>

      <AnimatePresence>
        {showRightPanel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 lg:hidden"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRightPanel(false)}
              className="absolute inset-0 bg-black/50"
            />
            <motion.div
              initial={{ x: 320 }}
              animate={{ x: 0 }}
              exit={{ x: 320 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="absolute right-0 top-0 bottom-0 w-80 bg-black border-l border-gray-900 shadow-2xl z-10 flex flex-col"
            >
              <div className="p-4 border-b border-gray-900 flex items-center justify-between flex-shrink-0 bg-gray-950">
                <h2 className="text-white font-semibold">옵션</h2>
                <button
                  onClick={() => setShowRightPanel(false)}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto min-h-0">
                <RightPanel
                  options={generationOptions}
                  onOptionsChange={setGenerationOptions}
                  onReset={handleResetOptions}
                  disabled={isTokenInsufficient}
                  onDisabledClick={() => setShowTokenModal(true)}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <TokenInsufficientModal
        isOpen={showTokenModal}
        onClose={() => setShowTokenModal(false)}
        currentTokens={currentTokens}
        requiredTokens={expectedTokens}
      />
    </div>
  )
}

export default Home

