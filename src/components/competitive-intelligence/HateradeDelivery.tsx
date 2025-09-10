/**
 * Haterade Delivery Component
 * Visual delivery of competitive intelligence with "Haterade" branding
 */

'use client';

import React, { useState, useEffect } from 'react';
import { 
  HateradeDelivery, 
  CompetitiveIntelligence, 
  SalesContext,
  ConsumptionMetrics 
} from '@/lib/competitive-intelligence/types';
import { competitiveIntelligenceService } from '@/lib/competitive-intelligence/service';

interface HateradeDeliveryProps {
  userId: string;
  context: SalesContext;
  personalityType: 'standard' | 'jonny_sales';
  onConsumptionTracked?: (metrics: ConsumptionMetrics) => void;
}

export function HateradeDeliveryComponent({ 
  userId, 
  context, 
  personalityType,
  onConsumptionTracked 
}: HateradeDeliveryProps) {
  const [delivery, setDelivery] = useState<HateradeDelivery | null>(null);
  const [intelligence, setIntelligence] = useState<CompetitiveIntelligence[]>([]);
  const [loading, setLoading] = useState(true);
  const [startTime] = useState(Date.now());
  const [actionsTaken, setActionsTaken] = useState<string[]>([]);
  const [effectivenessRating, setEffectivenessRating] = useState<number | null>(null);

  useEffect(() => {
    loadHateradeDelivery();
  }, [userId, context, personalityType]);

  useEffect(() => {
    // Track time spent when component unmounts
    return () => {
      if (delivery) {
        const timeSpent = Math.floor((Date.now() - startTime) / 1000);
        trackConsumption('time_spent', timeSpent);
      }
    };
  }, [delivery]);

  const loadHateradeDelivery = async () => {
    try {
      setLoading(true);
      const newDelivery = await competitiveIntelligenceService.createHateradeDelivery(
        userId,
        context,
        personalityType
      );
      
      const contextualIntelligence = await competitiveIntelligenceService.getContextualIntelligence(
        context,
        personalityType
      );

      setDelivery(newDelivery);
      setIntelligence(contextualIntelligence);
      trackConsumption('viewed');
    } catch (error) {
      console.error('Failed to load Haterade delivery:', error);
    } finally {
      setLoading(false);
    }
  };

  const trackConsumption = async (action: string, timeSpent?: number) => {
    if (!delivery) return;

    try {
      await competitiveIntelligenceService.trackConsumption(
        delivery.id,
        action,
        timeSpent,
        effectivenessRating || undefined
      );

      if (!actionsTaken.includes(action)) {
        setActionsTaken(prev => [...prev, action]);
      }

      // Update metrics for parent component
      if (onConsumptionTracked) {
        const updatedMetrics: ConsumptionMetrics = {
          viewCount: delivery.consumptionMetrics.viewCount + 1,
          timeSpent: (delivery.consumptionMetrics.timeSpent || 0) + (timeSpent || 0),
          actionsTaken: [...new Set([...delivery.consumptionMetrics.actionsTaken, action])],
          effectivenessRating: effectivenessRating || delivery.consumptionMetrics.effectivenessRating,
        };
        onConsumptionTracked(updatedMetrics);
      }
    } catch (error) {
      console.error('Failed to track consumption:', error);
    }
  };

  const handleIntelligenceClick = (intel: CompetitiveIntelligence) => {
    trackConsumption(`clicked_${intel.category}`);
  };

  const handleActionClick = (action: string) => {
    trackConsumption(action);
  };

  const handleEffectivenessRating = (rating: number) => {
    setEffectivenessRating(rating);
    trackConsumption('rated_effectiveness', undefined);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Brewing your Haterade...</span>
      </div>
    );
  }

  if (!delivery) {
    return (
      <div className="text-center p-8 text-gray-500">
        No competitive intelligence available for this context.
      </div>
    );
  }

  const getColorScheme = () => {
    switch (delivery.visualElements.colorScheme) {
      case 'critical':
        return 'border-red-500 bg-red-50';
      case 'warning':
        return 'border-yellow-500 bg-yellow-50';
      default:
        return 'border-blue-500 bg-blue-50';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return '🚨';
      case 'high':
        return '⚠️';
      case 'medium':
        return '⚡';
      default:
        return 'ℹ️';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return '👍';
      case 'negative':
        return '👎';
      default:
        return '🤷';
    }
  };

  return (
    <div className={`max-w-4xl mx-auto p-6 border-2 rounded-lg ${getColorScheme()}`}>
      {/* Haterade Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="text-4xl">{delivery.visualElements.bottleIcon}</div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {delivery.visualElements.brandingElements[0]}
            </h1>
            <p className="text-sm text-gray-600 italic">
              {delivery.visualElements.brandingElements[1]}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold text-gray-700">
            {delivery.visualElements.motivationalMessage}
          </p>
          <p className="text-xs text-gray-500">
            {new Date(delivery.dateDelivered).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Personality-Specific Message */}
      <div className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
        <div className="flex items-start space-x-3">
          <div className="text-2xl">
            {personalityType === 'jonny_sales' ? '🎯' : '📊'}
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">
              {personalityType === 'jonny_sales' ? "Jonny's Take:" : "Intelligence Brief:"}
            </h3>
            <div className="prose prose-sm text-gray-700 whitespace-pre-line">
              {delivery.deliveryMessage}
            </div>
          </div>
        </div>
      </div>

      {/* Intelligence Cards */}
      <div className="space-y-4 mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Competitive Intelligence ({intelligence.length} items)
        </h3>
        
        {intelligence.map((intel) => (
          <div
            key={intel.id}
            className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => handleIntelligenceClick(intel)}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-lg">{getSeverityIcon(intel.severity)}</span>
                <span className="text-lg">{getSentimentIcon(intel.sentiment)}</span>
                <h4 className="font-semibold text-gray-900">{intel.title}</h4>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  intel.severity === 'critical' ? 'bg-red-100 text-red-800' :
                  intel.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                  intel.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {intel.severity}
                </span>
                <span className="text-xs text-gray-500">
                  {intel.source.name}
                </span>
              </div>
            </div>
            
            <p className="text-gray-700 text-sm mb-3 line-clamp-3">
              {intel.content}
            </p>
            
            {intel.mitigationStrategy && (
              <div className="bg-green-50 border border-green-200 rounded p-3 mb-3">
                <p className="text-sm text-green-800">
                  <strong>💡 Counter-strategy:</strong> {intel.mitigationStrategy}
                </p>
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-1">
                {intel.competitors.map((competitor) => (
                  <span
                    key={competitor}
                    className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full"
                  >
                    vs {competitor}
                  </span>
                ))}
                {intel.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <span className="text-xs text-gray-500">
                {new Date(intel.dateCollected).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={() => handleActionClick('create_battle_card')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          📋 Create Battle Card
        </button>
        <button
          onClick={() => handleActionClick('share_with_team')}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          👥 Share with Team
        </button>
        <button
          onClick={() => handleActionClick('schedule_follow_up')}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          📅 Schedule Follow-up
        </button>
        <button
          onClick={() => handleActionClick('request_more_intel')}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          🔍 Request More Intel
        </button>
      </div>

      {/* Effectiveness Rating */}
      <div className="border-t border-gray-200 pt-4">
        <h4 className="text-sm font-semibold text-gray-900 mb-2">
          How helpful was this Haterade delivery?
        </h4>
        <div className="flex items-center space-x-2">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button
              key={rating}
              onClick={() => handleEffectivenessRating(rating)}
              className={`text-2xl hover:scale-110 transition-transform ${
                effectivenessRating && rating <= effectivenessRating
                  ? 'text-yellow-500'
                  : 'text-gray-300 hover:text-yellow-400'
              }`}
            >
              ⭐
            </button>
          ))}
          {effectivenessRating && (
            <span className="text-sm text-gray-600 ml-2">
              Thanks for the feedback!
            </span>
          )}
        </div>
      </div>

      {/* Consumption Stats (for debugging/admin) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-4 p-3 bg-gray-100 rounded text-xs text-gray-600">
          <strong>Debug - Consumption Metrics:</strong>
          <br />
          Actions: {actionsTaken.join(', ') || 'None'}
          <br />
          Time: {Math.floor((Date.now() - startTime) / 1000)}s
          <br />
          Rating: {effectivenessRating || 'Not rated'}
        </div>
      )}
    </div>
  );
}

export default HateradeDeliveryComponent;