import { create } from 'zustand'
import { useEffect } from 'react'
import { useFingerprintVisitorId } from '../hooks/useFingerprintVisitorId'
import type { BackendUser } from '../hooks/useUserApi'
import { fetchUser, updateNickname as apiUpdateNickname, fetchUserTokens } from '../hooks/useUserApi'
import { setVisitorIdGetter } from '../utils/api'

interface UserState {
  visitorId: string | null
  isLoadingVisitorId: boolean
  user: BackendUser | null
  isLoadingUser: boolean
  error: string | null
  setVisitorId: (visitorId: string | null) => void
  setLoadingVisitorId: (loading: boolean) => void
  setUser: (user: BackendUser | null) => void
  setLoadingUser: (loading: boolean) => void
  setError: (error: string | null) => void
  refreshUser: () => Promise<void>
  refreshTokens: () => Promise<void>
  updateNickname: (nickname: string) => Promise<void>
}

export const useUserStore = create<UserState>((set, get) => ({
  visitorId: null,
  isLoadingVisitorId: true,
  user: null,
  isLoadingUser: true,
  error: null,

  setVisitorId: (visitorId) => set({ visitorId }),
  setLoadingVisitorId: (loading) => set({ isLoadingVisitorId: loading }),
  setUser: (user) => set({ user }),
  setLoadingUser: (loading) => set({ isLoadingUser: loading }),
  setError: (error) => set({ error }),

  refreshUser: async () => {
    const { visitorId } = get()
    if (!visitorId) return

    set({ error: null })
    try {
      const response = await fetchUser(visitorId) as any
      set({ user: response.user || response })
    } catch (e) {
      set({ error: e instanceof Error ? e.message : '유저 조회 실패' })
    }
  },

  refreshTokens: async () => {
    const { visitorId } = get()
    if (!visitorId) return

    set({ error: null })
    try {
      const { tokens } = await fetchUserTokens(visitorId)
      const { user } = get()
      if (user) {
        set({ user: { ...user, tokens } })
      } else {
        const newUser = await fetchUser(visitorId)
        set({ user: { ...newUser, tokens } })
      }
    } catch (e) {
      set({ error: e instanceof Error ? e.message : '토큰 조회 실패' })
    }
  },

  updateNickname: async (nickname: string) => {
    const { visitorId } = get()
    if (!visitorId) return

    set({ error: null })
    try {
      const user = await apiUpdateNickname(visitorId, nickname)
      set({ user })
    } catch (e) {
      set({ error: e instanceof Error ? e.message : '닉네임 변경 실패' })
      throw e
    }
  },
}))

export function useInitializeUser() {
  const { visitorId, isLoading } = useFingerprintVisitorId()
  const { setVisitorId, setLoadingVisitorId, refreshUser, refreshTokens, setLoadingUser, visitorId: storeVisitorId } = useUserStore()

  useEffect(() => {
    setVisitorIdGetter(() => storeVisitorId)
  }, [storeVisitorId])

  useEffect(() => {
    setVisitorId(visitorId)
    setLoadingVisitorId(isLoading)
  }, [visitorId, isLoading, setVisitorId, setLoadingVisitorId])

  useEffect(() => {
    if (isLoading) return
    if (!visitorId) {
      setLoadingUser(false)
      return
    }

    const run = async () => {
      try {
        setLoadingUser(true)
        await refreshUser()
        await refreshTokens()
      } catch (e) {
      } finally {
        setLoadingUser(false)
      }
    }

    run()
  }, [visitorId, isLoading, refreshUser, refreshTokens, setLoadingUser])
}
