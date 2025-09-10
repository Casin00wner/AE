'use client';

import React, { useState } from 'react';
import { ProgressDashboard } from './ProgressDashboard';
import { Leaderboard } from './Leaderboard';
import { KnowledgeGapAnalysis } from './KnowledgeGapAnalysis';
import { ROICorrelationComponent } from './ROICorrelation';
import { LearningRecommendation } from '@/lib/gamification/types';

interface GamificationDashboardProps {
  userId: string;
  userName?: string;
}

type TabType = 'progress' | 'leaderboard' | 'gaps' | 'roi';

export function GamificationDashboard({ userId, userName }: GamificationDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('progress');

  const handleRecommendationClick = (recommendation: LearningRecommendation) => {
    // In a real implementation, this would navigate to the appropriate learning activity
    console.log('Starting recommendation:', recommendation);
    
    // For now, just show an alert
    alert(`Starting: ${recommendation.title}\nEstimated time: ${recommendation.estimatedTime} minutes`);
  };

  const tabs = [
    { id: 'progress' as TabType, label: 'Progress', icon: '📊' },
    { id: 'leaderboard' as TabType, label: 'Leaderboard', icon: '🏆' },
    { id: 'gaps' as TabType, label: 'Knowledge Gaps', icon: '🎯' },
    { id: 'roi' as TabType, label: 'ROI Analysis', icon: '📈' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Learning Dashboard</h1>
        {userName && (
          <p className="text-gray-600 mt-2">Welcome back, {userName}! Track your progress and level up your sales skills.</p>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center space-x-2 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-[600px]">
        {activeTab === 'progress' && (
          <ProgressDashboard userId={userId} />
        )}
        
        {activeTab === 'leaderboard' && (
          <Leaderboard userId={userId} showUserRank={true} />
        )}
        
        {activeTab === 'gaps' && (
          <KnowledgeGapAnalysis 
            userId={userId} 
            onRecommendationClick={handleRecommendationClick}
          />
        )}
        
        {activeTab === 'roi' && (
          <ROICorrelationComponent userId={userId} />
        )}
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div className="text-2xl">🧠</div>
            <div className="text-left">
              <h4 className="font-medium text-gray-900">Take a Quiz</h4>
              <p className="text-sm text-gray-600">Test your knowledge and earn XP</p>
            </div>
          </button>
          
          <button className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div className="text-2xl">💬</div>
            <div className="text-left">
              <h4 className="font-medium text-gray-900">Chop It Up Session</h4>
              <p className="text-sm text-gray-600">10-minute interactive learning</p>
            </div>
          </button>
          
          <button className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div className="text-2xl">🔍</div>
            <div className="text-left">
              <h4 className="font-medium text-gray-900">Explore Glossary</h4>
              <p className="text-sm text-gray-600">Look up terms and concepts</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}