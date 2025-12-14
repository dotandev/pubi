'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { newsletterApi } from '@/lib/api'
import { usePublisherStore } from '@/lib/store'
import { formatRelativeTime, getStatusColor, truncateText } from '@/lib/utils'
import {
  Plus,
  Search,
  Filter,
  Mail,
  Send,
  Edit,
  Trash2,
  Calendar,
  Users,
  Eye,
  TrendingUp,
  Clock,
  CheckCircle,
} from 'lucide-react'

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

export default function NewslettersPage() {
  const router = useRouter()
  const { newsletters, setNewsletters } = usePublisherStore()
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchNewsletters = async () => {
    try {
      setLoading(true)
      const params: any = {
        page: currentPage,
        limit: 12,
      }

      if (statusFilter !== 'all') params.status = statusFilter

      const response = await newsletterApi.getNewsletters(params)
      
      if (response.data.responseCode === 'SUCCESS') {
        setNewsletters(response.data.responseData.newsletters)
        setTotalPages(response.data.responseData.pagination.pages)
      }
    } catch (error) {
      console.error('Error fetching newsletters:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNewsletters()
  }, [currentPage, statusFilter, setNewsletters])

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (currentPage === 1) {
        fetchNewsletters()
      } else {
        setCurrentPage(1)
      }
    }, 500)

    return () => clearTimeout(debounceTimer)
  }, [searchTerm])

  const handleSendNewsletter = async (newsletterId: string) => {
    if (window.confirm('Are you sure you want to send this newsletter?')) {
      try {
        await newsletterApi.sendNewsletter(newsletterId)
        fetchNewsletters()
      } catch (error) {
        console.error('Error sending newsletter:', error)
      }
    }
  }

  const handleDeleteNewsletter = async (newsletterId: string) => {
    if (window.confirm('Are you sure you want to delete this newsletter?')) {
      try {
        await newsletterApi.deleteNewsletter(newsletterId)
        fetchNewsletters()
      } catch (error) {
        console.error('Error deleting newsletter:', error)
      }
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'scheduled':
        return <Calendar className="w-4 h-4 text-blue-600" />
      case 'failed':
        return <TrendingUp className="w-4 h-4 text-red-600" />
      default:
        return <Edit className="w-4 h-4 text-gray-600" />
    }
  }

  const filteredNewsletters = newsletters.filter(newsletter => {
    const matchesSearch = newsletter.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || newsletter.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <DashboardLayout 
      title="Newsletter Management"
      actions={
        <Button onClick={() => router.push('/newsletters/create')}>
          <Plus className="w-4 h-4 mr-2" />
          Create Newsletter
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
                    placeholder="Search newsletters..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="sent">Sent</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Newsletters Grid */}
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
          ) : filteredNewsletters.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <Mail className="w-12 h-12 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No newsletters found</h3>
              <p className="text-gray-500 mb-4">
                {searchTerm || statusFilter !== 'all'
                  ? 'Try adjusting your filters or search terms.'
                  : 'Create your first newsletter to get started.'}
              </p>
              <Button onClick={() => router.push('/newsletters/create')}>
                <Plus className="w-4 h-4 mr-2" />
                Create Newsletter
              </Button>
            </div>
          ) : (
            filteredNewsletters.map((newsletter) => (
              <Card key={newsletter._id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 line-clamp-2">
                      {newsletter.title}
                    </h3>
                    <div className="flex items-center space-x-1 ml-2">
                      {getStatusIcon(newsletter.status)}
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {truncateText(newsletter.content.replace(/<[^>]*>/g, ''), 120)}
                  </p>

                  <div className="flex items-center space-x-4 text-xs text-gray-500 mb-4">
                    <div className="flex items-center space-x-1">
                      <Users className="w-3 h-3" />
                      <span>{newsletter.recipients.toLocaleString()} recipients</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Mail className="w-3 h-3" />
                      <span>{newsletter.articles.length} articles</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <Badge className={getStatusColor(newsletter.status)}>
                      {newsletter.status}
                    </Badge>
                    
                    {newsletter.status === 'sent' && newsletter.openRate && (
                      <div className="flex items-center space-x-3 text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Eye className="w-3 h-3" />
                          <span>{newsletter.openRate.toFixed(1)}%</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <TrendingUp className="w-3 h-3" />
                          <span>{newsletter.clickRate?.toFixed(1) || 0}%</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs text-gray-500">
                      {newsletter.status === 'sent' && newsletter.sentAt
                        ? `Sent ${formatRelativeTime(newsletter.sentAt)}`
                        : newsletter.status === 'scheduled' && newsletter.scheduledFor
                        ? `Scheduled for ${new Date(newsletter.scheduledFor).toLocaleDateString()}`
                        : `Updated ${formatRelativeTime(newsletter.updatedAt)}`}
                    </span>
                  </div>

                  <div className="flex space-x-2">
                    {newsletter.status === 'draft' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleSendNewsletter(newsletter._id)}
                        >
                          <Send className="w-3 h-3 mr-1" />
                          Send
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/newsletters/${newsletter._id}/edit`)}
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                      </>
                    )}
                    
                    {newsletter.status === 'scheduled' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/newsletters/${newsletter._id}/edit`)}
                      >
                        <Calendar className="w-3 h-3 mr-1" />
                        Reschedule
                      </Button>
                    )}
                    
                    {newsletter.status === 'sent' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/newsletters/${newsletter._id}/analytics`)}
                      >
                        <TrendingUp className="w-3 h-3 mr-1" />
                        Analytics
                      </Button>
                    )}
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteNewsletter(newsletter._id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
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