import { describe, it, expect, beforeEach } from 'vitest';
import { AnalyticsService } from '../service';
import { ABTestingFramework } from '../ab-testing';
import { UsageTracker } from '../tracking';

describe('Analytics Integration', () => {
  let analyticsService: AnalyticsService;
  let abTesting: ABTestingFramework;
  let tracker: UsageTracker;

  beforeEach(() => {
    analyticsService = new AnalyticsService();
    abTesting = new ABTestingFramework();
    tracker = new UsageTracker('integration-test-user');
  });

  describe('End-to-End Analytics Flow', () => {
    it('should track interactions and generate comprehensive analytics', async () => {
      // Step 1: Track various interactions
      await analyticsService.trackInteraction({
        userId: 'user1',
        sessionId: 'session1',
        interactionType: 'search',
        personality: 'standard',
        content: 'API integration',
        response: 'Found 5 results',
        duration: 1200,
        satisfaction: 4
      });

      await analyticsService.trackInteraction({
        userId: 'user1',
        sessionId: 'session1',
        interactionType: 'glossary_lookup',
        personality: 'jonny_sales',
        content: 'REST API',
        response: 'Representational State Transfer API...',
        context: { category: 'technical' },
        duration: 800,
        satisfaction: 5
      });

      await analyticsService.trackInteraction({
        userId: 'user2',
        sessionId: 'session2',
        interactionType: 'competitive_intel',
        personality: 'jonny_sales',
        content: 'Zapier comparison',
        response: 'Here\'s how we stack up against Zapier...',
        context: { competitorId: 'zapier', dealId: 'deal123' },
        duration: 2000,
        satisfaction: 4
      });

      // Step 2: Generate usage metrics
      const usageMetrics = await analyticsService.getUsageMetrics();
      expect(usageMetrics.totalInteractions).toBe(3);
      expect(usageMetrics.uniqueUsers).toBe(2);
      expect(usageMetrics.personalityUsage.standard).toBe(1);
      expect(usageMetrics.personalityUsage.jonny_sales).toBe(2);

      // Step 3: Calculate ROI metrics
      const roiUser1 = await analyticsService.calculateROIMetrics('user1', 'month');
      expect(roiUser1.userId).toBe('user1');
      expect(roiUser1.agentUsage.totalInteractions).toBe(2);
      expect(roiUser1.correlationScore).toBeGreaterThanOrEqual(-1);
      expect(roiUser1.correlationScore).toBeLessThanOrEqual(1);

      // Step 4: Get content metrics
      const contentMetrics = await analyticsService.getContentMetrics();
      expect(contentMetrics.length).toBeGreaterThan(0);

      // Step 5: Get dashboard metrics
      const dashboard = await analyticsService.getDashboardMetrics();
      expect(dashboard.overview.totalInteractions).toBe(3);
      expect(dashboard.health).toBeDefined();
      expect(dashboard.recentInteractions.length).toBe(3);
    });

    it('should handle A/B testing with analytics integration', async () => {
      // Step 1: Create and start A/B test
      const testId = await abTesting.createPersonalityEffectivenessTest();
      await abTesting.startTest(testId);

      // Step 2: Assign users to variants
      const user1Variant = await abTesting.assignUserToVariant('user1', testId);
      const user2Variant = await abTesting.assignUserToVariant('user2', testId);

      expect(['standard', 'jonny']).toContain(user1Variant);
      expect(['standard', 'jonny']).toContain(user2Variant);

      // Step 3: Get personality assignments
      const user1Personality = await abTesting.getPersonalityForUser('user1');
      const user2Personality = await abTesting.getPersonalityForUser('user2');

      expect(['standard', 'jonny_sales']).toContain(user1Personality);
      expect(['standard', 'jonny_sales']).toContain(user2Personality);

      // Step 4: Track interactions with assigned personalities
      await analyticsService.trackInteraction({
        userId: 'user1',
        sessionId: 'session1',
        interactionType: 'question',
        personality: user1Personality,
        content: 'How do I handle objections?',
        response: 'Here are some strategies...',
        satisfaction: 4
      });

      await analyticsService.trackInteraction({
        userId: 'user2',
        sessionId: 'session2',
        interactionType: 'question',
        personality: user2Personality,
        content: 'What about pricing objections?',
        response: 'For pricing objections...',
        satisfaction: 5
      });

      // Step 5: Get test results
      const results = await abTesting.getTestResults(testId);
      expect(results.length).toBe(2);
      
      results.forEach(result => {
        expect(result.testId).toBe(testId);
        expect(result.metrics).toBeDefined();
        expect(result.metrics.satisfaction).toBeGreaterThan(0);
      });
    });

    it('should support privacy mode analytics', async () => {
      // Step 1: Track some interactions
      await analyticsService.trackInteraction({
        userId: 'private-user-1',
        sessionId: 'private-session-1',
        interactionType: 'search',
        personality: 'standard',
        content: 'private query',
        response: 'private response'
      });

      await analyticsService.trackInteraction({
        userId: 'private-user-2',
        sessionId: 'private-session-2',
        interactionType: 'glossary_lookup',
        personality: 'jonny_sales',
        content: 'private term',
        response: 'private definition'
      });

      // Step 2: Enable privacy mode
      await analyticsService.enablePrivacyMode('test-org');

      // Step 3: Get anonymized metrics
      const anonymizedMetrics = await analyticsService.getAnonymizedMetrics();
      expect(anonymizedMetrics.totalInteractions).toBe(2);
      expect(anonymizedMetrics.uniqueUsers).toBe(2);
      // In a real implementation, this would verify no PII is present
    });

    it('should track complex user journey', async () => {
      const userId = 'journey-user';
      const sessionId = 'journey-session';

      // Simulate a complete user journey
      const interactions = [
        {
          interactionType: 'search' as const,
          personality: 'standard' as const,
          content: 'integration best practices',
          response: 'Found 8 results about integration patterns'
        },
        {
          interactionType: 'glossary_lookup' as const,
          personality: 'standard' as const,
          content: 'unified API',
          response: 'A unified API provides a single interface...'
        },
        {
          interactionType: 'personality_switch' as const,
          personality: 'jonny_sales' as const,
          content: 'Switched to Jonny Sales',
          response: 'Personality changed successfully'
        },
        {
          interactionType: 'competitive_intel' as const,
          personality: 'jonny_sales' as const,
          content: 'MuleSoft comparison',
          response: 'Look, here\'s the real deal with MuleSoft...'
        },
        {
          interactionType: 'question' as const,
          personality: 'jonny_sales' as const,
          content: 'How do I position against direct integrations?',
          response: 'Here\'s what actually works in the field...'
        }
      ];

      // Track all interactions
      for (const [index, interaction] of interactions.entries()) {
        await analyticsService.trackInteraction({
          userId,
          sessionId,
          ...interaction,
          duration: 1000 + (index * 500),
          satisfaction: 4 + (index % 2)
        });
      }

      // Analyze the journey
      const userMetrics = await analyticsService.getUsageMetrics({ userId });
      expect(userMetrics.totalInteractions).toBe(5);
      expect(userMetrics.uniqueUsers).toBe(1);
      expect(userMetrics.personalityUsage.standard).toBe(2);
      expect(userMetrics.personalityUsage.jonny_sales).toBe(3);

      const roiMetrics = await analyticsService.calculateROIMetrics(userId, 'month');
      expect(roiMetrics.agentUsage.totalInteractions).toBe(5);
      expect(roiMetrics.agentUsage.topFeatures).toContain('competitive_intel');
      expect(roiMetrics.agentUsage.topFeatures).toContain('question');
    });

    it('should handle content performance tracking', async () => {
      // Track content access across multiple users
      const contentId = 'workday-integration-guide';
      
      await analyticsService.trackInteraction({
        userId: 'user1',
        sessionId: 'session1',
        interactionType: 'document_access',
        personality: 'standard',
        content: `Accessed ${contentId}`,
        response: 'Document opened',
        context: { category: contentId }
      });

      await analyticsService.trackInteraction({
        userId: 'user2',
        sessionId: 'session2',
        interactionType: 'document_access',
        personality: 'jonny_sales',
        content: `Accessed ${contentId}`,
        response: 'Document opened',
        context: { category: contentId }
      });

      // Same user accessing again
      await analyticsService.trackInteraction({
        userId: 'user1',
        sessionId: 'session3',
        interactionType: 'document_access',
        personality: 'standard',
        content: `Accessed ${contentId}`,
        response: 'Document opened',
        context: { category: contentId }
      });

      const contentMetrics = await analyticsService.getContentMetrics(contentId);
      expect(contentMetrics.length).toBe(1);
      expect(contentMetrics[0].views).toBe(3);
      expect(contentMetrics[0].uniqueViews).toBe(2);
      expect(contentMetrics[0].topUsers).toContain('user1');
      expect(contentMetrics[0].topUsers).toContain('user2');
    });
  });

  describe('System Health and Monitoring', () => {
    it('should provide comprehensive system health metrics', async () => {
      const health = await analyticsService.getSystemHealth();
      
      expect(health.timestamp).toBeInstanceOf(Date);
      expect(health.responseTime.average).toBeGreaterThan(0);
      expect(health.responseTime.p95).toBeGreaterThan(health.responseTime.average);
      expect(health.responseTime.p99).toBeGreaterThan(health.responseTime.p95);
      expect(health.errorRate).toBeGreaterThanOrEqual(0);
      expect(health.errorRate).toBeLessThanOrEqual(1);
      expect(health.uptime).toBeGreaterThan(0);
      expect(health.uptime).toBeLessThanOrEqual(100);
      expect(health.activeUsers).toBeGreaterThanOrEqual(0);
      expect(health.memoryUsage).toBeGreaterThanOrEqual(0);
      expect(health.cpuUsage).toBeGreaterThanOrEqual(0);
      expect(health.databaseConnections).toBeGreaterThanOrEqual(0);
    });

    it('should track active users correctly', async () => {
      // Track interactions from multiple users
      const users = ['user1', 'user2', 'user3'];
      
      for (const userId of users) {
        await analyticsService.trackInteraction({
          userId,
          sessionId: `session-${userId}`,
          interactionType: 'search',
          personality: 'standard',
          content: 'test query',
          response: 'test response'
        });
      }

      const metrics = await analyticsService.getUsageMetrics();
      expect(metrics.dailyActiveUsers).toBe(3);
      expect(metrics.weeklyActiveUsers).toBe(3);
      expect(metrics.monthlyActiveUsers).toBe(3);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle empty data gracefully', async () => {
      const metrics = await analyticsService.getUsageMetrics();
      expect(metrics.totalInteractions).toBe(0);
      expect(metrics.uniqueUsers).toBe(0);
      expect(metrics.averageSessionDuration).toBe(0);
      expect(metrics.topInteractionTypes).toEqual([]);
    });

    it('should handle invalid test operations', async () => {
      await expect(abTesting.startTest('non-existent')).rejects.toThrow();
      await expect(abTesting.getTestResults('non-existent')).rejects.toThrow();
      await expect(abTesting.assignUserToVariant('user1', 'non-existent')).rejects.toThrow();
    });

    it('should handle content metrics for non-existent content', async () => {
      const metrics = await analyticsService.getContentMetrics('non-existent');
      expect(metrics).toEqual([]);
    });
  });
});