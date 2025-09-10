'use client';

import React, { useState, useEffect } from 'react';
import { CloserOfTheMonth } from '@/lib/peer-content/types';
import { peerContentService } from '@/lib/peer-content/service';

interface CloserSpotlightProps {
  month?: string;
  year?: number;
  showArchive?: boolean;
}

export function CloserSpotlight({ 
  month = new Date().toLocaleString('default', { month: 'long' }),
  year = new Date().getFullYear(),
  showArchive = false 
}: CloserSpotlightProps) {
  const [spotlight, setSpotlight] = useState<CloserOfTheMonth | null>(null);
  const [allSpotlights, setAllSpotlights] = useState<CloserOfTheMonth[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFullStory, setShowFullStory] = useState(false);

  useEffect(() => {
    loadSpotlight();
    if (showArchive) {
      loadAllSpotlights();
    }
  }, [month, year, showArchive]);

  const loadSpotlight = async () => {
    setLoading(true);
    try {
      const result = await peerContentService.getCloserSpotlight(month, year);
      setSpotlight(result);
    } catch (error) {
      console.error('Failed to load spotlight:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAllSpotlights = async () => {
    try {
      const results = await peerContentService.getAllCloserSpotlights();
      setAllSpotlights(results);
    } catch (error) {
      console.error('Failed to load all spotlights:', error);
    }
  };

  const formatMetric = (value: number, type: 'percentage' | 'currency' | 'number') => {
    switch (type) {
      case 'percentage':
        return `${Math.round(value)}%`;
      case 'currency':
        return `$${value.toLocaleString()}`;
      case 'number':
        return value.toLocaleString();
      default:
        return value.toString();
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg shadow-lg p-6 text-white">
        <div className="animate-pulse">
          <div className="h-8 bg-white bg-opacity-20 rounded w-1/2 mb-4"></div>
          <div className="h-4 bg-white bg-opacity-20 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-white bg-opacity-20 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!spotlight) {
    return (
      <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg shadow-lg p-6 text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">🏆 Closer of the Month</h2>
          <p className="text-purple-100">
            No spotlight available for {month} {year}
          </p>
          <p className="text-sm text-purple-200 mt-2">
            Check back soon or browse previous months!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main Spotlight */}
      <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <span className="text-4xl">🏆</span>
              <div>
                <h2 className="text-2xl font-bold">Closer of the Month</h2>
                <p className="text-purple-100">{month} {year}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{spotlight.aeName}</div>
              <div className="text-purple-200">Top Performer</div>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold">
                {formatMetric(spotlight.keyMetrics.quotaAttainment, 'percentage')}
              </div>
              <div className="text-sm text-purple-200">Quota Attainment</div>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold">
                {formatMetric(spotlight.keyMetrics.dealsClosed, 'number')}
              </div>
              <div className="text-sm text-purple-200">Deals Closed</div>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold">
                {formatMetric(spotlight.keyMetrics.avgDealSize, 'currency')}
              </div>
              <div className="text-sm text-purple-200">Avg Deal Size</div>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold">
                {formatMetric(spotlight.keyMetrics.winRate, 'percentage')}
              </div>
              <div className="text-sm text-purple-200">Win Rate</div>
            </div>
          </div>

          {/* Achievements */}
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">🎯 Key Achievements</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {spotlight.achievements.map((achievement, index) => (
                <div key={index} className="flex items-center space-x-2 text-purple-100">
                  <span>✨</span>
                  <span>{achievement}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Story Section */}
        <div className="bg-white p-6">
          <div className="mb-4">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">📖 Their Story</h3>
            <p className="text-gray-700 leading-relaxed">
              {showFullStory ? spotlight.spotlight.story : `${spotlight.spotlight.story.substring(0, 200)}...`}
            </p>
            {spotlight.spotlight.story.length > 200 && (
              <button
                onClick={() => setShowFullStory(!showFullStory)}
                className="text-blue-600 hover:text-blue-800 text-sm mt-2"
              >
                {showFullStory ? 'Show Less' : 'Read More'}
              </button>
            )}
          </div>

          {/* Methods */}
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">🛠️ Their Methods</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {spotlight.spotlight.methods.map((method, index) => (
                <div key={index} className="flex items-start space-x-2 text-gray-700">
                  <span className="text-green-600 mt-1">▶</span>
                  <span>{method}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Advice */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">💡 Their Advice</h3>
            <blockquote className="border-l-4 border-blue-500 pl-4 italic text-gray-700">
              "{spotlight.spotlight.advice}"
            </blockquote>
          </div>

          {/* Jonny's Commentary */}
          <div className="bg-gradient-to-r from-orange-50 to-red-50 border-l-4 border-orange-400 p-4 rounded-r-lg">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">JS</span>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-orange-900 mb-2">
                  🎯 Jonny's Take
                </h4>
                <p className="text-orange-800 leading-relaxed italic">
                  {spotlight.spotlight.jonnyCommentary}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Featured Content */}
        {spotlight.featuredContent.length > 0 && (
          <div className="bg-gray-50 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              📚 Featured Content from {spotlight.aeName}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {spotlight.featuredContent.map((content) => (
                <div key={content.id} className="bg-white rounded-lg p-4 shadow-sm border">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-lg">
                      {content.type === 'battle_story' ? '⚔️' : 
                       content.type === 'tactical_tip' ? '💡' : 
                       content.type === 'objection_handling' ? '🛡️' : '📝'}
                    </span>
                    <h4 className="font-medium text-gray-900 text-sm">{content.title}</h4>
                  </div>
                  <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                    {content.content}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Impact: {content.impactScore}</span>
                    <span>{content.usageStats.appliedCount} applied</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Archive */}
      {showArchive && allSpotlights.length > 1 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">🏆 Previous Winners</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allSpotlights.filter(s => s.id !== spotlight.id).map((pastSpotlight) => (
              <div key={pastSpotlight.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{pastSpotlight.aeName}</h4>
                  <span className="text-sm text-gray-500">
                    {pastSpotlight.month} {pastSpotlight.year}
                  </span>
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  {formatMetric(pastSpotlight.keyMetrics.quotaAttainment, 'percentage')} quota • 
                  {formatMetric(pastSpotlight.keyMetrics.dealsClosed, 'number')} deals
                </div>
                <div className="text-xs text-gray-500">
                  {pastSpotlight.achievements.slice(0, 2).join(', ')}
                  {pastSpotlight.achievements.length > 2 && '...'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}