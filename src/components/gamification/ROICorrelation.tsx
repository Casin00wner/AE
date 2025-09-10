'use client';

import React, { useState, useEffect } from 'react';
import { ROICorrelation, TimeFrame, ROIInsight } from '@/lib/gamification/types';
import { gamificationService } from '@/lib/gamification/service';

interface ROICorrelationProps {
  userId: string;
}

export function ROICorrelationComponent({ userId }: ROICorrelationProps) {
  const [correlation, setCorrelation] = useState<ROICorrelation | null>(null);
  const [timeframe, setTimeframe] = useState<TimeFrame>(TimeFrame.MONTHLY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadROICorrelation();
  }, [userId, timeframe]);

  const loadROICorrelation = async () => {
    setLoading(true);
    try {
      const roiData = await gamificationService.calculateROICorrelation(userId, timeframe);
      setCorrelation(roiData);
    } catch (error) {
      console.error('Failed to load ROI correlation:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeframeLabel = (tf: TimeFrame) => {
    switch (tf) {
      case TimeFrame.WEEKLY: return 'This Week';
      case TimeFrame.MONTHLY: return 'This Month';
      case TimeFrame.QUARTERLY: return 'This Quarter';
      case TimeFrame.YEARLY: return 'This Year';
      default: return 'All Time';
    }
  };

  const getCorrelationColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getCorrelationLabel = (score: number) => {
    if (score >= 80) return 'Strong Positive';
    if (score >= 60) return 'Moderate Positive';
    if (score >= 40) return 'Weak Positive';
    return 'Needs Improvement';
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-green-700 bg-green-100';
      case 'medium': return 'text-yellow-700 bg-yellow-100';
      case 'low': return 'text-gray-700 bg-gray-100';
      default: return 'text-gray-700 bg-gray-100';
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'correlation': return '📈';
      case 'improvement': return '⬆️';
      case 'recommendation': return '💡';
      default: return '📊';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="h-20 bg-gray-200 rounded"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
            </div>
            <div className="space-y-4">
              <div className="h-20 bg-gray-200 rounded"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!correlation) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">ROI Analysis</h3>
        <p className="text-gray-500">Unable to load ROI correlation data</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Learning ROI Analysis</h3>
        <select
          value={timeframe}
          onChange={(e) => setTimeframe(e.target.value as TimeFrame)}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value={TimeFrame.WEEKLY}>Weekly</option>
          <option value={TimeFrame.MONTHLY}>Monthly</option>
          <option value={TimeFrame.QUARTERLY}>Quarterly</option>
          <option value={TimeFrame.YEARLY}>Yearly</option>
        </select>
      </div>

      {/* Correlation Score */}
      <div className="mb-6">
        <div className="text-center p-6 bg-gray-50 rounded-lg">
          <div className={`inline-flex items-center px-4 py-2 rounded-full text-2xl font-bold ${getCorrelationColor(correlation.correlationScore)}`}>
            {Math.round(correlation.correlationScore)}%
          </div>
          <h4 className="text-lg font-medium text-gray-900 mt-2">
            {getCorrelationLabel(correlation.correlationScore)} Correlation
          </h4>
          <p className="text-sm text-gray-600 mt-1">
            Between learning activities and sales performance for {getTimeframeLabel(timeframe).toLowerCase()}
          </p>
        </div>
      </div>

      {/* Metrics Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Learning Metrics */}
        <div className="border rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            📚 Learning Metrics
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total XP Earned</span>
              <span className="font-medium">{correlation.learningMetrics.totalXP.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Active Learning Days</span>
              <span className="font-medium">{correlation.learningMetrics.activeDays}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Avg Session Time</span>
              <span className="font-medium">{correlation.learningMetrics.averageSessionTime} min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Skill Improvements</span>
              <span className="font-medium">{correlation.learningMetrics.skillImprovements}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Quizzes Completed</span>
              <span className="font-medium">{correlation.learningMetrics.quizzesCompleted}</span>
            </div>
          </div>
        </div>

        {/* Sales Metrics */}
        <div className="border rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            💼 Sales Performance
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Deals Won</span>
              <span className="font-medium">{correlation.salesMetrics.dealsWon}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Deal Velocity</span>
              <span className="font-medium">{correlation.salesMetrics.dealVelocity} days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Quota Attainment</span>
              <span className="font-medium">{correlation.salesMetrics.quotaAttainment}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Calls Completed</span>
              <span className="font-medium">{correlation.salesMetrics.callsCompleted}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Objection Success Rate</span>
              <span className="font-medium">{correlation.salesMetrics.objectionHandlingSuccess}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Insights */}
      {correlation.insights.length > 0 && (
        <div>
          <h4 className="font-medium text-gray-900 mb-4">Key Insights</h4>
          <div className="space-y-3">
            {correlation.insights.map((insight, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <span className="text-xl">{getInsightIcon(insight.type)}</span>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h5 className="font-medium text-gray-900">{insight.title}</h5>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getImpactColor(insight.impact)}`}>
                        {insight.impact} impact
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{insight.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>Confidence: {insight.confidence}%</span>
                      <span className="capitalize">{insight.type}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Items */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start space-x-3">
          <div className="text-blue-600 text-xl">🎯</div>
          <div>
            <h4 className="font-medium text-blue-900 mb-2">Recommendations</h4>
            {correlation.correlationScore >= 70 ? (
              <p className="text-sm text-blue-800">
                Excellent correlation! Your learning activities are strongly linked to sales performance. 
                Keep up the consistent learning to maintain this positive trend.
              </p>
            ) : correlation.correlationScore >= 50 ? (
              <p className="text-sm text-blue-800">
                Good progress! Consider focusing more on skill areas that directly impact your current deals 
                and objection handling to strengthen the learning-performance connection.
              </p>
            ) : (
              <p className="text-sm text-blue-800">
                There's room for improvement in connecting learning to performance. Try focusing on 
                practical application of learned concepts in real sales situations and track specific 
                skill improvements.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}