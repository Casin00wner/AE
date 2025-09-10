/**
 * GoLinks Service Tests
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { GoLinksService } from '../service';
import { CreateGoLinkRequest, SalesContext } from '../types';

describe('GoLinksService', () => {
  let service: GoLinksService;

  beforeEach(() => {
    service = new GoLinksService();
  });

  describe('createGoLink', () => {
    it('should create a new GoLink successfully', async () => {
      const request: CreateGoLinkRequest = {
        shortName: 'test-link',
        fullUrl: 'https://example.com/test',
        description: 'Test link description',
        category: 'technical',
        relevantContexts: ['demo', 'technical'],
        tags: ['test', 'example']
      };

      const goLink = await service.createGoLink(request, 'test-user');

      expect(goLink.shortName).toBe('test-link');
      expect(goLink.fullUrl).toBe('https://example.com/test');
      expect(goLink.description).toBe('Test link description');
      expect(goLink.category).toBe('technical');
      expect(goLink.createdBy).toBe('test-user');
      expect(goLink.isActive).toBe(true);
      expect(goLink.usageCount).toBe(0);
    });

    it('should reject invalid shortName formats', async () => {
      const request: CreateGoLinkRequest = {
        shortName: 'invalid name!',
        fullUrl: 'https://example.com/test',
        description: 'Test description',
        category: 'technical',
        relevantContexts: ['demo']
      };

      await expect(service.createGoLink(request, 'test-user'))
        .rejects.toThrow('Invalid shortName format');
    });

    it('should reject duplicate shortNames', async () => {
      const request: CreateGoLinkRequest = {
        shortName: 'duplicate-link',
        fullUrl: 'https://example.com/test',
        description: 'Test description',
        category: 'technical',
        relevantContexts: ['demo']
      };

      await service.createGoLink(request, 'test-user');
      
      await expect(service.createGoLink(request, 'test-user'))
        .rejects.toThrow('GoLink with shortName "duplicate-link" already exists');
    });
  });

  describe('getGoLink', () => {
    it('should retrieve an existing GoLink', async () => {
      const request: CreateGoLinkRequest = {
        shortName: 'retrieve-test',
        fullUrl: 'https://example.com/retrieve',
        description: 'Retrieve test',
        category: 'technical',
        relevantContexts: ['demo']
      };

      await service.createGoLink(request, 'test-user');
      const retrieved = await service.getGoLink('retrieve-test');

      expect(retrieved).toBeTruthy();
      expect(retrieved?.shortName).toBe('retrieve-test');
    });

    it('should return null for non-existent GoLink', async () => {
      const retrieved = await service.getGoLink('non-existent');
      expect(retrieved).toBeNull();
    });
  });

  describe('searchGoLinks', () => {
    beforeEach(async () => {
      // Create test links
      await service.createGoLink({
        shortName: 'workday-guide',
        fullUrl: 'https://example.com/workday',
        description: 'Workday integration guide',
        category: 'technical',
        relevantContexts: ['workday', 'hris', 'demo'],
        tags: ['workday', 'hris']
      }, 'test-user');

      await service.createGoLink({
        shortName: 'zapier-battle',
        fullUrl: 'https://example.com/zapier',
        description: 'Zapier competitive battle card',
        category: 'competitive',
        relevantContexts: ['zapier', 'competitive', 'demo'],
        tags: ['zapier', 'competitive']
      }, 'test-user');
    });

    it('should search by query text', async () => {
      const results = await service.searchGoLinks({ query: 'workday' });
      expect(results).toHaveLength(1);
      expect(results[0].shortName).toBe('workday-guide');
    });

    it('should filter by category', async () => {
      const results = await service.searchGoLinks({ category: 'competitive' });
      expect(results).toHaveLength(1);
      expect(results[0].shortName).toBe('zapier-battle');
    });

    it('should filter by context', async () => {
      const context: SalesContext = {
        dealStage: 'demo',
        competitors: ['zapier'],
        aeId: 'test-ae'
      };

      const results = await service.searchGoLinks({ context });
      expect(results.length).toBeGreaterThan(0);
      
      // Should include zapier-battle due to competitor match
      const zapierResult = results.find(r => r.shortName === 'zapier-battle');
      expect(zapierResult).toBeTruthy();
    });

    it('should respect limit parameter', async () => {
      const results = await service.searchGoLinks({ limit: 1 });
      expect(results).toHaveLength(1);
    });
  });

  describe('getContextualRecommendations', () => {
    it('should return relevant recommendations for context', async () => {
      const context: SalesContext = {
        dealStage: 'demo',
        competitors: ['workday'],
        industry: 'enterprise',
        aeId: 'test-ae'
      };

      const recommendations = await service.getContextualRecommendations(context);
      expect(recommendations).toBeDefined();
      expect(Array.isArray(recommendations)).toBe(true);
      
      // Should have personality-specific delivery
      recommendations.forEach(rec => {
        expect(rec.personalityDelivery.standard).toBeTruthy();
        expect(rec.personalityDelivery.jonny).toBeTruthy();
      });
    });

    it('should filter by deal stage', async () => {
      const context: SalesContext = {
        dealStage: 'proposal',
        aeId: 'test-ae'
      };

      const recommendations = await service.getContextualRecommendations(context);
      
      // All recommendations should be applicable to proposal stage or 'all'
      recommendations.forEach(rec => {
        expect(
          rec.applicableStages.includes('proposal') || 
          rec.applicableStages.includes('all')
        ).toBe(true);
      });
    });
  });

  describe('trackUsage', () => {
    it('should track GoLink usage and update metrics', async () => {
      const request: CreateGoLinkRequest = {
        shortName: 'usage-test',
        fullUrl: 'https://example.com/usage',
        description: 'Usage test link',
        category: 'technical',
        relevantContexts: ['demo']
      };

      await service.createGoLink(request, 'test-user');
      
      const context: SalesContext = {
        dealStage: 'demo',
        aeId: 'test-ae'
      };

      await service.trackUsage('usage-test', 'test-ae', context);
      
      const goLink = await service.getGoLink('usage-test');
      expect(goLink?.usageCount).toBe(1);
    });

    it('should throw error for non-existent GoLink', async () => {
      const context: SalesContext = { aeId: 'test-ae' };
      
      await expect(service.trackUsage('non-existent', 'test-ae', context))
        .rejects.toThrow('GoLink "non-existent" not found');
    });
  });

  describe('recordFeedback', () => {
    it('should record effectiveness feedback', async () => {
      const request: CreateGoLinkRequest = {
        shortName: 'feedback-test',
        fullUrl: 'https://example.com/feedback',
        description: 'Feedback test link',
        category: 'technical',
        relevantContexts: ['demo']
      };

      await service.createGoLink(request, 'test-user');
      
      const context: SalesContext = { aeId: 'test-ae' };
      await service.trackUsage('feedback-test', 'test-ae', context);
      
      await service.recordFeedback('feedback-test', 'test-ae', 'helpful', 'Very useful resource');
      
      // Should not throw error
      expect(true).toBe(true);
    });
  });

  describe('updateGoLink', () => {
    it('should update GoLink properties', async () => {
      const request: CreateGoLinkRequest = {
        shortName: 'update-test',
        fullUrl: 'https://example.com/original',
        description: 'Original description',
        category: 'technical',
        relevantContexts: ['demo']
      };

      await service.createGoLink(request, 'test-user');
      
      const updated = await service.updateGoLink('update-test', {
        description: 'Updated description',
        fullUrl: 'https://example.com/updated'
      });

      expect(updated.description).toBe('Updated description');
      expect(updated.fullUrl).toBe('https://example.com/updated');
    });

    it('should handle shortName updates', async () => {
      const request: CreateGoLinkRequest = {
        shortName: 'old-name',
        fullUrl: 'https://example.com/test',
        description: 'Test description',
        category: 'technical',
        relevantContexts: ['demo']
      };

      await service.createGoLink(request, 'test-user');
      
      await service.updateGoLink('old-name', { shortName: 'new-name' });
      
      const oldLink = await service.getGoLink('old-name');
      const newLink = await service.getGoLink('new-name');
      
      expect(oldLink).toBeNull();
      expect(newLink).toBeTruthy();
      expect(newLink?.shortName).toBe('new-name');
    });
  });

  describe('deleteGoLink', () => {
    it('should soft delete GoLink by setting inactive', async () => {
      const request: CreateGoLinkRequest = {
        shortName: 'delete-test',
        fullUrl: 'https://example.com/delete',
        description: 'Delete test',
        category: 'technical',
        relevantContexts: ['demo']
      };

      await service.createGoLink(request, 'test-user');
      
      const deleted = await service.deleteGoLink('delete-test');
      expect(deleted).toBe(true);
      
      const goLink = await service.getGoLink('delete-test');
      expect(goLink?.isActive).toBe(false);
    });

    it('should return false for non-existent GoLink', async () => {
      const deleted = await service.deleteGoLink('non-existent');
      expect(deleted).toBe(false);
    });
  });

  describe('getAnalytics', () => {
    it('should return comprehensive analytics', async () => {
      const analytics = await service.getAnalytics();
      
      expect(analytics).toHaveProperty('totalLinks');
      expect(analytics).toHaveProperty('totalUsage');
      expect(analytics).toHaveProperty('topPerformingLinks');
      expect(analytics).toHaveProperty('categoryBreakdown');
      expect(analytics).toHaveProperty('contextualEffectiveness');
      expect(analytics).toHaveProperty('userAdoption');
      
      expect(typeof analytics.totalLinks).toBe('number');
      expect(typeof analytics.totalUsage).toBe('number');
      expect(Array.isArray(analytics.topPerformingLinks)).toBe(true);
    });
  });
});