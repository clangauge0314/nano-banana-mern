import { apiWithVisitorId } from '../utils/api'

export type BackendUser = {
  _id?: string
  visitorId: string
  nickname?: string | null
  tokens?: number
  createdAt?: string
  lastLoginAt?: string
  updatedAt?: string
}

export async function fetchUser(visitorId: string): Promise<BackendUser> {
  return apiWithVisitorId.get<BackendUser>('/api/users', visitorId)
}

export async function updateNickname(visitorId: string, nickname: string): Promise<BackendUser> {
  return apiWithVisitorId.patch<BackendUser>('/api/users/nickname', visitorId, { nickname })
}

export async function createUser(visitorId: string, nickname?: string | null): Promise<BackendUser> {
  return apiWithVisitorId.post<BackendUser>('/api/users', visitorId, { visitorId, nickname })
}

export async function updateUser(visitorId: string, updateData: Partial<BackendUser>): Promise<BackendUser> {
  return apiWithVisitorId.put<BackendUser>('/api/users', visitorId, updateData)
}

export async function deleteUser(visitorId: string): Promise<void> {
  return apiWithVisitorId.delete<void>('/api/users', visitorId)
}

export async function fetchUserTokens(visitorId: string): Promise<{ tokens: number; visitorId: string }> {
  return apiWithVisitorId.get<{ tokens: number; visitorId: string }>('/api/users/tokens', visitorId)
}
