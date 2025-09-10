'use client';

import React, { useState, useEffect } from 'react';
import { ContentSubmissionForm } from './ContentSubmissionForm';
import { ContentReviewCard } from './ContentReviewCard';
import { ContentRecommendations } from './ContentRecommendations';
import { CloserSpotlight } from './CloserSpotlight';
import { 
  PeerContent, 
  ContentCreator, 
  ContentAnalytics,
  ContentSearchFilters,
  ContentCategory,
  ContentType 
} from '@/lib/peer-content/types';
import { peerContentService } from '@/lib/peer-content/service';

type TabType = 'discover' | 'contribute' | 'review' | 'spotlight' | 'analytics';

export function PeerContentDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('discover');
  const [content, setContent] = useState<PeerContent[]>([]);
  const [topCreators, setTopCreators] = useState<ContentCreator[]>([]);
  const [analytics, setAnalytics] = useState<ContentAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchSituation, setSearchSituation] = useState('');
  const [filters, setFilters] = useState<ContentSearchFilters>({});

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [contentResults, creatorsResults, analyticsResults] = await Promise.all([
        peerContentService.searchContent({}),
        peerContentService.getTopCreators(10),
        peerContentService.getContentAnalytics()
      ]);
      
      setContent(contentResults);
      setTopCreators(creatorsResults);
      setAnalytics(analyticsResults);
    } catch (error) {
      console.error('Failed to load initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchSituation.trim()) return;
    
    try {
      const results = await peerContentService.searchContent(filters);
      setContent(results);
    } catch (error) {
      console.error('Failed to search content:', error);
    }
  };

  const tabs = [
    { id: 'discover', label: 'Discover', icon: '🔍' },
    { id: 'contribute', label: 'Contribute', icon: '✍️' },
    { id: 'review', label: 'Review', icon: '📝' },
    { id: 'spotlight', label: 'Spotlight', icon: '🏆' },
    { id: 'analytics', label: 'Analytics', icon: '📊' }
  ];

  const contentTypes: { value: ContentType; label: string }[] = [
    { value: 'battle_story', label: 'Battle Stories' },
    { value: 'tactical_tip', label: 'Tactical Tips' },
    { value: 'industry_insight', label: 'Industry Insights' },
    { value: 'objection_handling', label: 'Objection Handling' },
    { value: 'competitive_intel', label: 'Competitive Intel' },
    { value: 'process_hack', label: 'Process Hacks' }
  ];

  const categories: { value: ContentCategory; label: string }[] = [
    { value: 'prospecting', label: 'Prospecting' },
    { value: 'discovery', label: 'Discovery' },
    { value: 'demo', label: 'Demo' },
    { value: 'objection_handling', label: 'Objection Handling' },
    { value: 'closing', label: 'Closing' },
    { value: 'competitive', label: 'Competitive' },
    { value: 'technical', label: 'Technical' },
    { value: 'industry_specific', label: 'Industry Specific' }
  ];

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Peer Content Community
        </h1>
        <p className="text-gray-600">
          Learn from top performers, share your wins, and build the collective wisdom of our sales team.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'discover' && (
        <div className="space-y-6">
          {/* Search and Filters */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Find Relevant Content</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Describe your sales situation
                </label>
                <textarea
                  value={searchSituation}
                  onChange={(e) => setSearchSituation(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Prospect is concerned about integration complexity with Workday..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Content Type
                  </label>
                  <select
                    value={filters.type || ''}
                    onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value as ContentType || undefined }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Types</option>
                    {contentTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sales Stage
                  </label>
                  <select
                    value={filters.category || ''}
                    onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value as ContentCategory || undefined }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Stages</option>
                    {categories.map(category => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min Impact Score
                  </label>
                  <input
                    type="number"
                    value={filters.minImpactScore || ''}
                    onChange={(e) => setFilters(prev => ({ ...prev, minImpactScore: e.target.value ? parseInt(e.target.value) : undefined }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                  />
                </div>
              </div>

              <button
                onClick={handleSearch}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                🔍 Search Content
              </button>
            </div>
          </div>

          {/* Recommendations */}
          {searchSituation.trim() && (
            <ContentRecommendations
              salesSituation={searchSituation}
              category={filters.category}
            />
          )}

          {/* Content List */}
          <div className="space-y-4">
            {content.map((item) => (
              <ContentReviewCard
                key={item.id}
                content={item}
                showReviewForm={false}
              />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'contribute' && (
        <ContentSubmissionForm
          onSubmit={(newContent) => {
            setContent(prev => [newContent, ...prev]);
            setActiveTab('discover');
          }}
        />
      )}

      {activeTab === 'review' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              Content Awaiting Review
            </h2>
            <p className="text-gray-600 mb-4">
              Help maintain quality by reviewing content from your peers. Your feedback helps 
              ensure only the best techniques make it to the community.
            </p>
          </div>

          <div className="space-y-4">
            {content
              .filter(item => item.status === 'submitted' || item.status === 'under_review')
              .map((item) => (
                <ContentReviewCard
                  key={item.id}
                  content={item}
                  showReviewForm={true}
                  onVote={() => loadInitialData()}
                  onReview={() => loadInitialData()}
                />
              ))}
          </div>
        </div>
      )}

      {activeTab === 'spotlight' && (
        <div className="space-y-6">
          <CloserSpotlight showArchive={true} />
        </div>
      )}

      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6">
          {/* Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-3xl font-bold text-blue-600">{analytics.totalContent}</div>
              <div className="text-sm text-gray-600">Total Content Pieces</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-3xl font-bold text-green-600">{analytics.topContributors.length}</div>
              <div className="text-sm text-gray-600">Active Contributors</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-3xl font-bold text-purple-600">
                {analytics.usageTrends[0]?.views || 0}
              </div>
              <div className="text-sm text-gray-600">Views (Last 30 Days)</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-3xl font-bold text-orange-600">
                {Math.round((analytics.usageTrends[0]?.successRate || 0) * 100)}%
              </div>
              <div className="text-sm text-gray-600">Success Rate</div>
            </div>
          </div>

          {/* Top Contributors */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">🏆 Top Contributors</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {analytics.topContributors.slice(0, 6).map((creator, index) => (
                <div key={creator.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{creator.name}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      creator.creatorTier === 'platinum' ? 'bg-purple-100 text-purple-800' :
                      creator.creatorTier === 'gold' ? 'bg-yellow-100 text-yellow-800' :
                      creator.creatorTier === 'silver' ? 'bg-gray-100 text-gray-800' :
                      'bg-orange-100 text-orange-800'
                    }`}>
                      {creator.creatorTier}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    {creator.totalContributions} contributions • Impact: {creator.impactScore}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {creator.specialties.slice(0, 2).map(specialty => (
                      <span
                        key={specialty}
                        className="px-1 py-0.5 bg-blue-100 text-blue-700 rounded text-xs"
                      >
                        {specialty.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Most Impactful Content */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">⭐ Most Impactful Content</h3>
            <div className="space-y-3">
              {analytics.mostImpactfulContent.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">{item.title}</h4>
                    <p className="text-sm text-gray-600">by {item.authorName}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold text-blue-600">{item.impactScore}</div>
                    <div className="text-xs text-gray-500">impact score</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}