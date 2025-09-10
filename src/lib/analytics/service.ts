import { 
  AgentInteraction, 
  UsageMetrics, 
  ROIMetrics, 
  ABTestConfig, 
  ABTestResult, 
  ContentMetrics, 
  SystemHealth, 
  AnalyticsFilter,
  DashboardMetrics 
} from './types';

export class AnalyticsService {
  private interactions: AgentInteraction[] = [];
  private abTests: Map<string, ABTestConfig> = new Map();
  private contentMetrics: Map<string, ContentMetrics> = new Map();

  // Usage Tracking
  async trackInteraction(interaction: Omit<AgentInteraction, 'id' | 'timestamp'>): Promise<void> {
    const fullInteraction: AgentInteraction = {
      ...interaction,
      id: this.generateId(),
      timestamp: new Date()
    };

    this.interactions.push(fullInteraction);
    
    // Update content metrics if applicable
    if (interaction.context?.category) {
      await this.updateContentMetrics(interaction.context.category, interaction.userId);
    }

    // Track A/B test participation
    await this.trackABTestParticipation(interaction.userId, interaction.personality);
  }

  async getUsageMetrics(filter?: AnalyticsFilter): Promise<UsageMetrics> {
    const filteredInteractions = this.filterInteractions(filter);
    
    const totalInteractions = filteredInteractions.length;
    const uniqueUsers = new Set(filteredInteractions.map(i => i.userId)).size;
    
    const sessionDurations = filteredInteractions
      .filter(i => i.duration)
      .map(i => i.duration!);
    const averageSessionDuration = sessionDurations.length > 0 
      ? sessionDurations.reduce((a, b) => a + b, 0) / sessionDurations.length 
      : 0;

    // Calculate interaction type distribution
    const typeCount = new Map<string, number>();
    filteredInteractions.forEach(i => {
      typeCount.set(i.interactionType, (typeCount.get(i.interactionType) || 0) + 1);
    });

    const topInteractionTypes = Array.from(typeCount.entries())
      .map(([type, count]) => ({
        type,
        count,
        percentage: (count / totalInteractions) * 100
      }))
      .sort((a, b) => b.count - a.count);

    // Calculate personality usage
    const personalityCount = { standard: 0, jonny_sales: 0 };
    filteredInteractions.forEach(i => {
      personalityCount[i.personality]++;
    });

    // Calculate active users
    const now = new Date();
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const dailyActiveUsers = new Set(
      filteredInteractions
        .filter(i => i.timestamp >= dayAgo)
        .map(i => i.userId)
    ).size;

    const weeklyActiveUsers = new Set(
      filteredInteractions
        .filter(i => i.timestamp >= weekAgo)
        .map(i => i.userId)
    ).size;

    const monthlyActiveUsers = new Set(
      filteredInteractions
        .filter(i => i.timestamp >= monthAgo)
        .map(i => i.userId)
    ).size;

    return {
      totalInteractions,
      uniqueUsers,
      averageSessionDuration,
      topInteractionTypes,
      personalityUsage: personalityCount,
      dailyActiveUsers,
      weeklyActiveUsers,
      monthlyActiveUsers
    };
  }

  // ROI Measurement
  async calculateROIMetrics(userId: string, period: 'week' | 'month' | 'quarter'): Promise<ROIMetrics> {
    const periodStart = this.getPeriodStart(period);
    const userInteractions = this.interactions.filter(
      i => i.userId === userId && i.timestamp >= periodStart
    );

    const agentUsage = {
      totalInteractions: userInteractions.length,
      averageSessionDuration: userInteractions
        .filter(i => i.duration)
        .reduce((sum, i) => sum + (i.duration || 0), 0) / userInteractions.length || 0,
      topFeatures: this.getTopFeatures(userInteractions)
    };

    // Mock sales performance data - in real implementation, this would come from CRM
    const salesPerformance = await this.getSalesPerformance(userId, period);
    
    // Calculate correlation between agent usage and sales performance
    const correlationScore = this.calculateCorrelation(agentUsage, salesPerformance);

    // Calculate improvement metrics
    const improvementMetrics = await this.calculateImprovementMetrics(userId, period);

    return {
      userId,
      period,
      agentUsage,
      salesPerformance,
      correlationScore,
      improvementMetrics
    };
  }

