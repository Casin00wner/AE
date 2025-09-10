'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AdminDashboard } from '@/components/analytics/AdminDashboard';
import { ROICorrelation } from '@/components/analytics/ROICorrelation';
import { analyticsService } from '@/lib/analytics/service';
import { abTestingFramework } from '@/lib/analytics/ab-testing';
import { UsageTracker } from '@/lib/analytics/tracking';

export default function AnalyticsDemoPage() {
  const [demoData, setDemoData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const generateDemoData = async () => {
    setLoading(true);
    try {
      // Generate sample interactions
      const users = ['alice', 'bob', 'charlie', 'diana', 'eve'];
      const personalities = ['standard', 'jonny_sales'] as const;
      const interactionTypes = [
        'search', 'question', 'glossary_lookup', 'competitive_intel', 
        'chop_it_up', 'document_access'
      ] as const;

      // Generate 50 sample interactions
      for (let i = 0; i < 50; i++) {
        const userId = users[Math.floor(Math.random() * users.length)];
        const personality = personalities[Math.floor(Math.random() * personalities.length)];
        const interactionType = interactionTypes[Math.floor(Math.random() * interactionTypes.length)];
        
        await analyticsService.trackInteraction({
          userId,
          sessionId: `demo-session-${i}`,
          interactionType,
          personality,
          content: `Demo ${interactionType} content ${i}`,
          response: `Demo response for ${interactionType} ${i}`,
          duration: Math.floor(Math.random() * 5000) + 500,
          satisfaction: Math.floor(Math.random() * 5) + 1,
          context: interactionType === 'competitive_intel' ? { competitorId: 'zapier' } : undefined
        });
      }

      // Create demo A/B test
      const testId = await abTestingFramework.createPersonalityEffectivenessTest();
      await abTestingFramework.startTest(testId);

      // Assign users to test variants
      for (const userId of users) {
        await abTestingFramework.assignUserToVariant(userId, testId);
      }

      const dashboardData = await analyticsService.getDashboardMetrics();
      setDemoData(dashboardData);
    } catch (error) {
      console.error('Failed to generate demo data:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearDemoData = () => {
    setDemoData(null);
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Analytics & Measurement System Demo</h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Comprehensive analytics system for tracking agent interactions, measuring ROI correlation 
          with sales performance, and running A/B tests for personality effectiveness.
        </p>
      </div>

      {/* Demo Controls */}
      <Card className="p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold mb-2">Demo Controls</h2>
            <p className="text-gray-600">
              Generate sample data to explore the analytics dashboard and ROI correlation features.
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={generateDemoData} 
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? 'Generating...' : 'Generate Demo Data'}
            </Button>
            <Button 
              onClick={clearDemoData} 
              variant="outline"
              disabled={!demoData}
            >
              Clear Data
            </Button>
          </div>
        </div>
      </Card>

      {/* Features Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <FeatureCard
          title="Usage Tracking"
          description="Track all agent interactions with detailed metadata"
          features={[
            'Real-time interaction logging',
            'Session and user tracking',
            'Personality usage analytics',
            'Content performance metrics'
          ]}
        />
        <FeatureCard
          title="ROI Measurement"
          description="Correlate agent usage with sales performance"
          features={[
            'Sales performance correlation',
            'Knowledge growth tracking',
            'Confidence score analysis',
            'Individual AE insights'
          ]}
        />
        <FeatureCard
          title="A/B Testing"
          description="Test personality effectiveness and features"
          features={[
            'Personality comparison tests',
            'Statistical significance',
            'Response style optimization',
            'Feature effectiveness'
          ]}
        />
        <FeatureCard
          title="Admin Dashboard"
          description="Comprehensive system monitoring and analytics"
          features={[
            'Real-time system health',
            'Privacy mode controls',
            'Content management',
            'Performance monitoring'
          ]}
        />
      </div>

      {/* Demo Content */}
      {demoData ? (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Analytics Overview</TabsTrigger>
            <TabsTrigger value="roi">ROI Analysis</TabsTrigger>
            <TabsTrigger value="dashboard">Admin Dashboard</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-4">System Overview</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">
                    {demoData.overview.totalInteractions}
                  </div>
                  <div className="text-sm text-gray-600">Total Interactions</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">
                    {demoData.overview.uniqueUsers}
                  </div>
                  <div className="text-sm text-gray-600">Active Users</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">
                    {Math.round(demoData.overview.averageSessionDuration / 1000)}s
                  </div>
                  <div className="text-sm text-gray-600">Avg Session Duration</div>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="p-6">
                <h4 className="text-lg font-semibold mb-3">Personality Usage</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span>Standard Agent</span>
                    <Badge variant="secondary">
                      {demoData.overview.personalityUsage.standard} interactions
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Jonny Sales</span>
                    <Badge variant="default">
                      {demoData.overview.personalityUsage.jonny_sales} interactions
                    </Badge>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h4 className="text-lg font-semibold mb-3">Top Interaction Types</h4>
                <div className="space-y-2">
                  {demoData.overview.topInteractionTypes.slice(0, 4).map((type: any) => (
                    <div key={type.type} className="flex justify-between items-center">
                      <span className="capitalize">{type.type.replace('_', ' ')}</span>
                      <Badge variant="outline">
                        {type.count} ({type.percentage.toFixed(1)}%)
                      </Badge>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="roi">
            <ROICorrelation privacyMode={false} />
          </TabsContent>

          <TabsContent value="dashboard">
            <AdminDashboard />
          </TabsContent>
        </Tabs>
      ) : (
        <Card className="p-12 text-center">
          <div className="text-gray-600 mb-4">
            Generate demo data to explore the analytics system features
          </div>
          <Button 
            onClick={generateDemoData} 
            disabled={loading}
            size="lg"
            className="bg-blue-600 hover:bg-blue-700"
          >
            {loading ? 'Generating Demo Data...' : 'Get Started'}
          </Button>
        </Card>
      )}

      {/* Privacy Notice */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <Badge variant="secondary">Privacy</Badge>
          <div className="text-sm text-blue-700">
            <div className="font-medium mb-1">Privacy-First Analytics</div>
            <div>
              The system supports privacy mode where individual AE data is anonymized and only 
              aggregate metrics are shown. This ensures a safe learning environment while still 
              providing valuable insights for organizational improvement.
            </div>
          </div>
        </div>
      </Card>

      {/* Technical Implementation */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4">Technical Implementation</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-2">Core Components</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• AnalyticsService - Core tracking and metrics</li>
              <li>• ABTestingFramework - A/B test management</li>
              <li>• UsageTracker - Interaction tracking utilities</li>
              <li>• AdminDashboard - Management interface</li>
              <li>• ROICorrelation - Performance analysis</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">Key Features</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Real-time usage tracking</li>
              <li>• Statistical A/B testing</li>
              <li>• Privacy mode controls</li>
              <li>• ROI correlation analysis</li>
              <li>• System health monitoring</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}

function FeatureCard({ 
  title, 
  description, 
  features 
}: { 
  title: string; 
  description: string; 
  features: string[] 
}) {
  return (
    <Card className="p-4">
      <h3 className="font-semibold mb-2">{title}</h3>
      <p className="text-sm text-gray-600 mb-3">{description}</p>
      <ul className="text-xs text-gray-500 space-y-1">
        {features.map((feature, index) => (
          <li key={index}>• {feature}</li>
        ))}
      </ul>
    </Card>
  );
}