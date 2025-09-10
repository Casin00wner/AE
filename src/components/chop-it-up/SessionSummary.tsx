'use client';

import React from 'react';
import { SessionSummary, PersonalityType } from '@/lib/chop-it-up/types';
import { getPersonalityCoach } from '@/lib/chop-it-up/personalities';

interface SessionSummaryProps {
  summary: SessionSummary;
  onStartNewSession: () => void;
  onViewHistory?: () => void;
}

export function SessionSummaryComponent({ 
  summary, 
  onStartNewSession, 
  onViewHistory 
}: SessionSummaryProps) {
  const coach = getPersonalityCoach(summary.personality);
  
  const getPersonalityColor = (personality: PersonalityType) => {
    switch (personality) {
      case 'aunt_martha':
        return 'bg-pink-500';
      case 'hockey_coach':
        return 'bg-red-500';
      case 'tennjed':
        return 'bg-green-500';
      default:
        return 'bg-blue-500';
    }
  };

  const getPersonalityIcon = (personality: PersonalityType) => {
    switch (personality) {
      case 'aunt_martha':
        return '🤗';
      case 'hockey_coach':
        return '🏒';
      case 'tennjed':
        return '☮️';
      default:
        return '🎯';
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const getPerformanceLevel = (score: number, questionsAnswered: number) => {
    const avgScore = questionsAnswered > 0 ? score / questionsAnswered : 0;
    if (avgScore >= 25) return { level: 'Excellent', color: 'text-green-600', icon: '🌟' };
    if (avgScore >= 20) return { level: 'Great', color: 'text-blue-600', icon: '⭐' };
    if (avgScore >= 15) return { level: 'Good', color: 'text-yellow-600', icon: '👍' };
    return { level: 'Keep Practicing', color: 'text-gray-600', icon: '💪' };
  };

  const performance = getPerformanceLevel(summary.score, summary.questionsAnswered);
  const accuracy = summary.questionsAnswered > 0 
    ? Math.round((summary.correctAnswers / summary.questionsAnswered) * 100) 
    : 0;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="text-4xl mb-2">{getPersonalityIcon(summary.personality)}</div>
        <h1 className="text-2xl font-bold text-gray-900">Session Complete!</h1>
        <p className="text-gray-600">Great work with {coach.name}</p>
      </div>

      {/* Performance Overview */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="text-center mb-6">
          <div className={`text-3xl font-bold ${performance.color} mb-2`}>
            {performance.icon} {performance.level}
          </div>
          <p className="text-gray-600">
            {summary.correctAnswers} out of {summary.questionsAnswered} correct ({accuracy}% accuracy)
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">{summary.score}</div>
            <div className="text-sm text-gray-500">Total Points</div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">{summary.questionsAnswered}</div>
            <div className="text-sm text-gray-500">Questions</div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">{formatDuration(summary.duration)}</div>
            <div className="text-sm text-gray-500">Duration</div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">{accuracy}%</div>
            <div className="text-sm text-gray-500">Accuracy</div>
          </div>
        </div>
      </div>

      {/* Coach's Closing Message */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-start space-x-3">
          <div className="text-2xl">{getPersonalityIcon(summary.personality)}</div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">{coach.name} says:</h3>
            <p className="text-lg text-gray-800 italic leading-relaxed">
              "{summary.personalityClosingMessage}"
            </p>
          </div>
        </div>
      </div>

      {/* Topics Covered */}
      {summary.topicsCovered.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="font-semibold text-gray-900 mb-3">Topics Covered</h3>
          <div className="flex flex-wrap gap-2">
            {summary.topicsCovered.map((topic, index) => (
              <span 
                key={index}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Strengths and Improvements */}
      <div className="grid md:grid-cols-2 gap-6">
        {summary.strengthsIdentified.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
              <span className="text-green-500 mr-2">💪</span>
              Strengths Identified
            </h3>
            <ul className="space-y-2">
              {summary.strengthsIdentified.map((strength, index) => (
                <li key={index} className="text-gray-700 flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  {strength}
                </li>
              ))}
            </ul>
          </div>
        )}

        {summary.areasForImprovement.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
              <span className="text-blue-500 mr-2">🎯</span>
              Areas to Focus On
            </h3>
            <ul className="space-y-2">
              {summary.areasForImprovement.map((area, index) => (
                <li key={index} className="text-gray-700 flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  {area}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Recommendations */}
      {summary.recommendedFollowUp.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <span className="text-purple-500 mr-2">📚</span>
            Recommended Follow-Up
          </h3>
          <ul className="space-y-2">
            {summary.recommendedFollowUp.map((recommendation, index) => (
              <li key={index} className="text-gray-700 flex items-start">
                <span className="text-purple-500 mr-2">•</span>
                {recommendation}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Next Session Suggestion */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border p-6">
        <h3 className="font-semibold text-gray-900 mb-3">Suggested Next Session</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-800">
              <strong>{getPersonalityCoach(summary.nextSessionSuggestion.personality).name}</strong> - {summary.nextSessionSuggestion.topic.replace('_', ' ')}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              {summary.nextSessionSuggestion.reasoning}
            </p>
          </div>
          <div className="text-2xl">
            {getPersonalityIcon(summary.nextSessionSuggestion.personality)}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={onStartNewSession}
          className={`px-8 py-3 rounded-lg font-medium text-white transition-all ${getPersonalityColor(summary.personality)} hover:opacity-90`}
        >
          Start New Session
        </button>
        {onViewHistory && (
          <button
            onClick={onViewHistory}
            className="px-8 py-3 rounded-lg font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all"
          >
            View History
          </button>
        )}
      </div>
    </div>
  );
}