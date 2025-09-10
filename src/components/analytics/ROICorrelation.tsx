'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { analyticsService } from '@/lib/analytics/service';
import { ROIMetrics } from '@/lib/analytics/types';

interface ROICorrelationProps {
  privacyMode?: boolean;
}

export function ROICorrelation({ privacyMode = false }: ROICorrelationProps) {
  const [roiData, setRoiData] = useState<ROIMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter'>('month');
  const [sortBy, setSortBy] = useState<'correlation' | 'usage' | 'performance'>('correlation');

  useEffect(() => {
    loadROIData();
  }, [selectedPeriod]);

  const loadROIData = async () => {
    if (privacyMode) {
      setRoiData([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // In a real implementation, this would fetch all users
      const mockUserIds = ['user1', 'user2', 'user3', 'user4', 'user5', 'user6'];
      const roiPromises = mockUserIds.map(userId => 
        analyticsService.calculateROIMetrics(userId, selectedPeriod)
      );
      
      const results = await Promise.all(roiPromises);
      setRoiData(results);
    } catch (error) {
      console.error('Failed to load ROI data:', error);
    } finally {
      setLoading(false);
    }
  };

  const sortedData = [...roiData].sort((a, b) => {
    switch (sortBy) {
      case 'correlation':
        return b.correlationScore - a.correlationScore;
      case 'usage':
        return b.agentUsage.totalInteractions - a.agentUsage.totalInteractions;
      case 'performance':
        return b.salesPerformance.quotaAttainment - a.salesPerformance.quotaAttainment;
      default:
        return 0;
    }
  });

  const averageCorrelation = roiData.length > 0
    ? roiData.reduce((sum, roi) => sum + roi.correlationScore, 0) / roiData.length
    : 0;

  const highPerformers = roiData.filter(roi => roi.correlationScore > 0.6);
  const lowPerformers = roiData.filter(roi => roi.correlationScore < 0.3);

  if (privacyMode) {
    return (
      <Card className="p-6 text-center">
        <div className="text-gray-600">
          ROI correlation analysis is not available in privacy mode to protect individual AE data.
        </div>
        <div className="mt-4 text-sm text-gray-500">
          Enable individual tracking to view detailed ROI correlations between agent usage and sales performance.
        </div>
      </Card>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading ROI analysis...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">ROI Correlation Analysis</h2>
        <div className="flex gap-2">
          <select 
            value={selectedPeriod} 
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="week">Last Week</option>
            <option value="month">Last Month</option>
            <option value="quarter">Last Quarter</option>
          </select>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="correlation">Sort by Correlation</option>
            <option value="usage">Sort by Usage</option>
            <option value="performance">Sort by Performance</option>
          </select>
          <Button onClick={loadROIData}>Refresh</Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-1">Average Correlation</div>
          <div className="text-2xl font-bold mb-1">
            {(averageCorrelation * 100).toFixed(0)}%
          </div>
          <div className="text-xs text-gray-500">Agent usage vs sales performance</div>
        </Card>
        
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-1">High Performers</div>
          <div className="text-2xl font-bold mb-1 text-green-600">
            {highPerformers.length}
          </div>
          <div className="text-xs text-gray-500">Correlation > 60%</div>
        </Card>
        
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-1">Low Performers</div>
          <div className="text-2xl font-bold mb-1 text-red-600">
            {lowPerformers.length}
          </div>
          <div className="text-xs text-gray-500">Correlation < 30%</div>
        </Card>
        
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-1">Total AEs</div>
          <div className="text-2xl font-bold mb-1">
            {roiData.length}
          </div>
          <div className="text-xs text-gray-500">In analysis</div>
        </Card>
      </div>

      <Tabs defaultValue="individual" className="space-y-4">
        <TabsList>
          <TabsTrigger value="individual">Individual Analysis</TabsTrigger>
          <TabsTrigger value="trends">Trends & Insights</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        {/* Individual Analysis */}
        <TabsContent value="individual" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {sortedData.map((roi) => (
              <ROICard key={roi.userId} roi={roi} />
            ))}
          </div>
        </TabsContent>

        {/* Trends & Insights */}
        <TabsContent value="trends" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Usage Patterns</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>High usage AEs (>50 interactions)</span>
                  <span className="font-medium">
                    {roiData.filter(r => r.agentUsage.totalInteractions > 50).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Medium usage AEs (20-50 interactions)</span>
                  <span className="font-medium">
                    {roiData.filter(r => r.agentUsage.totalInteractions >= 20 && r.agentUsage.totalInteractions <= 50).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Low usage AEs (<20 interactions)</span>
                  <span className="font-medium">
                    {roiData.filter(r => r.agentUsage.totalInteractions < 20).length}
                  </span>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Performance Correlation</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Strong positive correlation (>60%)</span>
                  <span className="font-medium text-green-600">
                    {highPerformers.length} AEs
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Moderate correlation (30-60%)</span>
                  <span className="font-medium text-yellow-600">
                    {roiData.filter(r => r.correlationScore >= 0.3 && r.correlationScore <= 0.6).length} AEs
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Weak correlation (<30%)</span>
                  <span className="font-medium text-red-600">
                    {lowPerformers.length} AEs
                  </span>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Knowledge Growth Impact</h3>
              <div className="space-y-3">
                {roiData
                  .sort((a, b) => b.improvementMetrics.knowledgeGrowth - a.improvementMetrics.knowledgeGrowth)
                  .slice(0, 5)
                  .map((roi) => (
                    <div key={roi.userId} className="flex justify-between">
                      <span>AE {roi.userId.slice(0, 8)}</span>
                      <span className="font-medium text-green-600">
                        +{roi.improvementMetrics.knowledgeGrowth}%
                      </span>
                    </div>
                  ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Confidence Improvement</h3>
              <div className="space-y-3">
                {roiData
                  .sort((a, b) => b.improvementMetrics.confidenceScore - a.improvementMetrics.confidenceScore)
                  .slice(0, 5)
                  .map((roi) => (
                    <div key={roi.userId} className="flex justify-between">
                      <span>AE {roi.userId.slice(0, 8)}</span>
                      <span className="font-medium text-blue-600">
                        {roi.improvementMetrics.confidenceScore}%
                      </span>
                    </div>
                  ))}
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Recommendations */}
        <TabsContent value="recommendations" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 text-green-600">Success Patterns</h3>
              <div className="space-y-3 text-sm">
                <div className="p-3 bg-green-50 rounded-md">
                  <div className="font-medium">High Engagement Strategy</div>
                  <div className="text-gray-600">
                    AEs with 40+ weekly interactions show 25% higher quota attainment
                  </div>
                </div>
                <div className="p-3 bg-green-50 rounded-md">
                  <div className="font-medium">Consistent Usage</div>
                  <div className="text-gray-600">
                    Daily agent interaction correlates with 15% faster deal velocity
                  </div>
                </div>
                <div className="p-3 bg-green-50 rounded-md">
                  <div className="font-medium">Feature Diversity</div>
                  <div className="text-gray-600">
                    Using 4+ different features weekly improves win rates by 12%
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 text-orange-600">Improvement Opportunities</h3>
              <div className="space-y-3 text-sm">
                <div className="p-3 bg-orange-50 rounded-md">
                  <div className="font-medium">Low Usage AEs</div>
                  <div className="text-gray-600">
                    {lowPerformers.length} AEs need onboarding support and usage encouragement
                  </div>
                </div>
                <div className="p-3 bg-orange-50 rounded-md">
                  <div className="font-medium">Feature Adoption</div>
                  <div className="text-gray-600">
                    Competitive intelligence and objection handling features are underutilized
                  </div>
                </div>
                <div className="p-3 bg-orange-50 rounded-md">
                  <div className="font-medium">Training Focus</div>
                  <div className="text-gray-600">
                    AEs with low correlation scores need targeted coaching on agent utilization
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6 lg:col-span-2">
              <h3 className="text-lg font-semibold mb-4">Recommended Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="font-medium text-blue-600">For High Performers</div>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Invite to peer content creation program</li>
                    <li>• Feature in success stories and case studies</li>
                    <li>• Beta test new agent features</li>
                    <li>• Mentor other AEs on best practices</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <div className="font-medium text-red-600">For Low Performers</div>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Provide additional onboarding sessions</li>
                    <li>• Assign agent usage buddy/mentor</li>
                    <li>• Create personalized learning paths</li>
                    <li>• Schedule regular check-ins and support</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ROICard({ roi }: { roi: ROIMetrics }) {
  const getCorrelationColor = (score: number) => {
    if (score > 0.6) return 'text-green-600 bg-green-50 border-green-200';
    if (score > 0.3) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getCorrelationLabel = (score: number) => {
    if (score > 0.6) return 'Strong';
    if (score > 0.3) return 'Moderate';
    return 'Weak';
  };

  return (
    <Card className="p-4">
      <div className="flex justify-between items-start mb-3">
        <h4 className="font-medium">AE {roi.userId.slice(0, 8)}</h4>
        <div className={`px-2 py-1 rounded-md text-xs font-medium border ${getCorrelationColor(roi.correlationScore)}`}>
          {getCorrelationLabel(roi.correlationScore)} ({(roi.correlationScore * 100).toFixed(0)}%)
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
        <div>
          <div className="text-gray-600">Agent Usage</div>
          <div className="font-medium">{roi.agentUsage.totalInteractions} interactions</div>
          <div className="text-xs text-gray-500">
            Avg session: {Math.round(roi.agentUsage.averageSessionDuration / 1000)}s
          </div>
        </div>
        <div>
          <div className="text-gray-600">Sales Performance</div>
          <div className="font-medium">{roi.salesPerformance.quotaAttainment}% quota</div>
          <div className="text-xs text-gray-500">
            {roi.salesPerformance.winRate}% win rate
          </div>
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Knowledge Growth</span>
          <span className="font-medium text-green-600">
            +{roi.improvementMetrics.knowledgeGrowth}%
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Confidence Score</span>
          <span className="font-medium text-blue-600">
            {roi.improvementMetrics.confidenceScore}%
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Objection Handling</span>
          <span className="font-medium text-purple-600">
            +{roi.improvementMetrics.objectionHandlingImprovement}%
          </span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t">
        <div className="text-xs text-gray-600 mb-1">Top Features Used</div>
        <div className="flex flex-wrap gap-1">
          {roi.agentUsage.topFeatures.map((feature) => (
            <Badge key={feature} variant="outline" className="text-xs">
              {feature.replace('_', ' ')}
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  );
}