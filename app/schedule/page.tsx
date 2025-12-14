'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { scheduleApi, articlesApi } from '@/lib/api'
import { usePublisherStore } from '@/lib/store'
import { formatRelativeTime, getStatusColor } from '@/lib/utils'
import {
  Calendar,
  Clock,
  Send,
  Edit,
  Trash2,
  Plus,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react'

const scheduleSchema = z.object({
  article: z.string().min(1, 'Article is required'),
  scheduledFor: z.string().min(1, 'Schedule date is required'),
  notes: z.string().optional(),
  socialMediaPosts: z.array(z.object({
    platform: z.enum(['facebook', 'twitter', 'instagram', 'linkedin']),
    content: z.string().min(1, 'Content is required'),
    scheduled: z.boolean().default(true),
  })).optional(),
})

type ScheduleFormData = z.infer<typeof scheduleSchema>

interface Schedule {
  _id: string
  article: {
    _id: string
    title: string
    excerpt: string
    author: {
      firstName: string
      lastName: string
    }
  }
  scheduledFor: string
  status: 'scheduled' | 'published' | 'cancelled' | 'failed'
  publishedAt?: string
  notes?: string
  socialMediaPosts?: any[]
  createdAt: string
  updatedAt: string
}

export default function SchedulePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedArticle = searchParams.get('article')
  
  const { schedules, setSchedules } = usePublisherStore()
  const [loading, setLoading] = useState(true)
  const [articles, setArticles] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null)
  const [saving, setSaving] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ScheduleFormData>({
    resolver: zodResolver(scheduleSchema),
  })

  const selectedArticle = watch('article')

  const fetchSchedules = async () => {
    try {
      setLoading(true)
      const params: any = { page: 1, limit: 50 }
      if (statusFilter !== 'all') params.status = statusFilter

      const response = await scheduleApi.getSchedules(params)
      
      if (response.data.responseCode === 'SUCCESS') {
        setSchedules(response.data.responseData.schedules)
      }
    } catch (error) {
      console.error('Error fetching schedules:', error)
      toast.error('Failed to fetch schedules')
    } finally {
      setLoading(false)
    }
  }

  const fetchArticles = async () => {
    try {
      const response = await articlesApi.getArticles({ 
        status: 'review',
        limit: 100 
      })
      
      if (response.data.responseCode === 'SUCCESS') {
        setArticles(response.data.responseData.articles)
      }
    } catch (error) {
      console.error('Error fetching articles:', error)
    }
  }

  useEffect(() => {
    fetchSchedules()
    fetchArticles()
  }, [statusFilter, setSchedules])

  useEffect(() => {
    if (preselectedArticle) {
      setValue('article', preselectedArticle)
      setShowForm(true)
    }
  }, [preselectedArticle, setValue])

  const onSubmit = async (data: ScheduleFormData) => {
    try {
      setSaving(true)
      
      const scheduleData = {
        ...data,
        scheduledFor: new Date(data.scheduledFor).toISOString(),
        status: 'scheduled',
      }

      let response
      if (editingSchedule) {
        response = await scheduleApi.updateSchedule(editingSchedule._id, scheduleData)
      } else {
        response = await scheduleApi.createSchedule(scheduleData)
      }
      
      if (response.data.responseCode === 'SUCCESS') {
        toast.success(`Schedule ${editingSchedule ? 'updated' : 'created'} successfully`)
        setShowForm(false)
        setEditingSchedule(null)
        reset()
        fetchSchedules()
      } else {
        toast.error(response.data.responseMessage || 'Failed to save schedule')
      }
    } catch (error: any) {
      toast.error(error.response?.data?.responseMessage || 'Failed to save schedule')
      console.error('Save error:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (schedule: Schedule) => {
    setEditingSchedule(schedule)
    setValue('article', schedule.article._id)
    setValue('scheduledFor', new Date(schedule.scheduledFor).toISOString().slice(0, 16))
    setValue('notes', schedule.notes || '')
    setShowForm(true)
  }

  const handleDelete = async (scheduleId: string) => {
    if (window.confirm('Are you sure you want to delete this schedule?')) {
      try {
        await scheduleApi.deleteSchedule(scheduleId)
        toast.success('Schedule deleted successfully')
        fetchSchedules()
      } catch (error: any) {
        toast.error(error.response?.data?.responseMessage || 'Failed to delete schedule')
        console.error('Delete error:', error)
      }
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingSchedule(null)
    reset()
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-600" />
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-600" />
      default:
        return <Clock className="w-4 h-4 text-blue-600" />
    }
  }

  const filteredSchedules = schedules.filter(schedule => {
    const matchesSearch = schedule.article.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || schedule.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <DashboardLayout 
      title="Publication Schedule"
      actions={
        !showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Schedule Article
          </Button>
        )
      }
    >
      <div className="p-6 space-y-6">
        {/* Schedule Form */}
        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>
                {editingSchedule ? 'Edit Schedule' : 'Schedule Article for Publication'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Article *
                    </label>
                    <select
                      {...register('article')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="">Select an article</option>
                      {articles.map((article) => (
                        <option key={article._id} value={article._id}>
                          {article.title}
                        </option>
                      ))}
                    </select>
                    {errors.article && (
                      <p className="text-sm text-red-600 mt-1">{errors.article.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Scheduled Date & Time *
                    </label>
                    <Input
                      type="datetime-local"
                      {...register('scheduledFor')}
                      min={new Date().toISOString().slice(0, 16)}
                    />
                    {errors.scheduledFor && (
                      <p className="text-sm text-red-600 mt-1">{errors.scheduledFor.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    {...register('notes')}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Add any notes about this publication..."
                  />
                </div>

                {selectedArticle && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Selected Article Preview</h4>
                    {(() => {
                      const article = articles.find(a => a._id === selectedArticle)
                      return article ? (
                        <div>
                          <p className="font-medium">{article.title}</p>
                          <p className="text-sm text-gray-600 mt-1">{article.excerpt}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            By {article.author?.firstName} {article.author?.lastName}
                          </p>
                        </div>
                      ) : null
                    })()}
                  </div>
                )}

                <div className="flex space-x-2">
                  <Button type="submit" disabled={saving}>
                    <Calendar className="w-4 h-4 mr-2" />
                    {saving ? 'Saving...' : editingSchedule ? 'Update Schedule' : 'Schedule Article'}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCancel}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        {!showForm && (
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search schedules..."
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
                  <option value="scheduled">Scheduled</option>
                  <option value="published">Published</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Schedules List */}
        {!showForm && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Scheduled Publications ({filteredSchedules.length})</span>
                <Filter className="w-5 h-5 text-gray-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                </div>
              ) : filteredSchedules.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No schedules found</h3>
                  <p className="text-gray-500 mb-4">
                    {searchTerm || statusFilter !== 'all'
                      ? 'Try adjusting your filters.'
                      : 'Schedule your first article to get started.'}
                  </p>
                  <Button onClick={() => setShowForm(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Schedule Article
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredSchedules.map((schedule) => (
                    <div
                      key={schedule._id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-medium text-gray-900">
                              {schedule.article.title}
                            </h3>
                            {getStatusIcon(schedule.status)}
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-3">
                            {schedule.article.excerpt}
                          </p>
                          
                          <div className="flex items-center space-x-6 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>
                                {new Date(schedule.scheduledFor).toLocaleDateString()} at{' '}
                                {new Date(schedule.scheduledFor).toLocaleTimeString()}
                              </span>
                            </div>
                            
                            <div>
                              By {schedule.article.author.firstName} {schedule.article.author.lastName}
                            </div>
                            
                            <div>
                              Created {formatRelativeTime(schedule.createdAt)}
                            </div>
                          </div>
                          
                          {schedule.notes && (
                            <div className="mt-2 p-2 bg-gray-100 rounded text-sm text-gray-600">
                              <strong>Notes:</strong> {schedule.notes}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-3 ml-4">
                          <Badge className={getStatusColor(schedule.status)}>
                            {schedule.status}
                          </Badge>
                          
                          <div className="flex items-center space-x-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(schedule)}
                              disabled={schedule.status === 'published'}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(schedule._id)}
                              className="text-red-600 hover:text-red-700"
                              disabled={schedule.status === 'published'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}