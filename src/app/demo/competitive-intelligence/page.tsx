/**
 * Demo page for Competitive Intelligence System
 * Shows the Haterade delivery and dashboard in action
 */

'use client';

import React, { useState } from 'react';
import { CompetitiveIntelligenceDashboard } from '@/components/competitive-intelligence';
import { SalesContext } from '@/lib/competitive-intelligence/types';

export default function CompetitiveIntelligenceDemoPage() {
  const [selectedContext, setSelectedContext] = useState<SalesContext>({
    dealId: 'demo-deal-001',
    competitors: ['zapier', 'mulesoft'],
    industry: 'technology',
    dealStage: 'evaluation',
    currentChallenge: 'workday integration',
    accountId: 'demo-account-001',
    customerSegment: 'enterprise'
  });

  const [personalityType, setPersonalityType] = useState<'standard' | 'jonny_sales'>('standard');

  const contextOptions = [
    {
      name: 'Enterprise Workday Deal',
      context: {
        dealId: 'deal-workday-001',
        competitors: ['mulesoft', 'direct integrations'],
        industry: 'financial services',
        dealStage: 'technical evaluation',
        currentChallenge: 'workday authentication complexity',
        customerSegment: 'enterprise'
      }
    },
    {
      name: 'Mid-Market AI Agent Project',
      context: {
        dealId: 'deal-ai-002',
        competitors: ['zapier', 'build in-house'],
        industry: 'technology',
        dealStage: 'proof of concept',
        currentChallenge: 'ai agent context',
        customerSegment: 'mid-market'
      }
    },
    {
      name: 'SMB Integration Challenge',
      context: {
        dealId: 'deal-smb-003',
        competitors: ['zapier'],
        industry: 'retail',
        dealStage: 'pricing discussion',
        currentChallenge: 'cost justification',
        customerSegment: 'smb'
      }
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🍼 Competitive Intelligence Demo
          </h1>
          <p className="text-lg text-gray-600">
            Experience the "Haterade" system in action with different sales contexts and agent personalities
          </p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Demo Controls</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Context Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sales Context
              </label>
              <select
                value={contextOptions.findIndex(opt => 
                  JSON.stringify(opt.context) === JSON.stringify(selectedContext)
                )}
                onChange={(e) => {
                  const index = parseInt(e.target.value);
                  if (index >= 0 && index < contextOptions.length) {
                    setSelectedContext(contextOptions[index].context);
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {contextOptions.map((option, index) => (
                  <option key={index} value={index}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Personality Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Agent Personality
              </label>
              <select
                value={personalityType}
                onChange={(e) => setPersonalityType(e.target.value as 'standard' | 'jonny_sales')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="standard">📊 Standard Agent (Professional)</option>
                <option value="jonny_sales">🎯 Jonny Sales (Street Smart)</option>
              </select>
            </div>
          </div>

          {/* Context Details */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Current Context:</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Industry:</span>
                <br />
                <span className="text-gray-600">{selectedContext.industry}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Stage:</span>
                <br />
                <span className="text-gray-600">{selectedContext.dealStage}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Competitors:</span>
                <br />
                <span className="text-gray-600">{selectedContext.competitors?.join(', ')}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Challenge:</span>
                <br />
                <span className="text-gray-600">{selectedContext.currentChallenge}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard */}
        <CompetitiveIntelligenceDashboard
          userId="demo-user"
          context={selectedContext}
          personalityType={personalityType}
        />

        {/* Demo Information */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            🧪 Demo Information
          </h3>
          <div className="text-sm text-blue-800 space-y-2">
            <p>
              <strong>What you're seeing:</strong> This demo uses sample competitive intelligence data 
              to show how the "Haterade" system works in different sales contexts.
            </p>
            <p>
              <strong>Key Features:</strong>
            </p>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li>Context-aware competitive intelligence delivery</li>
              <li>Personality-specific messaging (Standard vs Jonny Sales)</li>
              <li>Visual "Haterade" branding and motivational messaging</li>
              <li>Sentiment analysis and trend detection</li>
              <li>Consumption tracking and effectiveness metrics</li>
              <li>Actionable insights and mitigation strategies</li>
            </ul>
            <p>
              <strong>Try different contexts:</strong> Switch between the different sales scenarios 
              and agent personalities to see how the intelligence and messaging adapts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}