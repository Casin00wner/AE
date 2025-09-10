'use client';

import React, { useState, useEffect } from 'react';
import { ContentRecommendation, ContentCategory } from '@/lib/peer-content/types';
import { peerContentService } from '@/lib/peer-content/service';

interface ContentRecommendationsProps {
  salesSituation: string;
  category?: ContentCategory;
  onContentSelect?: (recommendation: ContentRecommendation) => void;
}

export function ContentRecommendations({ 
  salesSituation, 
  category, 
  onContentSelect 
}: ContentRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<ContentRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRecommendation, setSelectedRecommendation] = useState<ContentRecommendation | null>(null);

  useEffect(() => {
    if (salesSituation.trim()) {
      loadRecommendations();
    }
  }, [salesSituation, category]);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      // In a real app, this would get the current user ID
      const mockUserId = 'user1';
      const results = await peerContentService.getRecommendations(mockUserId, salesSituation, category);
      setRecommendations(results);
    } catch (error) {
      console.error('Failed to load recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRelevanceColor = (score: number) => {
    if (score >= 0.8) return 'bg-green-100 text-green-800';
    if (score >= 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  const getTypeIcon = (type: string) => {
    const icons = {
      battle_story: '⚔️',
      tactical_tip: '💡',
      industry_insight: '🎯',
      objection_handling: '🛡️',
      competitive_intel: '🔍',
      process_hack: '⚡'
    };
    return icons[type as keyof typeof icons] || '📝';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Content Recommendations</h3>
        <p className="text-gray-600">
          No relevant content found for your situation. Try adjusting your description or 
          <button className="text-blue-600 hover:text-blue-800 ml-1">
            browse all content
          </button>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Recommended Content ({recommendations.length})
        </h3>
        <button
          onClick={loadRecommendations}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          🔄 Refresh
        </button>
      </div>

      <div className="space-y-4">
        {recommendations.map((recommendation) => (
          <div
            key={recommendation.content.id}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => {
              setSelectedRecommendation(recommendation);
              onContentSelect?.(recommendation);
            }}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-lg">{getTypeIcon(recommendation.content.type)}</span>
                <h4 className="font-medium text-gray-900">{recommendation.content.title}</h4>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRelevanceColor(recommendation.relevanceScore)}`}>
                {Math.round(recommendation.relevanceScore * 100)}% match
              </span>
            </div>

            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
              {recommendation.content.content}
            </p>

            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center space-x-3">
                <span>by {recommendation.content.authorName}</span>
                <span>•</span>
                <span>Impact: {recommendation.content.impactScore}</span>
                <span>•</span>
                <span>{recommendation.content.usageStats.appliedCount} applied</span>
              </div>
              <div className="flex items-center space-x-2">
                {recommendation.authorExpertise.slice(0, 2).map(expertise => (
                  <span
                    key={expertise}
                    className="px-1 py-0.5 bg-blue-100 text-blue-700 rounded text-xs"
                  >
                    {expertise.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-2 text-xs text-blue-600">
              💡 {recommendation.reason}
            </div>
          </div>
        ))}
      </div>

      {/* Detailed View Modal */}
      {selectedRecommendation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{getTypeIcon(selectedRecommendation.content.type)}</span>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {selectedRecommendation.content.title}
                  </h3>
                  <p className="text-sm text-gray-600">
                    by {selectedRecommendation.content.authorName} • 
                    {selectedRecommendation.content.authorPerformanceLevel.replace('_', ' ')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRecommendation(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="mb-4">
              <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRelevanceColor(selectedRecommendation.relevanceScore)}`}>
                  {Math.round(selectedRecommendation.relevanceScore * 100)}% match
                </span>
                <span>Impact Score: {selectedRecommendation.content.impactScore}</span>
                <span>{selectedRecommendation.content.usageStats.appliedCount} AEs applied this</span>
                <span>{Math.round(selectedRecommendation.content.usageStats.successRate * 100)}% success rate</span>
              </div>
              
              <div className="bg-blue-50 border-l-4 border-blue-400 p-3 mb-4">
                <p className="text-sm text-blue-800">
                  <strong>Why this matches:</strong> {selectedRecommendation.reason}
                </p>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="font-medium text-gray-900 mb-2">Content</h4>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {selectedRecommendation.content.content}
              </p>
            </div>

            {selectedRecommendation.authorExpertise.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-2">Author Expertise</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedRecommendation.authorExpertise.map(expertise => (
                    <span
                      key={expertise}
                      className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                    >
                      {expertise.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedRecommendation.similarSituations.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-2">Similar Situations</h4>
                <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                  {selectedRecommendation.similarSituations.map((situation, index) => (
                    <li key={index}>{situation}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end space-x-2 pt-4 border-t">
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
                🔖 Bookmark
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                ✅ Mark as Applied
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}