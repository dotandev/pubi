import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Publisher {
  id: string
  email: string
  firstName: string
  lastName: string
  avatar?: string
  bio?: string
  department?: string
  permissions: string[]
  publishingStats?: {
    articlesPublished: number
    totalViews: number
    totalLikes: number
    averageEngagement: number
  }
}

interface AuthState {
  publisher: Publisher | null
  token: string | null
  isAuthenticated: boolean
  login: (token: string, publisher: Publisher) => void
  logout: () => void
  updatePublisher: (publisher: Partial<Publisher>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      publisher: null,
      token: null,
      isAuthenticated: false,
      
      login: (token: string, publisher: Publisher) => {
        localStorage.setItem('publisher_token', token)
        localStorage.setItem('publisher_data', JSON.stringify(publisher))
        set({ token, publisher, isAuthenticated: true })
      },
      
      logout: () => {
        localStorage.removeItem('publisher_token')
        localStorage.removeItem('publisher_data')
        set({ token: null, publisher: null, isAuthenticated: false })
      },
      
      updatePublisher: (publisherData: Partial<Publisher>) => {
        const currentPublisher = get().publisher
        if (currentPublisher) {
          const updatedPublisher = { ...currentPublisher, ...publisherData }
          localStorage.setItem('publisher_data', JSON.stringify(updatedPublisher))
          set({ publisher: updatedPublisher })
        }
      },
    }),
    {
      name: 'publisher-auth-storage',
      partialize: (state) => ({ 
        publisher: state.publisher, 
        token: state.token, 
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
)

interface Article {
  _id: string
  title: string
  slug: string
  content: string
  excerpt: string
  status: 'draft' | 'in_progress' | 'submitted' | 'review' | 'published' | 'rejected' | 'archived' | 'scheduled'
  category: any
  author: any
  publishedAt?: string
  views: number
  likes: number
  shares: number
  createdAt: string
  updatedAt: string
}

interface Schedule {
  _id: string
  article: Article
  scheduledFor: string
  status: 'scheduled' | 'published' | 'cancelled' | 'failed'
  publishedAt?: string
  notes?: string
  socialMediaPosts?: any[]
}

interface Newsletter {
  _id: string
  title: string
  content: string
  articles: string[]
  recipients: number
  status: 'draft' | 'scheduled' | 'sent' | 'failed'
  scheduledFor?: string
  sentAt?: string
  openRate?: number
  clickRate?: number
  createdAt: string
  updatedAt: string
}

interface PublisherState {
  articles: Article[]
  schedules: Schedule[]
  newsletters: Newsletter[]
  categories: any[]
  loading: boolean
  error: string | null
  
  // Actions
  setArticles: (articles: Article[]) => void
  setSchedules: (schedules: Schedule[]) => void
  setNewsletters: (newsletters: Newsletter[]) => void
  setCategories: (categories: any[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  addSchedule: (schedule: Schedule) => void
  updateSchedule: (id: string, updates: Partial<Schedule>) => void
  removeSchedule: (id: string) => void
  addNewsletter: (newsletter: Newsletter) => void
  updateNewsletter: (id: string, updates: Partial<Newsletter>) => void
  removeNewsletter: (id: string) => void
}

export const usePublisherStore = create<PublisherState>((set, get) => ({
  articles: [],
  schedules: [],
  newsletters: [],
  categories: [],
  loading: false,
  error: null,
  
  setArticles: (articles) => set({ articles }),
  setSchedules: (schedules) => set({ schedules }),
  setNewsletters: (newsletters) => set({ newsletters }),
  setCategories: (categories) => set({ categories }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  
  addSchedule: (schedule) => {
    const schedules = get().schedules
    set({ schedules: [schedule, ...schedules] })
  },
  
  updateSchedule: (id, updates) => {
    const schedules = get().schedules
    const updatedSchedules = schedules.map(schedule => 
      schedule._id === id ? { ...schedule, ...updates } : schedule
    )
    set({ schedules: updatedSchedules })
  },
  
  removeSchedule: (id) => {
    const schedules = get().schedules
    const filteredSchedules = schedules.filter(schedule => schedule._id !== id)
    set({ schedules: filteredSchedules })
  },
  
  addNewsletter: (newsletter) => {
    const newsletters = get().newsletters
    set({ newsletters: [newsletter, ...newsletters] })
  },
  
  updateNewsletter: (id, updates) => {
    const newsletters = get().newsletters
    const updatedNewsletters = newsletters.map(newsletter => 
      newsletter._id === id ? { ...newsletter, ...updates } : newsletter
    )
    set({ newsletters: updatedNewsletters })
  },
  
  removeNewsletter: (id) => {
    const newsletters = get().newsletters
    const filteredNewsletters = newsletters.filter(newsletter => newsletter._id !== id)
    set({ newsletters: filteredNewsletters })
  },
}))

interface UIState {
  sidebarCollapsed: boolean
  activeTab: string
  theme: 'light' | 'dark'
  
  toggleSidebar: () => void
  setActiveTab: (tab: string) => void
  setTheme: (theme: 'light' | 'dark') => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      activeTab: 'dashboard',
      theme: 'light',
      
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'publisher-ui-storage',
    }
  )
)