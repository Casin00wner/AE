/**
 * Competitive Intelligence Dashboard
 * Overview of market intelligence, trends, and Haterade consumption
 */

'use client';

import React, { useState, useEffect } from 'react';
import {
  CompetitiveIntelligence,
  TrendAnalysis,
  SentimentAnalysisResult,
  TrendDetectionResult,
  SalesContext
} from '@/lib/competitive-intelligence/types';
import { competitiveIntelligenceService } from '@/lib/competitive-intelligence/service';
import { competitiveAnalyticsService } from '@/lib/competitive-intelligence/analytics';
import HateradeDeliveryComponent from './HateradeDelivery';

interface DashboardProps {
  userId: string;
  context?: SalesContext;
  personalityType?: 'standard' | 'jonny_sales';
}

export function CompetitiveIntelligenceDashboard({
  userId,
  context,
  personalityType = 'standard'
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'haterade' | 'trends' | 'analytics'>('overview');
  const [intelligence, setIntelligence] = useState<CompetitiveIntelligence[]>([]);
  const [trendAnalysis, setTrendAnalysis] = useState<TrendAnalysis | null>(null);
  const [sentimentAnalysis, setSentimentAnalysis] = useState<SentimentAnalysisResult | null>(null);
  const [trendDetection, setTrendDetection] = useState<TrendDetectionResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('30d');

  useEffect(() => {
    loadDashboardData();
  }, [timeframe]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load contextual intelligence
      const contextualIntel = context 
        ? await competitiveIntelligenceService.getContextualIntelligence(context, personalityType)
        : [];
      
      setIntelligence(contextualIntel);
      
      // Update analytics service with current intelligence
      competitiveAnalyticsService.updateIntelligence(contextualIntel);
      
      // Load analytics
      const [sentiment, trends, analysis] = await Promise.all([
        competitiveAnalyticsService.analyzeSentiment(timeframe),
        competitiveAnalyticsService.detectTrends(timeframe),
        competitiveAnalyticsService.generateTrendAnalysis(timeframe)
      ]);
      
      setSentimentAnalysis(sentiment);
      setTrendDetection(trends);
      setTrendAnalysis(analysis);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSentimentColor = (score: number) => {
    if (score > 0.2) return 'text-green-600';
    if (score < -0.2) return 'text-red-600';
    return 'text-yellow-600';
  };

  const getSentimentIcon = (score: number) => {
    if (score > 0.2) return '😊';
    if (score < -0.2) return '😟';
    return '😐';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading competitive intelligence...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              🍼 Competitive Intelligence Dashboard
            </h1>
            <p className="text-gray-600 mt-1">
              "Don't believe the haters, but do listen to what they are saying"
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
            <button
              onClick={loadDashboardData}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              🔄 Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'haterade', label: 'Haterade Delivery', icon: '🍼' },
            { id: 'trends', label: 'Trends', icon: '📈' },
            { id: 'analytics', label: 'Analytics', icon: '🔍' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <div className="text-2xl mr-3">📝</div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Intelligence</p>
                  <p className="text-2xl font-bold text-gray-900">{intelligence.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <div className="text-2xl mr-3">{getSentimentIcon(sentimentAnalysis?.overall.overallScore || 0)}</div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Overall Sentiment</p>
                  <p className={`text-2xl font-bold ${getSentimentColor(sentimentAnalysis?.overall.overallScore || 0)}`}>
                    {sentimentAnalysis?.overall.overallScore ? 
                      (sentimentAnalysis.overall.overallScore > 0 ? '+' : '') + 
                      (sentimentAnalysis.overall.overallScore * 100).toFixed(1) + '%' 
                      : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <div className="text-2xl mr-3">🚨</div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Critical Issues</p>
                  <p className="text-2xl font-bold text-red-600">
                    {intelligence.filter(i => i.severity === 'critical').length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <div className="text-2xl mr-3">📈</div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Trending Topics</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {trendDetection?.trendingTopics.length || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Intelligence */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Recent Intelligence</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {intelligence.slice(0, 5).map((intel) => (
                <div key={intel.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          intel.severity === 'critical' ? 'bg-red-100 text-red-800' :
                          intel.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                          intel.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {intel.severity}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          intel.sentiment === 'positive' ? 'bg-green-100 text-green-800' :
                          intel.sentiment === 'negative' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {intel.sentiment}
                        </span>
                      </div>
                      <h4 className="font-semibold text-gray-900 mb-1">{intel.title}</h4>
                      <p className="text-gray-600 text-sm line-clamp-2">{intel.content}</p>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                        <span>{intel.source.name}</span>
                        <span>{new Date(intel.dateCollected).toLocaleDateString()}</span>
                        {intel.competitors.length > 0 && (
                          <span>vs {intel.competitors.join(', ')}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'haterade' && context && (
        <HateradeDeliveryComponent
          userId={userId}
          context={context}
          personalityType={personalityType}
          onConsumptionTracked={(metrics) => {
            console.log('Consumption tracked:', metrics);
          }}
        />
      )}

      {activeTab === 'trends' && trendDetection && (
        <div className="space-y-6">
          {/* Trending Topics */}
          {trendDetection.trendingTopics.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">🔥 Trending Topics</h3>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {trendDetection.trendingTopics.map((topic, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900">{topic.topic}</h4>
                        <span className="text-green-600 font-medium">
                          +{topic.growthRate.toFixed(1)}%
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        {topic.mentionCount} mentions
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {topic.keyPhrases.map((phrase, i) => (
                          <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                            {phrase}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Emerging Concerns */}
          {trendDetection.emergingConcerns.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">⚠️ Emerging Concerns</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {trendDetection.emergingConcerns.map((concern, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900">{concern.concern}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          concern.severity === 'critical' ? 'bg-red-100 text-red-800' :
                          concern.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                          concern.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {concern.severity}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        Growth rate: +{concern.growthRate.toFixed(1)}%
                      </p>
                      <div className="mb-2">
                        <p className="text-sm font-medium text-gray-700">Recommended Actions:</p>
                        <ul className="text-sm text-gray-600 list-disc list-inside">
                          {concern.recommendedActions.map((action, i) => (
                            <li key={i}>{action}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Improving Areas */}
          {trendDetection.improvingAreas.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">📈 Improving Areas</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {trendDetection.improvingAreas.map((area, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900">{area.area}</h4>
                        <span className="text-green-600 font-medium">
                          +{area.improvementRate.toFixed(1)}%
                        </span>
                      </div>
                      <div className="mb-2">
                        <p className="text-sm font-medium text-gray-700">Positive Signals:</p>
                        <ul className="text-sm text-gray-600 list-disc list-inside">
                          {area.positiveSignals.map((signal, i) => (
                            <li key={i}>{signal}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'analytics' && sentimentAnalysis && (
        <div className="space-y-6">
          {/* Sentiment Overview */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Sentiment Analysis</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl mb-2">😊</div>
                  <p className="text-2xl font-bold text-green-600">
                    {sentimentAnalysis.overall.positive.toFixed(1)}%
                  </p>
                  <p className="text-sm text-gray-600">Positive</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl mb-2">😐</div>
                  <p className="text-2xl font-bold text-yellow-600">
                    {sentimentAnalysis.overall.neutral.toFixed(1)}%
                  </p>
                  <p className="text-sm text-gray-600">Neutral</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl mb-2">😟</div>
                  <p className="text-2xl font-bold text-red-600">
                    {sentimentAnalysis.overall.negative.toFixed(1)}%
                  </p>
                  <p className="text-sm text-gray-600">Negative</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sentiment by Category */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Sentiment by Category</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {Object.entries(sentimentAnalysis.byCategory).map(([category, sentiment]) => (
                  <div key={category} className="flex items-center justify-between p-3 border border-gray-200 rounded">
                    <span className="font-medium text-gray-900 capitalize">
                      {category.replace('_', ' ')}
                    </span>
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-600">
                        {sentiment.totalMentions} mentions
                      </span>
                      <span className={`font-medium ${getSentimentColor(sentiment.overallScore)}`}>
                        {sentiment.overallScore > 0 ? '+' : ''}{(sentiment.overallScore * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CompetitiveIntelligenceDashboard;