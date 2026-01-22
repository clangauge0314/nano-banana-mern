import axios, { AxiosError } from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

export interface ApiResponse<T = any> {
  success?: boolean
  data?: T
  user?: T
  error?: string
  message?: string
}

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 300000,
})

let getVisitorId: (() => string | null) | null = null

export const setVisitorIdGetter = (getter: () => string | null) => {
  getVisitorId = getter
}

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 최초 접속 시에만 헤더로 visitorId 전송 (쿠키 설정을 위해)
    if (getVisitorId && config.headers) {
      const visitorId = getVisitorId()
      if (visitorId) {
        // GET 요청의 경우 쿼리 파라미터로도 전송 (최초 접속 시)
        if (config.method === 'get') {
          config.params = {
            ...config.params,
            visitorId,
          }
        }
        // 최초 접속 시에만 헤더 전송 (쿠키가 없을 때)
        if (typeof document !== 'undefined' && !document.cookie.includes('visitorId')) {
          config.headers['X-Visitor-Id'] = visitorId
        }
      }
    }

    return config
  },
  (error: AxiosError) => {
    return Promise.reject(error)
  }
)

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response
  },
  async (error: AxiosError<ApiResponse>) => {
    if (error.response) {
      const errorData = error.response.data as any
      
      const errorMessage = errorData?.error || errorData?.message || '서버 오류가 발생했습니다.'
      return Promise.reject(new Error(errorMessage))
    } else if (error.request) {
      return Promise.reject(new Error('서버에 연결할 수 없습니다.'))
    } else {
      return Promise.reject(error)
    }
  }
)

export const api = {
  get: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const response = await apiClient.get<ApiResponse<T>>(url, config)
    return (response.data.data || response.data.user || response.data) as T
  },

  post: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const response = await apiClient.post<ApiResponse<T>>(url, data, config)
    return (response.data.data || response.data.user || response.data) as T
  },

  put: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const response = await apiClient.put<ApiResponse<T>>(url, data, config)
    return (response.data.data || response.data.user || response.data) as T
  },

  patch: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const response = await apiClient.patch<ApiResponse<T>>(url, data, config)
    return (response.data.data || response.data.user || response.data) as T
  },

  delete: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const response = await apiClient.delete<ApiResponse<T>>(url, config)
    return (response.data.data || response.data.user || response.data) as T
  },
}

export const apiWithVisitorId = {
  get: async <T = any>(
    url: string,
    visitorId: string | null,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const hasCookie = typeof document !== 'undefined' && document.cookie.includes('visitorId')
    const headers = visitorId && !hasCookie ? { 'X-Visitor-Id': visitorId } : {}
    const params = visitorId ? { visitorId } : {}
    const response = await apiClient.get<ApiResponse<T>>(url, {
      ...config,
      headers: { ...config?.headers, ...headers },
      params: { ...config?.params, ...params },
    })
    return (response.data.data || response.data.user || response.data) as T
  },

  post: async <T = any>(
    url: string,
    visitorId: string | null,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const hasCookie = typeof document !== 'undefined' && document.cookie.includes('visitorId')
    const headers = visitorId && !hasCookie ? { 'X-Visitor-Id': visitorId } : {}
    const response = await apiClient.post<ApiResponse<T>>(url, data, {
      ...config,
      headers: { ...config?.headers, ...headers },
    })
    return (response.data.data || response.data.user || response.data) as T
  },

  patch: async <T = any>(
    url: string,
    visitorId: string | null,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const hasCookie = typeof document !== 'undefined' && document.cookie.includes('visitorId')
    const headers = visitorId && !hasCookie ? { 'X-Visitor-Id': visitorId } : {}
    const response = await apiClient.patch<ApiResponse<T>>(url, data, {
      ...config,
      headers: { ...config?.headers, ...headers },
    })
    return (response.data.data || response.data.user || response.data) as T
  },

  put: async <T = any>(
    url: string,
    visitorId: string | null,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const hasCookie = typeof document !== 'undefined' && document.cookie.includes('visitorId')
    const headers = visitorId && !hasCookie ? { 'X-Visitor-Id': visitorId } : {}
    const response = await apiClient.put<ApiResponse<T>>(url, data, {
      ...config,
      headers: { ...config?.headers, ...headers },
    })
    return (response.data.data || response.data.user || response.data) as T
  },

  delete: async <T = any>(
    url: string,
    visitorId: string | null,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const hasCookie = typeof document !== 'undefined' && document.cookie.includes('visitorId')
    const headers = visitorId && !hasCookie ? { 'X-Visitor-Id': visitorId } : {}
    const params = visitorId ? { visitorId } : {}
    const response = await apiClient.delete<ApiResponse<T>>(url, {
      ...config,
      headers: { ...config?.headers, ...headers },
      params: { ...config?.params, ...params },
    })
    return (response.data.data || response.data.user || response.data) as T
  },
}

export { apiClient }

export default api
