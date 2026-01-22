import { apiWithVisitorId } from '../utils/api'

export interface Chat {
  id: string
  title: string
  lastMessage: string
  timestamp: string
  messageCount: number
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  imageUrl?: string | null
  generationOptions?: any
  tokensUsed?: number | null
  textResponse?: string | null
  timestamp: string
  isRemix?: boolean
  originalImageUrl?: string | null
  originalPrompt?: string | null
  inputImageUrl?: string | null
}

export interface ChatDetail {
  id: string
  title: string
  messages: Message[]
  createdAt: string
  updatedAt: string
  lastMessageAt: string | null
}

export async function fetchChats(visitorId: string, limit?: number): Promise<Chat[]> {
  const params = limit ? { limit: limit.toString() } : undefined
  try {
    const res = await apiWithVisitorId.get<{ success?: boolean; chats: Chat[] }>('/api/chats', visitorId, { params })
    console.log('fetchChats 응답:', res)
    
    if (typeof res === 'object' && res !== null) {
      if ('chats' in res && Array.isArray(res.chats)) {
        return res.chats
      }
      if (Array.isArray(res)) {
        return res
      }
    }
    
    console.error('Unexpected response format:', res)
    return []
  } catch (error) {
    console.error('fetchChats 에러:', error)
    throw error
  }
}

export async function fetchChatById(visitorId: string, chatId: string): Promise<ChatDetail> {
  return apiWithVisitorId.get<{ chat: ChatDetail }>(`/api/chats/${chatId}`, visitorId).then(res => {
    if (typeof res === 'object' && 'chat' in res) {
      return res.chat
    }
    return res as any
  })
}

export async function createChat(visitorId: string, title?: string): Promise<{ id: string; title: string }> {
  return apiWithVisitorId.post<{ chat: { id: string; title: string } }>('/api/chats', visitorId, {
    title,
  }).then(res => {
    if (typeof res === 'object' && 'chat' in res) {
      return res.chat
    }
    return res as any
  })
}

export async function addMessage(
  visitorId: string,
  chatId: string,
  message: {
    role: 'user' | 'assistant'
    content?: string
    imageUrl?: string
    generationOptions?: any
    tokensUsed?: number
    textResponse?: string | null
    isRemix?: boolean
    originalImageUrl?: string | null
    originalPrompt?: string | null
    inputImageUrl?: string | null
  }
): Promise<Message> {
  return apiWithVisitorId.post<{ message: Message }>(`/api/chats/${chatId}/messages`, visitorId, message).then(res => {
    if (typeof res === 'object' && 'message' in res) {
      return res.message
    }
    return res as any
  })
}

export async function updateChatTitle(visitorId: string, chatId: string, title: string): Promise<void> {
  return apiWithVisitorId.patch(`/api/chats/${chatId}/title`, visitorId, { title })
}

export async function deleteChat(visitorId: string, chatId: string): Promise<void> {
  return apiWithVisitorId.delete(`/api/chats/${chatId}`, visitorId)
}

export interface ImageGenerationRequest {
  model: string
  prompt: string
  negativePrompt: string
  config: {
    aspectRatio: string
    seed: number | null
    imageSize?: string
    promptEnhancement?: boolean
    stylePreset?: string
  }
  inputImage?: string
}

export interface ImageGenerationResponse {
  imageUrl: string
  tokensUsed: number
  remainingTokens?: number
  textResponse?: string | null
  generationId?: string
  isRemix?: boolean
  inputImageUrl?: string | null
}

export interface GenerateImageResponse {
  result: ImageGenerationResponse
}

export async function generateImage(visitorId: string, request: ImageGenerationRequest): Promise<GenerateImageResponse> {
  return apiWithVisitorId.post<GenerateImageResponse>('/api/images/generate', visitorId, request, {
    timeout: 600000
  })
}

export async function generateRemix(visitorId: string, chatId: string, request: ImageGenerationRequest): Promise<GenerateImageResponse> {
  if (!request.inputImage) {
    throw new Error('inputImage is required for remix');
    }
  return apiWithVisitorId.post<GenerateImageResponse>('/api/remix/remix', visitorId, {
    ...request,
    chatId
  }, {
    timeout: 600000
  })
}

