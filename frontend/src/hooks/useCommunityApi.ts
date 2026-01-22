import { apiWithVisitorId } from '../utils/api'

export interface CommunityPost {
  _id: string
  visitorId: string
  nickname: string
  imageUrl: string
  prompt: string
  model: string
  tokensUsed: number
  generationOptions?: any
  likes: number
  views: number
  isLiked?: boolean
  createdAt: string
  isRemix?: boolean
  originalImageUrl?: string | null
  originalPrompt?: string | null
  inputImageUrl?: string | null
}

export interface UploadToCommunityRequest {
  imageUrl: string
  prompt: string
  model: string
  tokensUsed: number
  generationOptions?: any
  isRemix?: boolean
  originalImageUrl?: string | null
  originalPrompt?: string | null
  inputImageUrl?: string | null
  chatId?: string | null
  messageId?: string | null
}

export interface CommunityPostsResponse {
  posts: CommunityPost[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export async function fetchCommunityPosts(
  visitorId: string,
  page = 1,
  limit = 20,
  searchQuery = '',
  sortBy = 'createdAt',
  sortOrder = -1
): Promise<CommunityPostsResponse> {
  try {
    const res = await apiWithVisitorId.get<{ success: boolean; posts: CommunityPost[]; pagination: any }>(
      '/api/community',
      visitorId,
      { params: { page, limit, search: searchQuery, sortBy, sortOrder } }
    )
    if (res && Array.isArray(res.posts)) {
      return {
        posts: res.posts,
        pagination: res.pagination || { page, limit, total: 0, totalPages: 0 }
      }
    }
    return { posts: [], pagination: { page, limit, total: 0, totalPages: 0 } }
  } catch (error) {
    console.error('Failed to fetch community posts:', error)
    return { posts: [], pagination: { page, limit, total: 0, totalPages: 0 } }
  }
}

export async function uploadToCommunity(visitorId: string, data: UploadToCommunityRequest): Promise<CommunityPost> {
  const res = await apiWithVisitorId.post<{ success: boolean; post: CommunityPost }>(
    '/api/community',
    visitorId,
    data
  )
  return res.post
}

export async function incrementView(visitorId: string, postId: string): Promise<CommunityPost> {
    const res = await apiWithVisitorId.post<{ success: boolean; post: CommunityPost }>(
        `/api/community/${postId}/view`,
        visitorId
    )
    return res.post
}

export async function toggleLike(visitorId: string, postId: string): Promise<CommunityPost> {
    const res = await apiWithVisitorId.post<{ success: boolean; post: CommunityPost }>(
        `/api/community/${postId}/like`,
        visitorId
    )
    return res.post
}

export async function deletePost(visitorId: string, postId: string): Promise<void> {
    await apiWithVisitorId.delete(`/api/community/${postId}`, visitorId)
}

