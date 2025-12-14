'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { analyticsApi } from '@/lib/api'
import { formatNumber, formatPercentage, formatRelativeTime } from '@/lib/utils'
import {
  TrendingUp,
  TrendingDown,
  Eye,
  Heart,
  Share2,
  Clock,
  Users,
  Calendar,
  BarChart3,
  Globe,
  Smartphone,
  Monitor,
  Tablet,
} from 'lucide-react'

interface AnalyticsData {
  totalViews: number
  totalLikes: number
  totalShares: number
  totalComments: number
  averageReadTime: number
  bounceRate: number
  topArticles: Array<{
    _id: string
    title: string
    views: number
    likes: number
    shares: number
    publishedAt: string
    engagement: number
  }>
  trafficSources: Array<{
    source: string
    visits: number
    percentage: number
  }>
  deviceTypes: {
    desktop: number
    mobile: number
    tablet: number
  }
  weeklyStats: Array<{
    date: string
    views: number
    engagement: number
    articles: number
  }>
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('30d')

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const response = await analyticsApi.getDashboardStats()
      
      if (response.data.responseCode === 'SUCCESS') {
        // Mock comprehensive analytics data
        setAnalytics({
          totalViews: 125430,
          totalLikes: 8920,
          totalShares: 3240,
          totalComments: 1560,
          averageReadTime: 4.2,
          bounceRate: 32.5,
          topArticles: [
            {
              _id: '1',
              title: 'Breaking: Major Economic Policy Changes Announced',
              views: 15420,
              likes: 890,
              shares: 234,
              publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
              engagement: 7.3,
            },
            {
              _id: '2',
              title: 'Technology Trends Shaping the Future of Work',
              views: 12340,
              likes: 720,
              shares: 189,
              publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
              engagement: 7.4,
            },
            {
              _id: '3',
              title: 'Climate Change: New Research Findings',
              views: 9870,
              likes: 560,
              shares: 156,
              publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
              engagement: 7.3,
            },
            {
              _id: '4',
              title: 'Healthcare Innovation in the Digital Age',
              views: 8230,
              likes: 445,
              shares: 123,
              publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
              engagement: 6.9,
            },
            {
              _id: '5',
              title: 'Global Markets: Weekly Analysis',
              views: 7650,
              likes: 398,
              shares: 98,
              publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
              engagement: 6.5,
            },
          ],
          trafficSources: [
            { source: 'Direct', visits: 45230, percentage: 36.1 },
            { source: 'Google Search', visits: 32140, percentage: 25.6 },
            { source: 'Social Media', visits: 28950, percentage: 23.1 },
            { source: 'Referrals', visits: 12340, percentage: 9.8 },
            { source: 'Email', visits: 6770, percentage: 5.4 },
          ],
          deviceTypes: {
            desktop: 52340,
            mobile: 58920,
            tablet: 14170,
          },
          weeklyStats: [
            { date: '2024-01-01', views: 18420, engagement: 7.2, articles: 12 },
            { date: '2024-01-02', views: 19230, engagement: 7.8, articles: 15 },
            { date: '2024-01-03', views: 21120, engagement: 8.1, articles: 18 },
            { date: '2024-01-04', views: 17890, engagement: 7.5, articles: 14 },
            { date: '2024-01-05', views: 20560, engagement: 8.3, articles: 16 },
            { date: '2024-01-06', views: 16670, engagement: 7.1, articles: 13 },
            { date: '2024-01-07', views: 15980, engagement: 6.9, articles: 11 },
          ],
        })
      }
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [period])

  if (loading) {
    return (
      <DashboardLayout title="Analytics">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      </DashboardLayout>
    )
  }

  if (!analytics) {
    return (
      <DashboardLayout title="Analytics">
        <div className="p-6">
          <div className="text-center py-12">
            <BarChart3 className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No analytics data available</h3>
            <p className="text-gray-500">Analytics data will appear here once you have published articles.</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  const totalDevices = analytics.deviceTypes.desktop + analytics.deviceTypes.mobile + analytics.deviceTypes.tablet

  return (
    <DashboardLayout 
      title="Analytics Dashboard"
      actions={
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
        </select>
      }
    >
      <div className="p-6 space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Views</p>
                  <p className="text-3xl font-bold text-gray-900">{formatNumber(analytics.totalViews)}</p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                    <span className="text-sm text-green-600">+18.2%</span>
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-full">
                  <Eye className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Likes</p>
                  <p className="text-3xl font-bold text-gray-900">{formatNumber(analytics.totalLikes)}</p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                    <span className="text-sm text-green-600">+25.1%</span>
                  </div>
                </div>
                <div className="p-3 bg-red-50 rounded-full">
                  <Heart className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Shares</p>
                  <p className="text-3xl font-bold text-gray-900">{formatNumber(analytics.totalShares)}</p>
                  <div className="flex items-center mt-2">
                    <TrendingDown className="w-4 h-4 text-red-600 mr-1" />
                    <span className="text-sm text-red-600">-5.3%</span>
                  </div>
                </div>
                <div className="p-3 bg-purple-50 rounded-full">
                  <Share2 className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg. Read Time</p>
                  <p className="text-3xl font-bold text-gray-900">{analytics.averageReadTime}m</p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                    <span className="text-sm text-green-600">+8.7%</span>
                  </div>
                </div>
                <div className="p-3 bg-yellow-50 rounded-full">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Data */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Performing Articles */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Articles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.topArticles.map((article, index) => (
                  <div key={article._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          #{index + 1}
                        </Badge>
                        <span className="text-sm font-medium text-gray-900 line-clamp-1">
                          {article.title}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Eye className="w-3 h-3" />
                          <span>{formatNumber(article.views)}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Heart className="w-3 h-3" />
                          <span>{article.likes}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Share2 className="w-3 h-3" />
                          <span>{article.shares}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <TrendingUp className="w-3 h-3" />
                          <span>{article.engagement}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Traffic Sources */}
          <Card>
            <CardHeader>
              <CardTitle>Traffic Sources</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.trafficSources.map((source) => (
                  <div key={source.source} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-purple-600 rounded-full"></div>
                      <span className="text-sm font-medium text-gray-900">{source.source}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-sm text-gray-600">{formatNumber(source.visits)}</span>
                      <span className="text-sm font-medium text-purple-600">
                        {formatPercentage(source.percentage)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Device Types & Weekly Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Device Types */}
          <Card>
            <CardHeader>
              <CardTitle>Device Types</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Smartphone className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium text-gray-900">Mobile</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-600">{formatNumber(analytics.deviceTypes.mobile)}</span>
                    <span className="text-sm font-medium text-blue-600">
                      {formatPercentage((analytics.deviceTypes.mobile / totalDevices) * 100)}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Monitor className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium text-gray-900">Desktop</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-600">{formatNumber(analytics.deviceTypes.desktop)}</span>
                    <span className="text-sm font-medium text-green-600">
                      {formatPercentage((analytics.deviceTypes.desktop / totalDevices) * 100)}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Tablet className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium text-gray-900">Tablet</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-600">{formatNumber(analytics.deviceTypes.tablet)}</span>
                    <span className="text-sm font-medium text-purple-600">
                      {formatPercentage((analytics.deviceTypes.tablet / totalDevices) * 100)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Weekly Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-7 gap-2">
                  {analytics.weeklyStats.map((day, index) => (
                    <div key={day.date} className="text-center">
                      <div className="text-xs text-gray-500 mb-2">
                        {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                      </div>
                      <div className="bg-gray-100 rounded-lg p-2 space-y-1">
                        <div className="text-xs font-medium text-gray-900">
                          {formatNumber(day.views)}
                        </div>
                        <div className="text-xs text-gray-500">views</div>
                        <div className="text-xs text-purple-600">{day.engagement}%</div>
                        <div className="text-xs text-blue-600">{day.articles} articles</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6 text-center">
              <Users className="w-8 h-8 mx-auto text-blue-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">{formatNumber(analytics.totalComments)}</p>
              <p className="text-sm text-gray-600">Total Comments</p>
              <div className="flex items-center justify-center mt-2">
                <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                <span className="text-sm text-green-600">+12.3%</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Globe className="w-8 h-8 mx-auto text-purple-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">{formatPercentage(analytics.bounceRate)}</p>
              <p className="text-sm text-gray-600">Bounce Rate</p>
              <div className="flex items-center justify-center mt-2">
                <TrendingDown className="w-4 h-4 text-green-600 mr-1" />
                <span className="text-sm text-green-600">-3.2%</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <BarChart3 className="w-8 h-8 mx-auto text-green-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {formatPercentage(((analytics.totalLikes + analytics.totalShares) / analytics.totalViews) * 100)}
              </p>
              <p className="text-sm text-gray-600">Engagement Rate</p>
              <div className="flex items-center justify-center mt-2">
                <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                <span className="text-sm text-green-600">+7.8%</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}