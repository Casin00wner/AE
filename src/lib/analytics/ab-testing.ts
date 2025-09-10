import { ABTestConfig, ABTestResult, AgentInteraction } from './types';
import { analyticsService } from './service';

export class ABTestingFramework {
  private activeTests: Map<string, ABTestConfig> = new Map();
  private userAssignments: Map<string, Map<string, string>> = new Map(); // userId -> testId -> variantId

  async createTest(config: Omit<ABTestConfig, 'id'>): Promise<string> {
    const testId = this.generateId();
    const fullConfig: ABTestConfig = {
      ...config,
      id: testId,
      status: 'draft'
    };

    // Validate test configuration
    this.validateTestConfig(fullConfig);
    
    this.activeTests.set(testId, fullConfig);
    return testId;
  }

  async startTest(testId: string): Promise<void> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    if (test.status !== 'draft') {
      throw new Error(`Test ${testId} is not in draft status`);
    }

    test.status = 'active';
    test.startDate = new Date();
    this.activeTests.set(testId, test);
  }

  async pauseTest(testId: string): Promise<void> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    test.status = 'paused';
    this.activeTests.set(testId, test);
  }

  async endTest(testId: string): Promise<void> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    test.status = 'completed';
    test.endDate = new Date();
    this.activeTests.set(testId, test);
  }

  async assignUserToVariant(userId: string, testId: string): Promise<string> {
    const test = this.activeTests.get(testId);
    if (!test || test.status !== 'active') {
      throw new Error(`Test ${testId} is not active`);
    }

    // Check if user is already assigned
    const userTests = this.userAssignments.get(userId) || new Map();
    const existingAssignment = userTests.get(testId);
    if (existingAssignment) {
      return existingAssignment;
    }

    // Assign user to variant based on traffic percentage
    const variantId = this.selectVariant(test);
    userTests.set(testId, variantId);
    this.userAssignments.set(userId, userTests);

    return variantId;
  }

  async getUserVariant(userId: string, testId: string): Promise<string | null> {
    const userTests = this.userAssignments.get(userId);
    return userTests?.get(testId) || null;
  }

  async getPersonalityForUser(userId: string): Promise<'standard' | 'jonny_sales'> {
    // Check all active tests for personality assignments
    for (const [testId, test] of this.activeTests.entries()) {
      if (test.status === 'active') {
        const variantId = await this.getUserVariant(userId, testId);
        if (variantId) {
          const variant = test.variants.find(v => v.id === variantId);
          if (variant) {
            return variant.personality;
          }
        }
      }
    }

    // Default to standard personality if no active tests
    return 'standard';
  }

  async getTestResults(testId: string): Promise<ABTestResult[]> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    const results: ABTestResult[] = [];

    for (const variant of test.variants) {
      // Get all interactions for users assigned to this variant
      const variantUsers = this.getUsersInVariant(testId, variant.id);
      const variantInteractions = await this.getInteractionsForUsers(
        variantUsers, 
        test.startDate, 
        test.endDate
      );

      const metrics = await this.calculateVariantMetrics(variantInteractions, variant.personality);
      
      results.push({
        testId,
        variant: variant.id,
        metrics,
        significance: 0, // Will be calculated after all variants
        confidence: 0.95
      });
    }

    // Calculate statistical significance between variants
    this.calculateStatisticalSignificance(results);

    return results;
  }

  async getActiveTests(): Promise<ABTestConfig[]> {
    return Array.from(this.activeTests.values())
      .filter(test => test.status === 'active');
  }

  async getAllTests(): Promise<ABTestConfig[]> {
    return Array.from(this.activeTests.values());
  }

  // Personality-specific A/B test configurations
  async createPersonalityEffectivenessTest(): Promise<string> {
    return this.createTest({
      name: 'Personality Effectiveness Test',
      description: 'Compare Standard Agent vs Jonny Sales effectiveness',
      startDate: new Date(),
      status: 'draft',
      variants: [
        {
          id: 'standard',
          name: 'Standard Agent',
          personality: 'standard',
          config: {},
          trafficPercentage: 50
        },
        {
          id: 'jonny',
          name: 'Jonny Sales',
          personality: 'jonny_sales',
          config: {},
          trafficPercentage: 50
        }
      ],
      metrics: ['satisfaction', 'task_completion', 'user_retention', 'sales_impact'],
      hypothesis: 'Jonny Sales personality will increase user engagement and satisfaction',
      successCriteria: 'Jonny Sales shows >10% improvement in satisfaction and >5% improvement in task completion'
    });
  }

  async createResponseStyleTest(): Promise<string> {
    return this.createTest({
      name: 'Response Style Optimization',
      description: 'Test different response styles for Jonny Sales personality',
      startDate: new Date(),
      status: 'draft',
      variants: [
        {
          id: 'standard_jonny',
          name: 'Standard Jonny',
          personality: 'jonny_sales',
          config: { humor_level: 'medium', directness: 'high' },
          trafficPercentage: 33
        },
        {
          id: 'high_humor_jonny',
          name: 'High Humor Jonny',
          personality: 'jonny_sales',
          config: { humor_level: 'high', directness: 'high' },
          trafficPercentage: 33
        },
        {
          id: 'professional_jonny',
          name: 'Professional Jonny',
          personality: 'jonny_sales',
          config: { humor_level: 'low', directness: 'medium' },
          trafficPercentage: 34
        }
      ],
      metrics: ['satisfaction', 'task_completion', 'user_retention'],
      hypothesis: 'Higher humor levels will increase satisfaction without reducing task completion',
      successCriteria: 'High humor variant shows >5% improvement in satisfaction with no decrease in task completion'
    });
  }

  // Helper methods
  private validateTestConfig(config: ABTestConfig): void {
    // Validate traffic percentages sum to 100
    const totalTraffic = config.variants.reduce((sum, variant) => sum + variant.trafficPercentage, 0);
    if (Math.abs(totalTraffic - 100) > 0.01) {
      throw new Error('Variant traffic percentages must sum to 100');
    }

    // Validate variant IDs are unique
    const variantIds = config.variants.map(v => v.id);
    if (new Set(variantIds).size !== variantIds.length) {
      throw new Error('Variant IDs must be unique');
    }

    // Validate at least 2 variants
    if (config.variants.length < 2) {
      throw new Error('Test must have at least 2 variants');
    }
  }

  private selectVariant(test: ABTestConfig): string {
    const random = Math.random() * 100;
    let cumulative = 0;

    for (const variant of test.variants) {
      cumulative += variant.trafficPercentage;
      if (random <= cumulative) {
        return variant.id;
      }
    }

    // Fallback to first variant
    return test.variants[0].id;
  }

  private getUsersInVariant(testId: string, variantId: string): string[] {
    const users: string[] = [];
    
    for (const [userId, userTests] of this.userAssignments.entries()) {
      if (userTests.get(testId) === variantId) {
        users.push(userId);
      }
    }

    return users;
  }

  private async getInteractionsForUsers(
    userIds: string[], 
    startDate: Date, 
    endDate?: Date
  ): Promise<AgentInteraction[]> {
    // This would typically query the database
    // For now, we'll use the analytics service
    const allInteractions = await analyticsService.getDashboardMetrics();
    
    return allInteractions.recentInteractions.filter(interaction => 
      userIds.includes(interaction.userId) &&
      interaction.timestamp >= startDate &&
      (!endDate || interaction.timestamp <= endDate)
    );
  }

  private async calculateVariantMetrics(
    interactions: AgentInteraction[], 
    personality: 'standard' | 'jonny_sales'
  ) {
    const totalInteractions = interactions.length;
    const uniqueUsers = new Set(interactions.map(i => i.userId)).size;
    
    // Calculate satisfaction
    const satisfactionScores = interactions
      .filter(i => i.satisfaction)
      .map(i => i.satisfaction!);
    const avgSatisfaction = satisfactionScores.length > 0
      ? satisfactionScores.reduce((a, b) => a + b, 0) / satisfactionScores.length
      : 0;

    // Calculate task completion (mock implementation)
    const taskCompletion = Math.random() * 0.3 + 0.7; // 70-100%

    // Calculate user retention (mock implementation)
    const userRetention = Math.random() * 0.2 + 0.8; // 80-100%

    // Calculate sales impact (mock implementation)
    const salesImpact = personality === 'jonny_sales' 
      ? Math.random() * 0.2 + 0.15 // 15-35% for Jonny
      : Math.random() * 0.15 + 0.10; // 10-25% for Standard

    return {
      interactions: totalInteractions,
      satisfaction: avgSatisfaction,
      taskCompletion,
      userRetention,
      salesImpact
    };
  }

  private calculateStatisticalSignificance(results: ABTestResult[]): void {
    if (results.length < 2) return;

    const control = results[0];
    
    for (let i = 1; i < results.length; i++) {
      const variant = results[i];
      
      // Simplified significance calculation
      // In a real implementation, you'd use proper statistical tests
      const satisfactionDiff = Math.abs(variant.metrics.satisfaction - control.metrics.satisfaction);
      const sampleSize = Math.min(variant.metrics.interactions, control.metrics.interactions);
      
      // Mock significance calculation based on difference and sample size
      const significance = Math.min(1, (satisfactionDiff * Math.sqrt(sampleSize)) / 2);
      variant.significance = significance;
    }
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}

export const abTestingFramework = new ABTestingFramework();