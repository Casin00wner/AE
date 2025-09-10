'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { analyticsService } from '@/lib/analytics/service';
import { DashboardMetrics, AnalyticsFilter, ABTestConfig } from '@/lib/analytics/types';

export function AdminDashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<AnalyticsFilter>({});
  const [privacyMode, setPrivacyMode] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, [filter, privacyMode]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const data = privacyMode 
        ? await analyticsService.getAnonymizedMetrics(filter)
        : await analyticsService.getDashboardMetrics(filter);
      
      if (privacyMode) {
        // Convert anonymized metrics to dashboard format
        setMetrics({
          overview: data as any,
          roi: [],
          content: [],
          health: await analyticsService.getSystemHealth(),
          activeTests: [],
          recentInteractions: []
        });
      } else {
        setMetrics(data as DashboardMetrics);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const togglePrivacyMode = async () => {
    setPrivacyMode(!privacyMode);
    if (!privacyMode) {
      await analyticsService.enablePrivacyMode('default-org');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-red-600">Failed to load dashboard data</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">AE Productivity Agent Analytics</h1>
        <div className="flex gap-2">
          <Button
            variant={privacyMode ? "default" : "outline"}
            onClick={togglePrivacyMode}
          >
            {privacyMode ? "Privacy Mode ON" : "Privacy Mode OFF"}
          </Button>
          <Button onClick={loadDashboardData}>Refresh</Button>
        </div>
      </div>

      {/* Privacy Notice */}
      {privacyMode && (
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Privacy Mode</Badge>
            <span className="text-sm text-blue-700">
              Individual AE data is anonymized. Only aggregate metrics are shown.
            </span>
          </div>
        </Card>
      )}

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="roi">ROI Analysis</TabsTrigger>
          <TabsTrigger value="content">Content Performance</TabsTrigger>
          <TabsTrigger value="abtests">A/B Tests</TabsTrigger>
          <TabsTrigger value="system">System Health</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Total Interactions"
              value={metrics.overview.totalInteractions.toLocaleString()}
              subtitle="All time"
            />
            <MetricCard
              title="Active Users"
              value={metrics.overview.dailyActiveUsers.toString()}
              subtitle="Last 24 hours"
            />
            <MetricCard
              title="Avg Session Duration"
              value={`${Math.round(metrics.overview.averageSessionDuration / 1000)}s`}
              subtitle="Per session"
            />
            <MetricCard
              title="Monthly Active Users"
              value={metrics.overview.monthlyActiveUsers.toString()}
              subtitle="Last 30 days"
            />
          </div>

          {/* Personality Usage */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Agent Personality Usage</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {metrics.overview.personalityUsage.standard}
                </div>
                <div className="text-sm text-gray-600">Standard Agent</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {metrics.overview.personalityUsage.jonny_sales}
                </div>
                <div className="text-sm text-gray-600">Jonny Sales</div>
              </div>
            </div>
          </Card>

          {/* Top Interaction Types */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Top Interaction Types</h3>
            <div className="space-y-2">
              {metrics.overview.topInteractionTypes.slice(0, 5).map((type, index) => (
                <div key={type.type} className="flex justify-between items-center">
                  <span className="capitalize">{type.type.replace('_', ' ')}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">{type.count}</span>
                    <Badge variant="outline">{type.percentage.toFixed(1)}%</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Interactions */}
          {!privacyMode && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Interactions</h3>
              <div className="space-y-2">
                {metrics.recentInteractions.slice(0, 10).map((interaction) => (
                  <div key={interaction.id} className="flex justify-between items-center py-2 border-b">
                    <div>
                      <span className="font-medium capitalize">
                        {interaction.interactionType.replace('_', ' ')}
                      </span>
                      <span className="text-sm text-gray-600 ml-2">
                        by {interaction.userId}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={interaction.personality === 'jonny_sales' ? 'default' : 'secondary'}>
                        {interaction.personality === 'jonny_sales' ? 'Jonny' : 'Standard'}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {interaction.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </TabsContent>

        {/* ROI Analysis Tab */}
        <TabsContent value="roi" className="space-y-4">
          {privacyMode ? (
            <Card className="p-6 text-center">
              <div className="text-gray-600">
                ROI analysis is not available in privacy mode to protect individual AE data.
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">ROI Correlation Analysis</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {metrics.roi.slice(0, 6).map((roi) => (
                  <Card key={roi.userId} className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-medium">AE {roi.userId.slice(0, 8)}</h4>
                      <Badge 
                        variant={roi.correlationScore > 0.5 ? "default" : "secondary"}
                      >
                        Correlation: {(roi.correlationScore * 100).toFixed(0)}%
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-600">Agent Usage</div>
                        <div>{roi.agentUsage.totalInteractions} interactions</div>
                      </div>
                      <div>
                        <div className="text-gray-600">Quota Attainment</div>
                        <div>{roi.salesPerformance.quotaAttainment}%</div>
                      </div>
                      <div>
                        <div className="text-gray-600">Win Rate</div>
                        <div>{roi.salesPerformance.winRate}%</div>
                      </div>
                      <div>
                        <div className="text-gray-600">Knowledge Growth</div>
                        <div>+{roi.improvementMetrics.knowledgeGrowth}%</div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        {/* Content Performance Tab */}
        <TabsContent value="content" className="space-y-4">
          <h3 className="text-lg font-semibold">Content Performance</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {metrics.content.map((content) => (
              <Card key={content.contentId} className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium">{content.contentId}</h4>
                  <Badge variant="outline">
                    {content.contentType.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-gray-600">Total Views</div>
                    <div>{content.views}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Unique Views</div>
                    <div>{content.uniqueViews}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Avg Time Spent</div>
                    <div>{Math.round(content.averageTimeSpent)}s</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Rating</div>
                    <div>{content.helpfulnessRating.toFixed(1)}/5</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* A/B Tests Tab */}
        <TabsContent value="abtests" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">A/B Tests</h3>
            <Button onClick={() => createNewABTest()}>Create New Test</Button>
          </div>
          
          {metrics.activeTests.length === 0 ? (
            <Card className="p-6 text-center">
              <div className="text-gray-600">No active A/B tests</div>
            </Card>
          ) : (
            <div className="space-y-4">
              {metrics.activeTests.map((test) => (
                <ABTestCard key={test.id} test={test} />
              ))}
            </div>
          )}
        </TabsContent>

        {/* System Health Tab */}
        <TabsContent value="system" className="space-y-4">
          <h3 className="text-lg font-semibold">System Health</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Response Time"
              value={`${metrics.health.responseTime.average}ms`}
              subtitle={`P95: ${metrics.health.responseTime.p95}ms`}
            />
            <MetricCard
              title="Error Rate"
              value={`${(metrics.health.errorRate * 100).toFixed(2)}%`}
              subtitle="Last 24 hours"
            />
            <MetricCard
              title="Uptime"
              value={`${metrics.health.uptime}%`}
              subtitle="Last 30 days"
            />
            <MetricCard
              title="Active Users"
              value={metrics.health.activeUsers.toString()}
              subtitle="Current"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MetricCard
              title="Memory Usage"
              value={`${metrics.health.memoryUsage}%`}
              subtitle="Current"
            />
            <MetricCard
              title="CPU Usage"
              value={`${metrics.health.cpuUsage}%`}
              subtitle="Current"
            />
            <MetricCard
              title="DB Connections"
              value={metrics.health.databaseConnections.toString()}
              subtitle="Active"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );

  function createNewABTest() {
    // Implementation for creating new A/B test
    console.log('Creating new A/B test...');
  }
}

function MetricCard({ title, value, subtitle }: { title: string; value: string; subtitle: string }) {
  return (
    <Card className="p-4">
      <div className="text-sm text-gray-600 mb-1">{title}</div>
      <div className="text-2xl font-bold mb-1">{value}</div>
      <div className="text-xs text-gray-500">{subtitle}</div>
    </Card>
  );
}

function ABTestCard({ test }: { test: ABTestConfig }) {
  return (
    <Card className="p-4">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-medium">{test.name}</h4>
          <p className="text-sm text-gray-600">{test.description}</p>
        </div>
        <Badge variant={test.status === 'active' ? 'default' : 'secondary'}>
          {test.status}
        </Badge>
      </div>
      
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <div className="text-gray-600">Start Date</div>
          <div>{test.startDate.toLocaleDateString()}</div>
        </div>
        <div>
          <div className="text-gray-600">Variants</div>
          <div>{test.variants.length}</div>
        </div>
      </div>
      
      <div className="mt-3">
        <div className="text-sm text-gray-600 mb-2">Hypothesis</div>
        <div className="text-sm">{test.hypothesis}</div>
      </div>
    </Card>
  );
}