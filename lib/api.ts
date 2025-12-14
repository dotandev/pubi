import axios, { AxiosResponse } from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('publisher_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('publisher_token')
      localStorage.removeItem('publisher_data')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// API Response type
export interface ApiResponse<T = any> {
  responseData: T
  responseCode: string
  responseMessage: string
  errors: string[]
}

// Publisher Authentication API
export const authApi = {
  login: (credentials: { email: string; password: string }) =>
    api.post<ApiResponse<{ token: string; publisher: any }>>('/publishers/auth/login', credentials),
  
  getProfile: () =>
    api.get<ApiResponse<any>>('/publishers/auth/profile'),
  
  updateProfile: (data: any) =>
    api.put<ApiResponse<any>>('/publishers/auth/profile', data),
}

// Articles API for Publishers
export const articlesApi = {
  getArticles: (params?: { 
    page?: number
    limit?: number
    status?: string
    category?: string
    search?: string
    author?: string
  }) =>
    api.get<ApiResponse<{ articles: any[]; pagination: any }>>('/articles', { params }),
  
  getArticle: (id: string) =>
    api.get<ApiResponse<any>>(`/articles/${id}`),
  
  publishArticle: (id: string) =>
    api.patch<ApiResponse<any>>(`/articles/${id}/publish`),
  
  unpublishArticle: (id: string) =>
    api.patch<ApiResponse<any>>(`/articles/${id}/unpublish`),
  
  getArticlesByStatus: (status: string, params?: { page?: number; limit?: number }) =>
    api.get<ApiResponse<{ articles: any[]; pagination: any }>>('/articles', { 
      params: { ...params, status } 
    }),

  getFeaturedArticles: (params?: { page?: number; limit?: number }) =>
    api.get<ApiResponse<any[]>>('/articles/featured', { params }),

  getBreakingNews: (params?: { page?: number; limit?: number }) =>
    api.get<ApiResponse<any[]>>('/articles/breaking', { params }),

  getTopArticles: (params?: { page?: number; limit?: number; days?: number }) =>
    api.get<ApiResponse<any[]>>('/articles/top', { params }),
}

// Publication Schedule API
export const scheduleApi = {
  getSchedules: (params?: { 
    page?: number
    limit?: number
    status?: string
    date?: string
  }) =>
    api.get<ApiResponse<{ schedules: any[]; pagination: any }>>('/publishers/schedules', { params }),
  
  createSchedule: (data: any) =>
    api.post<ApiResponse<any>>('/publishers/schedules', data),
  
  updateSchedule: (id: string, data: any) =>
    api.put<ApiResponse<any>>(`/publishers/schedules/${id}`, data),
  
  deleteSchedule: (id: string) =>
    api.delete<ApiResponse<any>>(`/publishers/schedules/${id}`),
  
  getUpcoming: (limit?: number) =>
    api.get<ApiResponse<any[]>>('/publishers/schedules/upcoming', { params: { limit } }),
}

// Analytics API
export const analyticsApi = {
  getDashboardStats: () =>
    api.get<ApiResponse<any>>('/publishers/analytics/dashboard'),
  
  getArticleAnalytics: (params?: { 
    articleId?: string
    startDate?: string
    endDate?: string
    period?: string
  }) =>
    api.get<ApiResponse<any>>('/publishers/analytics/articles', { params }),
  
  getTopArticles: (params?: { limit?: number; days?: number }) =>
    api.get<ApiResponse<any[]>>('/publishers/analytics/top-articles', { params }),
  
  getEngagementStats: (params?: { period?: string }) =>
    api.get<ApiResponse<any>>('/publishers/analytics/engagement', { params }),
  
  getTrafficSources: (params?: { period?: string }) =>
    api.get<ApiResponse<any>>('/publishers/analytics/traffic-sources', { params }),
}

// Newsletter API
export const newsletterApi = {
  getNewsletters: (params?: { 
    page?: number
    limit?: number
    status?: string
  }) =>
    api.get<ApiResponse<{ newsletters: any[]; pagination: any }>>('/publishers/newsletters', { params }),
  
  createNewsletter: (data: any) =>
    api.post<ApiResponse<any>>('/publishers/newsletters', data),
  
  updateNewsletter: (id: string, data: any) =>
    api.put<ApiResponse<any>>(`/publishers/newsletters/${id}`, data),
  
  deleteNewsletter: (id: string) =>
    api.delete<ApiResponse<any>>(`/publishers/newsletters/${id}`),
  
  sendNewsletter: (id: string) =>
    api.post<ApiResponse<any>>(`/publishers/newsletters/${id}/send`),
  
  scheduleNewsletter: (id: string, scheduledFor: string) =>
    api.post<ApiResponse<any>>(`/publishers/newsletters/${id}/schedule`, { scheduledFor }),
}

// Categories API
export const categoriesApi = {
  getCategories: () =>
    api.get<ApiResponse<any[]>>('/categories'),
}

// Upload API
export const uploadApi = {
  uploadImage: (file: File) => {
    const formData = new FormData()
    formData.append('image', file)
    return api.post<ApiResponse<{ url: string }>>('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  
  uploadFile: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post<ApiResponse<{ url: string }>>('/upload/file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
}

export default api