  // A/B Testing Framework
  async createABTest(config: Omit<ABTestConfig, 'id'>): Promise<string> {
    const testId = this.generateId();
    const fullConfig: ABTestConfig = {
      ...config,
      id: testId
    };

    this.abTests.set(testId, fullConfig);
    return testId;
  }

  async getABTestResults(testId: string): Promise<ABTestResult[]> {
    const test = this.abTests.get(testId);
    if (!test) {
      throw new Error(`A/B test ${testId} not found`);
    }

    const results: ABTestResult[] = [];
    
    for (const variant of test.variants) {
      const variantInteractions = this.interactions.filter(
        i => i.personality === variant.personality &&
        i.timestamp >= test.startDate &&
        (!test.endDate || i.timestamp <= test.endDate)
      );

      const metrics = {
        interactions: variantInteractions.length,
        satisfaction: this.calculateAverageSatisfaction(variantInteractions),
        taskCompletion: this.calculateTaskCompletion(variantInteractions),
        userRetention: await this.calculateUserRetention(variant.personality, test.startDate),
        salesImpact: await this.calculateSalesImpact(variant.personality, test.startDate)
      };

      results.push({
        testId,
        variant: variant.id,
        metrics,
        significance: this.calculateStatisticalSignificance(metrics, results[0]?.metrics),
        confidence: 0.95 // Default confidence level
      });
    }

    return results;
  }

  // Content Analytics
  async getContentMetrics(contentId?: string): Promise<ContentMetrics[]> {
    if (contentId) {
      const metric = this.contentMetrics.get(contentId);
      return metric ? [metric] : [];
    }
    
    return Array.from(this.contentMetrics.values())
      .sort((a, b) => b.views - a.views);
  }

  async updateContentMetrics(contentId: string, userId: string): Promise<void> {
    const existing = this.contentMetrics.get(contentId) || {
      contentId,
      contentType: 'glossary_term',
      views: 0,
      uniqueViews: 0,
      averageTimeSpent: 0,
      helpfulnessRating: 0,
      shareCount: 0,
      bookmarkCount: 0,
      lastAccessed: new Date(),
      topUsers: []
    };

    existing.views++;
    existing.lastAccessed = new Date();
    
    if (!existing.topUsers.includes(userId)) {
      existing.uniqueViews++;
      existing.topUsers.push(userId);
      if (existing.topUsers.length > 10) {
        existing.topUsers = existing.topUsers.slice(-10);
      }
    }

    this.contentMetrics.set(contentId, existing);
  }

  // System Health Monitoring
  async getSystemHealth(): Promise<SystemHealth> {
    // Mock system health data - in real implementation, this would come from monitoring tools
    return {
      timestamp: new Date(),
      responseTime: {
        average: 150,
        p95: 300,
        p99: 500
      },
      errorRate: 0.01,
      uptime: 99.9,
      activeUsers: this.getActiveUsersCount(),
      memoryUsage: 65.5,
      cpuUsage: 23.2,
      databaseConnections: 45
    };
  }

  // Dashboard Data
  async getDashboardMetrics(filter?: AnalyticsFilter): Promise<DashboardMetrics> {
    const [overview, content, health] = await Promise.all([
      this.getUsageMetrics(filter),
      this.getContentMetrics(),
      this.getSystemHealth()
    ]);

    const roi = await Promise.all(
      Array.from(new Set(this.interactions.map(i => i.userId)))
        .slice(0, 10) // Limit to top 10 users for dashboard
        .map(userId => this.calculateROIMetrics(userId, 'month'))
    );

    const activeTests = Array.from(this.abTests.values())
      .filter(test => test.status === 'active');

    const recentInteractions = this.interactions
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 20);

