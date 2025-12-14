'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { usePublisherStore, useAuthStore } from '@/lib/store'
import { analyticsApi, articlesApi, scheduleApi } from '@/lib/api'
import { formatRelativeTime, getStatusColor, formatNumber } from '@/lib/utils'
import {
  FileText,
  Calendar,
  TrendingUp,
  Eye,
  Heart,
  Share2,
  Clock,
  Users,
  Plus,
  Send,
  BarChart3,
  Mail,
} from 'lucide-react'

interface DashboardStats {
  totalArticles: number
  publishedArticles: number
  scheduledArticles: number
  totalViews: number
  totalLikes: number
  totalShares: number
  averageEngagement: number
  newslettersSent: number
}

export default function PublisherDashboard() {
  const router = useRouter()
  const { publisher } = useAuthStore()
  const { articles, schedules, setArticles, setSchedules, setLoading } = usePublisherStore()
  const [stats, setStats] = useState<DashboardStats>({
    totalArticles: 0,
    publishedArticles: 0,
    scheduledArticles: 0,
    totalViews: 0,
    totalLikes: 0,
    totalShares: 0,
    averageEngagement: 0,
    newslettersSent: 0,
  })
  const [recentArticles, setRecentArticles] = useState<any[]>([])
  const [upcomingSchedules, setUpcomingSchedules] = useState<any[]>([])

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        
        // Fetch recent articles
        const articlesResponse = await articlesApi.getArticles({ 
          page: 1, 
          limit: 10 
        })
        const articlesData = articlesResponse.data.responseData?.articles || []
        setArticles(articlesData)
        setRecentArticles(articlesData.slice(0, 5))

        // Fetch upcoming schedules
        const schedulesResponse = await scheduleApi.getUpcoming(5)
        const schedulesData = schedulesResponse.data.responseData || []
        setUpcomingSchedules(schedulesData)

        // Calculate stats from articles
        const totalArticles = articlesData.length
        const publishedArticles = articlesData.filter((a: any) => a.status === 'published').length
        const scheduledArticles = articlesData.filter((a: any) => a.status === 'scheduled').length
        const totalViews = articlesData.reduce((sum: number, a: any) => sum + (a.views || 0), 0)
        const totalLikes = articlesData.reduce((sum: number, a: any) => sum + (a.likesCount || 0), 0)
        const totalShares = articlesData.reduce((sum: number, a: any) => sum + (a.shares || 0), 0)

        setStats({
          totalArticles,
          publishedArticles,
          scheduledArticles,
          totalViews,
          totalLikes,
          totalShares,
          averageEngagement: totalViews > 0 ? ((totalLikes + totalShares) / totalViews * 100) : 0,
          newslettersSent: 12, // Mock data
        })

      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [setArticles, setSchedules, setLoading])

  const statCards = [
    {
      title: 'Total Articles',
      value: stats.totalArticles,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      change: '+12%',
      changeType: 'positive' as const,
    },
    {
      title: 'Published',
      value: stats.publishedArticles,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      change: '+8%',
      changeType: 'positive' as const,
    },
    {
      title: 'Total Views',
      value: formatNumber(stats.totalViews),
      icon: Eye,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      change: '+23%',
      changeType: 'positive' as const,
    },
    {
      title: 'Engagement',
      value: `${stats.averageEngagement.toFixed(1)}%`,
      icon: Heart,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      change: '+5%',
      changeType: 'positive' as const,
    },
  ]

  return (
    <DashboardLayout 
      title="Publisher Dashboard"
      actions={
        <Button onClick={() => router.push('/schedule')}>
          <Calendar className="w-4 h-4 mr-2" />
          Schedule Article
        </Button>
      }
    >
      <div className="p-6 space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg p-6 text-white">
          <h2 className="text-2xl font-bold mb-2">
            Welcome back, {publisher?.firstName || 'Publisher'}!
          </h2>
          <p className="text-purple-100">
            You have {stats.scheduledArticles} articles scheduled and {stats.publishedArticles} published articles.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat) => (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                    <div className="flex items-center mt-2">
                      <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                      <span className="text-sm text-green-600">{stat.change}</span>
                    </div>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor}`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Articles */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Recent Articles
                  <Button variant="outline" size="sm" onClick={() => router.push('/articles')}>
                    View All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentArticles.length > 0 ? recentArticles.map((article) => (
                    <div key={article._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 mb-1">
                          {article.title}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>By {article.author?.firstName} {article.author?.lastName}</span>
                          <span>•</span>
                          <span>{formatRelativeTime(article.updatedAt)}</span>
                          <span>•</span>
                          <span>{article.category?.name}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className={getStatusColor(article.status)}>
                          {article.status}
                        </Badge>
                        <div className="flex items-center text-sm text-gray-500">
                          <Eye className="w-4 h-4 mr-1" />
                          {article.views || 0}
                        </div>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No articles found. Articles will appear here once they are created.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full justify-start"
                  onClick={() => router.push('/schedule')}
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule Publication
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => router.push('/articles/published')}
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  View Published Articles
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => router.push('/analytics')}
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Analytics
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => router.push('/newsletters/create')}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Create Newsletter
                </Button>
              </CardContent>
            </Card>

            {/* Upcoming Schedules */}
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Publications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {upcomingSchedules.length > 0 ? upcomingSchedules.map((schedule) => (
                    <div key={schedule._id} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{schedule.article?.title}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(schedule.scheduledFor).toLocaleDateString()} at{' '}
                          {new Date(schedule.scheduledFor).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-4 text-gray-500">
                      <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No upcoming publications</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Performance Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Likes</span>
                  <span className="font-semibold">{formatNumber(stats.totalLikes)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Shares</span>
                  <span className="font-semibold">{formatNumber(stats.totalShares)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Newsletters Sent</span>
                  <span className="font-semibold">{stats.newslettersSent}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Avg. Engagement</span>
                  <span className="font-semibold text-green-600">{stats.averageEngagement.toFixed(1)}%</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}