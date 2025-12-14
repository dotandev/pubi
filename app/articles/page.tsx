'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { articlesApi, categoriesApi } from '@/lib/api'
import { usePublisherStore } from '@/lib/store'
import { formatRelativeTime, getStatusColor, truncateText } from '@/lib/utils'
import {
  Search,
  Filter,
  Eye,
  Calendar,
  User,
  Tag,
  TrendingUp,
  Clock,
  Send,
  MoreHorizontal,
  CheckCircle,
  XCircle,
} from 'lucide-react'

interface Article {
  _id: string
  title: string
  slug: string
  excerpt: string
  status: 'draft' | 'review' | 'published' | 'archived' | 'scheduled'
  category: { _id: string; name: string; color?: string }
  author: { _id: string; firstName: string; lastName: string }
  views: number
  likesCount: number
  shares: number
  publishedAt?: string
  createdAt: string
  updatedAt: string
  tags: string[]
  isBreaking: boolean
  isFeatured: boolean
}

export default function ArticlesPage() {
  const router = useRouter()
  const { categories, setCategories } = usePublisherStore()
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchArticles = async () => {
    try {
      setLoading(true)
      const params: any = {
        page: currentPage,
        limit: 12,
      }

      if (searchTerm) params.search = searchTerm
      if (statusFilter !== 'all') params.status = statusFilter
      if (categoryFilter !== 'all') params.category = categoryFilter

      const response = await articlesApi.getArticles(params)
      
      if (response.data.responseCode === 'SUCCESS') {
        setArticles(response.data.responseData.articles)
        setTotalPages(response.data.responseData.pagination.pages)
      }
    } catch (error) {
      console.error('Error fetching articles:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await categoriesApi.getCategories()
      if (response.data.responseCode === 'SUCCESS') {
        setCategories(response.data.responseData)
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [setCategories])

  useEffect(() => {
    fetchArticles()
  }, [currentPage, statusFilter, categoryFilter])

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (currentPage === 1) {
        fetchArticles()
      } else {
        setCurrentPage(1)
      }
    }, 500)

    return () => clearTimeout(debounceTimer)
  }, [searchTerm])

  const handlePublishArticle = async (articleId: string) => {
    try {
      await articlesApi.publishArticle(articleId)
      fetchArticles()
    } catch (error) {
      console.error('Error publishing article:', error)
    }
  }

  const handleUnpublishArticle = async (articleId: string) => {
    try {
      await articlesApi.unpublishArticle(articleId)
      fetchArticles()
    } catch (error) {
      console.error('Error unpublishing article:', error)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'review':
        return <Clock className="w-4 h-4 text-yellow-600" />
      case 'scheduled':
        return <Calendar className="w-4 h-4 text-blue-600" />
      case 'archived':
        return <XCircle className="w-4 h-4 text-red-600" />
      default:
        return <Eye className="w-4 h-4 text-gray-600" />
    }
  }

  return (
    <DashboardLayout 
      title="Articles Management"
      actions={
        <Button onClick={() => router.push('/schedule')}>
          <Calendar className="w-4 h-4 mr-2" />
          Schedule Publication
        </Button>
      }
    >
      <div className="p-6 space-y-6">
        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search articles..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <div className="flex gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">All Status</option>
                  <option value="draft">Draft</option>
                  <option value="review">In Review</option>
                  <option value="published">Published</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="archived">Archived</option>
                </select>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">All Categories</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="flex justify-between">
                    <div className="h-6 w-16 bg-gray-200 rounded"></div>
                    <div className="h-6 w-12 bg-gray-200 rounded"></div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : articles.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <TrendingUp className="w-12 h-12 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No articles found</h3>
              <p className="text-gray-500 mb-4">
                {searchTerm || statusFilter !== 'all' || categoryFilter !== 'all'
                  ? 'Try adjusting your filters or search terms.'
                  : 'Articles will appear here once they are created.'}
              </p>
            </div>
          ) : (
            articles.map((article) => (
              <Card key={article._id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      {article.isBreaking && (
                        <Badge variant="destructive" className="text-xs">
                          BREAKING
                        </Badge>
                      )}
                      {article.isFeatured && (
                        <Badge className="text-xs bg-yellow-100 text-yellow-800">
                          FEATURED
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-1">
                      {getStatusIcon(article.status)}
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                    {article.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {truncateText(article.excerpt, 120)}
                  </p>

                  <div className="flex items-center space-x-4 text-xs text-gray-500 mb-4">
                    <div className="flex items-center space-x-1">
                      <User className="w-3 h-3" />
                      <span>{article.author.firstName} {article.author.lastName}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Tag className="w-3 h-3" />
                      <span>{article.category.name}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <Badge className={getStatusColor(article.status)}>
                      {article.status}
                    </Badge>
                    <div className="flex items-center space-x-3 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Eye className="w-3 h-3" />
                        <span>{article.views || 0}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <TrendingUp className="w-3 h-3" />
                        <span>{article.likesCount || 0}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {formatRelativeTime(article.updatedAt)}
                    </span>
                    <div className="flex space-x-1">
                      {article.status === 'published' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUnpublishArticle(article._id)}
                        >
                          Unpublish
                        </Button>
                      ) : article.status === 'review' ? (
                        <Button
                          size="sm"
                          onClick={() => handlePublishArticle(article._id)}
                        >
                          <Send className="w-3 h-3 mr-1" />
                          Publish
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/schedule?article=${article._id}`)}
                        >
                          <Calendar className="w-3 h-3 mr-1" />
                          Schedule
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            
            <div className="flex items-center space-x-2">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = i + 1
                return (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                )
              })}
            </div>
            
            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}