    return {
      overview,
      roi,
      content: content.slice(0, 10),
      health,
      activeTests,
      recentInteractions
    };
  }

  // Privacy Controls
  async enablePrivacyMode(organizationId: string): Promise<void> {
    // Implementation would set privacy flags to anonymize individual tracking
    console.log(`Privacy mode enabled for organization ${organizationId}`);
  }

  async getAnonymizedMetrics(filter?: AnalyticsFilter): Promise<UsageMetrics> {
    // Return aggregated metrics without individual user identification
    const metrics = await this.getUsageMetrics(filter);
    return {
      ...metrics,
      // Remove any potentially identifying information
    };
  }

  // Helper Methods
  private filterInteractions(filter?: AnalyticsFilter): AgentInteraction[] {
    if (!filter) return this.interactions;

    return this.interactions.filter(interaction => {
      if (filter.startDate && interaction.timestamp < filter.startDate) return false;
      if (filter.endDate && interaction.timestamp > filter.endDate) return false;
      if (filter.userId && interaction.userId !== filter.userId) return false;
      if (filter.personality && interaction.personality !== filter.personality) return false;
      if (filter.interactionType && interaction.interactionType !== filter.interactionType) return false;
      if (filter.dealId && interaction.context?.dealId !== filter.dealId) return false;
      if (filter.accountId && interaction.context?.accountId !== filter.accountId) return false;
      return true;
    });
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private getPeriodStart(period: 'week' | 'month' | 'quarter'): Date {
    const now = new Date();
    switch (period) {
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case 'month':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      case 'quarter':
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    }
  }

  private getTopFeatures(interactions: AgentInteraction[]): string[] {
    const featureCount = new Map<string, number>();
    interactions.forEach(i => {
      featureCount.set(i.interactionType, (featureCount.get(i.interactionType) || 0) + 1);
    });

    return Array.from(featureCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([feature]) => feature);
  }

  private async getSalesPerformance(userId: string, period: string) {
    // Mock implementation - would integrate with CRM in real system
    return {
      dealsWon: Math.floor(Math.random() * 10) + 1,
      dealVelocity: Math.floor(Math.random() * 60) + 30,
      quotaAttainment: Math.floor(Math.random() * 50) + 75,
      pipelineValue: Math.floor(Math.random() * 500000) + 100000,
      winRate: Math.floor(Math.random() * 30) + 20
    };
  }

  private calculateCorrelation(agentUsage: any, salesPerformance: any): number {
    // Simplified correlation calculation
    const usageScore = agentUsage.totalInteractions * 0.3 + agentUsage.averageSessionDuration * 0.7;
    const salesScore = salesPerformance.quotaAttainment * 0.4 + salesPerformance.winRate * 0.6;
    
    // Normalize and return correlation between -1 and 1
    return Math.min(1, Math.max(-1, (usageScore * salesScore) / 10000));
  }

  private async calculateImprovementMetrics(userId: string, period: string) {
    // Mock implementation - would track actual knowledge growth
    return {
      knowledgeGrowth: Math.floor(Math.random() * 30) + 10,
      confidenceScore: Math.floor(Math.random() * 20) + 70,
      objectionHandlingImprovement: Math.floor(Math.random() * 25) + 15
    };
  }

  private async trackABTestParticipation(userId: string, personality: string): Promise<void> {
    // Track which users are in which A/B test variants
    // Implementation would store this data for analysis
  }

  private calculateAverageSatisfaction(interactions: AgentInteraction[]): number {
    const satisfactionScores = interactions
      .filter(i => i.satisfaction)
      .map(i => i.satisfaction!);
    
    return satisfactionScores.length > 0
      ? satisfactionScores.reduce((a, b) => a + b, 0) / satisfactionScores.length
      : 0;
  }

  private calculateTaskCompletion(interactions: AgentInteraction[]): number {
    // Mock implementation - would track actual task completion
    return Math.random() * 0.3 + 0.7; // 70-100% completion rate
  }

  private async calculateUserRetention(personality: string, startDate: Date): Promise<number> {
    // Mock implementation - would calculate actual retention
    return Math.random() * 0.2 + 0.8; // 80-100% retention
  }

  private async calculateSalesImpact(personality: string, startDate: Date): Promise<number> {
    // Mock implementation - would calculate actual sales impact
    return Math.random() * 0.3 + 0.1; // 10-40% improvement
  }

  private calculateStatisticalSignificance(metrics1: any, metrics2?: any): number {
    if (!metrics2) return 0;
    
    // Simplified significance calculation
    const diff = Math.abs(metrics1.satisfaction - metrics2.satisfaction);
    return Math.min(1, diff * 2); // Mock significance score
  }

  private getActiveUsersCount(): number {
    const now = new Date();
    const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    
    return new Set(
      this.interactions
        .filter(i => i.timestamp >= hourAgo)
        .map(i => i.userId)
    ).size;
  }
}

export const analyticsService = new AnalyticsService();