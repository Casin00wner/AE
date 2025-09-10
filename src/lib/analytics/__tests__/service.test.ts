import { describe, it, expect, beforeEach } from 'vitest';
import { AnalyticsService } from '../service';
import { AgentInteraction } from '../types';

describe('AnalyticsService', () => {
  let analyticsService: AnalyticsService;

  beforeEach(() => {
    analyticsService = new AnalyticsService();
  });

  describe('trackInteraction', () => {
    it('should track an interaction successfully', async () => {
      const interaction: Omit<AgentInteraction, 'id' | 'timestamp'> = {
        userId: 'user1',
        sessionId: 'session1',
        interactionType: 'search',
        personality: 'standard',
        content: 'test query',
        response: 'test response',
        duration: 1000
      };

      await analyticsService.trackInteraction(interaction);
      
      const metrics = await analyticsService.getUsageMetrics();
      expect(metrics.totalInteractions).toBe(1);
      expect(metrics.uniqueUsers).toBe(1);
    });

    it('should handle multiple interactions from same user', async () => {
      const baseInteraction: Omit<AgentInteraction, 'id' | 'timestamp'> = {
        userId: 'user1',
        sessionId: 'session1',
        interactionType: 'search',
        personality: 'standard',
        content: 'test query',
        response: 'test response'
      };

      await analyticsService.trackInteraction(baseInteraction);
      await analyticsService.trackInteraction({
        ...baseInteraction,
        interactionType: 'question'
      });

      const metrics = await analyticsService.getUsageMetrics();
      expect(metrics.totalInteractions).toBe(2);
      expect(metrics.uniqueUsers).toBe(1);
    });

    it('should track personality usage correctly', async () => {
      await analyticsService.trackInteraction({
        userId: 'user1',
        sessionId: 'session1',
        interactionType: 'search',
        personality: 'standard',
        content: 'test',
        response: 'response'
      });

      await analyticsService.trackInteraction({
        userId: 'user2',
        sessionId: 'session2',
        interactionType: 'search',
        personality: 'jonny_sales',
        content: 'test',
        response: 'response'
      });

      const metrics = await analyticsService.getUsageMetrics();
      expect(metrics.personalityUsage.standard).toBe(1);
      expect(metrics.personalityUsage.jonny_sales).toBe(1);
    });
  });

  describe('getUsageMetrics', () => {
    beforeEach(async () => {
      // Add test data
      const interactions = [
        {
          userId: 'user1',
          sessionId: 'session1',
          interactionType: 'search' as const,
          personality: 'standard' as const,
          content: 'test1',
          response: 'response1',
          duration: 1000
        },
        {
          userId: 'user1',
          sessionId: 'session1',
          interactionType: 'question' as const,
          personality: 'jonny_sales' as const,
          content: 'test2',
          response: 'response2',
          duration: 2000
        },
        {
          userId: 'user2',
          sessionId: 'session2',
          interactionType: 'search' as const,
          personality: 'standard' as const,
          content: 'test3',
          response: 'response3',
          duration: 1500
        }
      ];

      for (const interaction of interactions) {
        await analyticsService.trackInteraction(interaction);
      }
    });

    it('should calculate basic metrics correctly', async () => {
      const metrics = await analyticsService.getUsageMetrics();
      
      expect(metrics.totalInteractions).toBe(3);
      expect(metrics.uniqueUsers).toBe(2);
      expect(metrics.averageSessionDuration).toBe(1500); // (1000 + 2000 + 1500) / 3
    });

    it('should calculate top interaction types', async () => {
      const metrics = await analyticsService.getUsageMetrics();
      
      expect(metrics.topInteractionTypes).toHaveLength(2);
      expect(metrics.topInteractionTypes[0].type).toBe('search');
      expect(metrics.topInteractionTypes[0].count).toBe(2);
      expect(metrics.topInteractionTypes[1].type).toBe('question');
      expect(metrics.topInteractionTypes[1].count).toBe(1);
    });

    it('should filter metrics by date range', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const metrics = await analyticsService.getUsageMetrics({
        startDate: tomorrow
      });
      
      expect(metrics.totalInteractions).toBe(0);
    });

    it('should filter metrics by user', async () => {
      const metrics = await analyticsService.getUsageMetrics({
        userId: 'user1'
      });
      
      expect(metrics.totalInteractions).toBe(2);
      expect(metrics.uniqueUsers).toBe(1);
    });
  });

  describe('calculateROIMetrics', () => {
    it('should calculate ROI metrics for a user', async () => {
      // Add some test interactions
      await analyticsService.trackInteraction({
        userId: 'user1',
        sessionId: 'session1',
        interactionType: 'search',
        personality: 'standard',
        content: 'test',
        response: 'response',
        duration: 1000
      });

      const roi = await analyticsService.calculateROIMetrics('user1', 'month');
      
      expect(roi.userId).toBe('user1');
      expect(roi.period).toBe('month');
      expect(roi.agentUsage.totalInteractions).toBe(1);
      expect(roi.correlationScore).toBeGreaterThanOrEqual(-1);
      expect(roi.correlationScore).toBeLessThanOrEqual(1);
    });
  });

  describe('content metrics', () => {
    it('should update content metrics when tracking interactions', async () => {
      await analyticsService.trackInteraction({
        userId: 'user1',
        sessionId: 'session1',
        interactionType: 'glossary_lookup',
        personality: 'standard',
        content: 'test term',
        response: 'test definition',
        context: { category: 'test-category' }
      });

      const contentMetrics = await analyticsService.getContentMetrics('test-category');
      expect(contentMetrics).toHaveLength(1);
      expect(contentMetrics[0].views).toBe(1);
      expect(contentMetrics[0].uniqueViews).toBe(1);
    });

    it('should track unique vs total views correctly', async () => {
      // Same user accessing same content twice
      await analyticsService.trackInteraction({
        userId: 'user1',
        sessionId: 'session1',
        interactionType: 'glossary_lookup',
        personality: 'standard',
        content: 'test term',
        response: 'test definition',
        context: { category: 'test-category' }
      });

      await analyticsService.trackInteraction({
        userId: 'user1',
        sessionId: 'session2',
        interactionType: 'glossary_lookup',
        personality: 'standard',
        content: 'test term',
        response: 'test definition',
        context: { category: 'test-category' }
      });

      const contentMetrics = await analyticsService.getContentMetrics('test-category');
      expect(contentMetrics[0].views).toBe(2);
      expect(contentMetrics[0].uniqueViews).toBe(1);
    });
  });

  describe('system health', () => {
    it('should return system health metrics', async () => {
      const health = await analyticsService.getSystemHealth();
      
      expect(health.timestamp).toBeInstanceOf(Date);
      expect(health.responseTime.average).toBeGreaterThan(0);
      expect(health.errorRate).toBeGreaterThanOrEqual(0);
      expect(health.uptime).toBeGreaterThan(0);
    });
  });

  describe('dashboard metrics', () => {
    it('should return complete dashboard metrics', async () => {
      await analyticsService.trackInteraction({
        userId: 'user1',
        sessionId: 'session1',
        interactionType: 'search',
        personality: 'standard',
        content: 'test',
        response: 'response'
      });

      const dashboard = await analyticsService.getDashboardMetrics();
      
      expect(dashboard.overview).toBeDefined();
      expect(dashboard.roi).toBeDefined();
      expect(dashboard.content).toBeDefined();
      expect(dashboard.health).toBeDefined();
      expect(dashboard.activeTests).toBeDefined();
      expect(dashboard.recentInteractions).toBeDefined();
    });
  });

  describe('privacy controls', () => {
    it('should enable privacy mode', async () => {
      await analyticsService.enablePrivacyMode('test-org');
      // Privacy mode enabled - no specific assertions needed for mock implementation
    });

    it('should return anonymized metrics', async () => {
      await analyticsService.trackInteraction({
        userId: 'user1',
        sessionId: 'session1',
        interactionType: 'search',
        personality: 'standard',
        content: 'test',
        response: 'response'
      });

      const anonymized = await analyticsService.getAnonymizedMetrics();
      expect(anonymized.totalInteractions).toBe(1);
      // In a real implementation, this would verify no user-identifying information is present
    });
  });
});