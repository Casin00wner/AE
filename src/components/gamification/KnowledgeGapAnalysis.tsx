'use client';

import React, { useState, useEffect } from 'react';
import { KnowledgeGap, LearningRecommendation, GapSeverity, RecommendationPriority, SkillArea } from '@/lib/gamification/types';
import { gamificationService } from '@/lib/gamification/service';

interface KnowledgeGapAnalysisProps {
  userId: string;
  onRecommendationClick?: (recommendation: LearningRecommendation) => void;
}

export function KnowledgeGapAnalysis({ userId, onRecommendationClick }: KnowledgeGapAnalysisProps) {
  const [gaps, setGaps] = useState<KnowledgeGap[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadKnowledgeGaps();
  }, [userId]);

  const loadKnowledgeGaps = async () => {
    setLoading(true);
    try {
      const knowledgeGaps = await gamificationService.analyzeKnowledgeGaps(userId);
      setGaps(knowledgeGaps);
    } catch (error) {
      console.error('Failed to load knowledge gaps:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSkillAreaLabel = (area: SkillArea) => {
    switch (area) {
      case SkillArea.PRODUCT_KNOWLEDGE: return 'Product Knowledge';
      case SkillArea.COMPETITIVE_INTELLIGENCE: return 'Competitive Intelligence';
      case SkillArea.OBJECTION_HANDLING: return 'Objection Handling';
      case SkillArea.TECHNICAL_CONCEPTS: return 'Technical Concepts';
      case SkillArea.INDUSTRY_KNOWLEDGE: return 'Industry Knowledge';
      case SkillArea.SALES_METHODOLOGY: return 'Sales Methodology';
      case SkillArea.CUSTOMER_RESEARCH: return 'Customer Research';
      case SkillArea.DEMO_SKILLS: return 'Demo Skills';
      default: return area;
    }
  };

  const getSeverityColor = (severity: GapSeverity) => {
    switch (severity) {
      case GapSeverity.CRITICAL: return 'bg-red-100 border-red-300 text-red-800';
      case GapSeverity.HIGH: return 'bg-orange-100 border-orange-300 text-orange-800';
      case GapSeverity.MEDIUM: return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case GapSeverity.LOW: return 'bg-green-100 border-green-300 text-green-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getSeverityIcon = (severity: GapSeverity) => {
    switch (severity) {
      case GapSeverity.CRITICAL: return '🚨';
      case GapSeverity.HIGH: return '⚠️';
      case GapSeverity.MEDIUM: return '⚡';
      case GapSeverity.LOW: return '💡';
      default: return '📊';
    }
  };

  const getPriorityColor = (priority: RecommendationPriority) => {
    switch (priority) {
      case RecommendationPriority.URGENT: return 'bg-red-500';
      case RecommendationPriority.HIGH: return 'bg-orange-500';
      case RecommendationPriority.MEDIUM: return 'bg-yellow-500';
      case RecommendationPriority.LOW: return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="border rounded-lg p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded mb-2"></div>
                <div className="h-2 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (gaps.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Knowledge Gap Analysis</h3>
        <div className="text-center py-8">
          <div className="text-4xl mb-4">🎉</div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">Great job!</h4>
          <p className="text-gray-600">No significant knowledge gaps detected. Keep up the excellent work!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Knowledge Gap Analysis</h3>
        <button
          onClick={loadKnowledgeGaps}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          Refresh Analysis
        </button>
      </div>

      <div className="space-y-6">
        {gaps.map((gap, index) => (
          <div key={index} className={`border rounded-lg p-4 ${getSeverityColor(gap.severity)}`}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-2">
                <span className="text-xl">{getSeverityIcon(gap.severity)}</span>
                <div>
                  <h4 className="font-medium text-gray-900">
                    {getSkillAreaLabel(gap.skillArea)}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {gap.severity.charAt(0).toUpperCase() + gap.severity.slice(1)} priority gap
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  {Math.round(gap.progress)}% Complete
                </div>
                <div className="w-20 bg-white bg-opacity-50 rounded-full h-2 mt-1">
                  <div 
                    className="bg-current h-2 rounded-full transition-all duration-300"
                    style={{ width: `${gap.progress}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-700 mb-2">
                Identified on {new Date(gap.identifiedAt).toLocaleDateString()}
              </p>
            </div>

            {gap.recommendedActions.length > 0 && (
              <div>
                <h5 className="font-medium text-gray-900 mb-3">Recommended Actions:</h5>
                <div className="space-y-2">
                  {gap.recommendedActions.map((recommendation) => (
                    <div 
                      key={recommendation.id}
                      className="bg-white bg-opacity-70 rounded-lg p-3 cursor-pointer hover:bg-opacity-90 transition-colors"
                      onClick={() => onRecommendationClick?.(recommendation)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h6 className="font-medium text-gray-900">{recommendation.title}</h6>
                            <span className={`inline-block w-2 h-2 rounded-full ${getPriorityColor(recommendation.priority)}`}></span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{recommendation.description}</p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span>⏱️ {recommendation.estimatedTime} min</span>
                            <span className="capitalize">{recommendation.priority} priority</span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                            Start →
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start space-x-3">
          <div className="text-blue-600 text-xl">💡</div>
          <div>
            <h4 className="font-medium text-blue-900 mb-1">Pro Tip</h4>
            <p className="text-sm text-blue-800">
              Focus on addressing critical and high-priority gaps first. Consistent daily learning 
              of just 15-20 minutes can significantly improve your knowledge scores over time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}