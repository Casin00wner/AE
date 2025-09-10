/**
 * Comprehensive GoLinks Integration Tests
 * Tests all aspects of GoLinks integration including performance, analytics, and real-world usage
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GoLinksService } from '../service';
import { SalesContext, GoLink, GoLinkAnalytics } from '../types';

describe('Comprehensive GoLinks Integration', () => {
  let service: GoLinksService;

  beforeEach(() => {
    service = new GoLinksService();
    vi.clearAllMocks();
  });

  describe('Contextual Resource Discovery', () => {
    it('should provide relevant resources for different sales stages', async () => {
      const salesStages = ['prospecting', 'discovery', 'demo', 'proposal', 'negotiation', 'closing'];

      for (const stage of salesStages) {
        const context: SalesContext = {
          dealStage: stage,
          currentActivity: stage,
          aeId: 'ae-test'
        };

        const recommendations = await service.getContextualRecommendations(context);

        expect(recommendations.length).toBeGreaterThan(0);
        
        // Each recommendation should be relevant to the stage
        recommendations.forEach(rec => {
          expect(rec.relevantContexts).toContain(stage);
          expect(rec.personalityDelivery.standard).toBeTruthy();
          expect(rec.personalityDelivery.jonny).toBeTruthy();
        });

        // Stage-specific validations
        if (stage === 'demo') {
          const demoContent = recommendations.find(rec => 
            rec.title.toLowerCase().includes('demo') ||
            rec.type === 'demo_material'
          );
          expect(demoContent).toBeTruthy();
        }

        if (stage === 'proposal') {
          const proposalContent = recommendations.find(rec => 
            rec.title.toLowerCase().includes('roi') ||
            rec.title.toLowerCase().includes('proposal') ||
            rec.type === 'roi_calculator'
          );
          expect(proposalContent).toBeTruthy();
        }
      }
    });

    it('should adapt recommendations based on competitor context', async () => {
      const competitors = ['MuleSoft', 'Zapier', 'Workato', 'direct integration'];

      for (const competitor of competitors) {
        const context: SalesContext = {
          dealStage: 'demo',
          competitors: [competitor],
          aeId: 'ae-competitive'
        };

        const recommendations = await service.getContextualRecommendations(context);
        
        // Should include competitor-specific content
        const competitiveContent = recommendations.find(rec => 
          rec.competitorRelevant === competitor ||
          rec.title.toLowerCase().includes(competitor.toLowerCase()) ||
          rec.description.toLowerCase().includes(competitor.toLowerCase())
        );

        expect(competitiveContent).toBeTruthy();
        expect(competitiveContent?.category).toBe('competitive');
      }
    });

    it('should provide industry-specific resources', async () => {
      const industries = ['fintech', 'healthcare', 'manufacturing', 'enterprise'];

      for (const industry of industries) {
        const context: SalesContext = {
          dealStage: 'discovery',
          industry,
          aeId: 'ae-industry'
        };

        const recommendations = await service.getContextualRecommendations(context);
        
        // Should include industry-relevant content
        const industryContent = recommendations.find(rec => 
          rec.industryRelevant?.includes(industry) ||
          rec.title.toLowerCase().includes(industry) ||
          rec.description.toLowerCase().includes(industry)
        );

        if (industry === 'healthcare' || industry === 'fintech') {
          // These industries should have specific compliance/security content
          expect(industryContent).toBeTruthy();
        }
      }
    });
  });

  describe('GoLink Management and Search', () => {
    it('should create and manage go/ links effectively', async () => {
      const testLink: Omit<GoLink, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'> = {
        shortName: 'test-battle-card',
        fullUrl: 'https://internal.stackone.com/competitive/mulesoft-battle-card',
        description: 'Comprehensive battle card for competing against MuleSoft',
        category: 'competitive',
        relevantContexts: ['demo', 'proposal', 'negotiation'],
        tags: ['mulesoft', 'competitive', 'battle-card'],
        competitorRelevant: 'MuleSoft',
        industryRelevant: ['enterprise', 'fintech']
      };

      const createdLink = await service.createGoLink(testLink, 'sales-ops');

      expect(createdLink.shortName).toBe('test-battle-card');
      expect(createdLink.category).toBe('competitive');
      expect(createdLink.createdBy).toBe('sales-ops');
      expect(createdLink.id).toBeTruthy();

      // Should be discoverable via search
      const searchResults = await service.searchGoLinks({
        query: 'mulesoft',
        category: 'competitive'
      });

      const foundLink = searchResults.find(link => link.id === createdLink.id);
      expect(foundLink).toBeTruthy();
    });

    it('should handle bulk link creation for team resources', async () => {
      const teamLinks = [
        {
          shortName: 'enterprise-onboarding',
          fullUrl: 'https://internal.stackone.com/teams/enterprise/onboarding',
          description: 'Enterprise team onboarding checklist',
          category: 'process' as const,
          relevantContexts: ['onboarding', 'all'],
          tags: ['enterprise', 'onboarding', 'process']
        },
        {
          shortName: 'smb-playbook',
          fullUrl: 'https://internal.stackone.com/teams/smb/playbook',
          description: 'SMB sales playbook and tactics',
          category: 'process' as const,
          relevantContexts: ['prospecting', 'discovery', 'all'],
          tags: ['smb', 'playbook', 'sales']
        },
        {
          shortName: 'technical-objections',
          fullUrl: 'https://internal.stackone.com/objections/technical',
          description: 'Common technical objections and responses',
          category: 'objection_handling' as const,
          relevantContexts: ['demo', 'proposal', 'negotiation'],
          tags: ['technical', 'objections', 'responses']
        }
      ];

      const createdLinks = await Promise.all(
        teamLinks.map(link => service.createGoLink(link, 'team-lead'))
      );

      expect(createdLinks).toHaveLength(3);
      
      // All should be searchable
      const allLinks = await service.searchGoLinks({});
      const createdIds = createdLinks.map(link => link.id);
      
      createdIds.forEach(id => {
        const found = allLinks.find(link => link.id === id);
        expect(found).toBeTruthy();
      });
    });

    it('should provide advanced search capabilities', async () => {
      // Search by multiple criteria
      const searchResults = await service.searchGoLinks({
        query: 'workday',
        category: 'competitive',
        tags: ['integration'],
        context: {
          dealStage: 'demo',
          competitors: ['workday'],
          aeId: 'ae-search'
        }
      });

      searchResults.forEach(result => {
        const matchesQuery = 
          result.shortName.toLowerCase().includes('workday') ||
          result.description.toLowerCase().includes('workday') ||
          result.tags.some(tag => tag.toLowerCase().includes('workday'));
        
        expect(matchesQuery).toBe(true);
      });
    });
  });

  describe('Usage Analytics and Tracking', () => {
    it('should track usage patterns comprehensively', async () => {
      const testContext: SalesContext = {
        dealStage: 'demo',
        competitors: ['MuleSoft'],
        aeId: 'ae-analytics'
      };

      // Simulate usage events
      const usageEvents = [
        { linkId: 'mulesoft-battle-card', aeId: 'ae-analytics', context: testContext },
        { linkId: 'roi-calculator', aeId: 'ae-analytics', context: testContext },
        { linkId: 'demo-checklist', aeId: 'ae-analytics', context: testContext },
        { linkId: 'mulesoft-battle-card', aeId: 'ae-other', context: testContext }
      ];

      for (const event of usageEvents) {
        await service.trackUsage(event.linkId, event.aeId, event.context);
      }

      const analytics = await service.getAnalytics();

      expect(analytics.totalUsage).toBeGreaterThanOrEqual(4);
      expect(analytics.userAdoption.activeUsers).toBeGreaterThanOrEqual(2);
      expect(analytics.topPerformingLinks.length).toBeGreaterThan(0);

      // Most used link should be mulesoft-battle-card (used twice)
      const topLink = analytics.topPerformingLinks[0];
      expect(topLink.goLink.shortName).toBe('mulesoft-battle-card');
      expect(topLink.usageCount).toBe(2);
    });

    it('should correlate usage with deal outcomes', async () => {
      const successfulDealContext: SalesContext = {
        dealStage: 'closing',
        aeId: 'ae-winner',
        dealOutcome: 'won'
      };

      const lostDealContext: SalesContext = {
        dealStage: 'negotiation',
        aeId: 'ae-loser',
        dealOutcome: 'lost'
      };

      // Track usage for successful deal
      await service.trackUsage('roi-calculator', 'ae-winner', successfulDealContext);
      await service.recordFeedback('roi-calculator', 'ae-winner', 'helpful', 'Helped close the deal');

      // Track usage for lost deal
      await service.trackUsage('outdated-content', 'ae-loser', lostDealContext);
      await service.recordFeedback('outdated-content', 'ae-loser', 'not_helpful', 'Information was outdated');

      const analytics = await service.getAnalytics();

      // ROI calculator should have high effectiveness
      const roiCalc = analytics.topPerformingLinks.find(link => 
        link.goLink.shortName === 'roi-calculator'
      );
      expect(roiCalc?.effectivenessScore).toBeGreaterThan(0.7);

      // Outdated content should have low effectiveness
      const outdatedContent = analytics.topPerformingLinks.find(link => 
        link.goLink.shortName === 'outdated-content'
      );
      if (outdatedContent) {
        expect(outdatedContent.effectivenessScore).toBeLessThan(0.5);
      }
    });

    it('should provide usage insights by context', async () => {
      const contexts = [
        { dealStage: 'demo' as const, aeId: 'ae-demo' },
        { dealStage: 'proposal' as const, aeId: 'ae-proposal' },
        { dealStage: 'negotiation' as const, aeId: 'ae-negotiation' }
      ];

      // Track different usage patterns by stage
      for (const context of contexts) {
        await service.trackUsage(`${context.dealStage}-content`, context.aeId, context);
      }

      const analytics = await service.getAnalytics();

      // Should show usage distribution across stages
      expect(analytics.usageByContext).toBeDefined();
      expect(Object.keys(analytics.usageByContext).length).toBeGreaterThan(0);
    });
  });

  describe('Personality-Specific Delivery', () => {
    it('should provide distinct personality voices for all recommendations', async () => {
      const context: SalesContext = {
        dealStage: 'demo',
        competitors: ['Zapier'],
        aeId: 'ae-personality'
      };

      const recommendations = await service.getContextualRecommendations(context);

      recommendations.forEach(rec => {
        // Standard delivery should be professional
        expect(rec.personalityDelivery.standard).toMatch(
          /recommend|suggest|consider|helpful|provides|enables/i
        );

        // Jonny delivery should be more casual and direct
        expect(rec.personalityDelivery.jonny).toMatch(
          /look|here's|grab|check out|this'll|you'll want/i
        );

        // Jonny should be more conversational
        const jonnyWords = rec.personalityDelivery.jonny.toLowerCase();
        const hasJonnyStyle = 
          jonnyWords.includes('look,') ||
          jonnyWords.includes('here\'s') ||
          jonnyWords.includes('grab this') ||
          jonnyWords.includes('you\'ll want') ||
          jonnyWords.includes('this\'ll');

        expect(hasJonnyStyle).toBe(true);
      });
    });

    it('should adapt personality delivery based on context', async () => {
      const competitiveContext: SalesContext = {
        dealStage: 'demo',
        competitors: ['MuleSoft'],
        painPoints: ['integration complexity'],
        aeId: 'ae-competitive'
      };

      const recommendations = await service.getContextualRecommendations(competitiveContext);
      
      const competitiveRec = recommendations.find(rec => rec.category === 'competitive');
      
      if (competitiveRec) {
        // Jonny should be more aggressive/confident in competitive situations
        const jonnyDelivery = competitiveRec.personalityDelivery.jonny.toLowerCase();
        
        const hasCompetitiveEdge = 
          jonnyDelivery.includes('crush') ||
          jonnyDelivery.includes('destroy') ||
          jonnyDelivery.includes('beat') ||
          jonnyDelivery.includes('win') ||
          jonnyDelivery.includes('dominate');

        expect(hasCompetitiveEdge).toBe(true);
      }
    });
  });

  describe('Performance and Scalability', () => {
    it('should handle high-volume concurrent requests', async () => {
      const concurrentRequests = 50;
      const requests = [];

      for (let i = 0; i < concurrentRequests; i++) {
        const context: SalesContext = {
          dealStage: 'demo',
          aeId: `ae-concurrent-${i}`
        };
        requests.push(service.getContextualRecommendations(context));
      }

      const start = Date.now();
      const results = await Promise.all(requests);
      const duration = Date.now() - start;

      expect(results).toHaveLength(concurrentRequests);
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds

      // All results should be valid
      results.forEach(result => {
        expect(result.length).toBeGreaterThan(0);
      });
    });

    it('should implement efficient caching for repeated queries', async () => {
      const context: SalesContext = {
        dealStage: 'demo',
        competitors: ['MuleSoft'],
        aeId: 'ae-cache'
      };

      // Make multiple identical requests
      const start = Date.now();
      
      const results = await Promise.all([
        service.getContextualRecommendations(context),
        service.getContextualRecommendations(context),
        service.getContextualRecommendations(context)
      ]);

      const duration = Date.now() - start;

      // Should be fast due to caching
      expect(duration).toBeLessThan(1000);
      
      // Results should be identical
      expect(results[0]).toEqual(results[1]);
      expect(results[1]).toEqual(results[2]);
    });

    it('should handle large datasets efficiently', async () => {
      // Create a large number of test links
      const largeDataset = [];
      for (let i = 0; i < 1000; i++) {
        largeDataset.push({
          shortName: `test-link-${i}`,
          fullUrl: `https://example.com/link-${i}`,
          description: `Test link number ${i}`,
          category: 'technical' as const,
          relevantContexts: ['demo', 'all'],
          tags: [`tag-${i % 10}`, 'test']
        });
      }

      // Create links in batches
      const batchSize = 100;
      for (let i = 0; i < largeDataset.length; i += batchSize) {
        const batch = largeDataset.slice(i, i + batchSize);
        await Promise.all(
          batch.map(link => service.createGoLink(link, 'test-user'))
        );
      }

      // Search should still be fast
      const start = Date.now();
      const searchResults = await service.searchGoLinks({
        query: 'test',
        category: 'technical'
      });
      const duration = Date.now() - start;

      expect(searchResults.length).toBeGreaterThan(0);
      expect(duration).toBeLessThan(2000); // Should complete within 2 seconds
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle invalid contexts gracefully', async () => {
      const invalidContext = {} as SalesContext;

      const recommendations = await service.getContextualRecommendations(invalidContext);

      // Should return default recommendations
      expect(recommendations).toBeDefined();
      expect(recommendations.length).toBeGreaterThan(0);
    });

    it('should handle missing or broken links', async () => {
      // Create a link with invalid URL
      const brokenLink = await service.createGoLink({
        shortName: 'broken-link',
        fullUrl: 'https://invalid-domain-that-does-not-exist.com/broken',
        description: 'This link is broken',
        category: 'technical',
        relevantContexts: ['demo'],
        tags: ['broken', 'test']
      }, 'test-user');

      // Should still be retrievable
      const searchResults = await service.searchGoLinks({
        query: 'broken'
      });

      const foundLink = searchResults.find(link => link.id === brokenLink.id);
      expect(foundLink).toBeTruthy();

      // Usage tracking should still work
      await service.trackUsage('broken-link', 'ae-test', { dealStage: 'demo', aeId: 'ae-test' });
      
      const analytics = await service.getAnalytics();
      expect(analytics.totalUsage).toBeGreaterThan(0);
    });

    it('should validate link creation input', async () => {
      const invalidLinks = [
        {
          shortName: '', // Empty name
          fullUrl: 'https://example.com',
          description: 'Invalid link',
          category: 'technical' as const,
          relevantContexts: ['demo'],
          tags: ['invalid']
        },
        {
          shortName: 'invalid-url',
          fullUrl: 'not-a-url', // Invalid URL
          description: 'Invalid URL',
          category: 'technical' as const,
          relevantContexts: ['demo'],
          tags: ['invalid']
        }
      ];

      for (const invalidLink of invalidLinks) {
        await expect(
          service.createGoLink(invalidLink, 'test-user')
        ).rejects.toThrow();
      }
    });

    it('should handle feedback validation', async () => {
      const validFeedback = await service.recordFeedback(
        'test-link',
        'ae-test',
        'helpful',
        'This was very useful'
      );

      expect(validFeedback).toBe(true);

      // Invalid feedback type should be rejected
      await expect(
        service.recordFeedback('test-link', 'ae-test', 'invalid' as any, 'Invalid')
      ).rejects.toThrow();
    });
  });

  describe('Team Collaboration Features', () => {
    it('should support team-specific resource collections', async () => {
      const teams = ['enterprise', 'smb', 'mid-market'];

      for (const team of teams) {
        await service.createGoLink({
          shortName: `${team}-resources`,
          fullUrl: `https://internal.stackone.com/teams/${team}/resources`,
          description: `${team} team specific resources`,
          category: 'process',
          relevantContexts: [team, 'all'],
          tags: [team, 'team', 'resources'],
          teamRelevant: team
        }, `${team}-manager`);
      }

      // Each team should find their own resources
      for (const team of teams) {
        const context: SalesContext = {
          dealStage: 'discovery',
          team,
          aeId: `${team}-ae`
        };

        const recommendations = await service.getContextualRecommendations(context);
        
        const teamResource = recommendations.find(rec => 
          rec.teamRelevant === team
        );

        expect(teamResource).toBeTruthy();
      }
    });

    it('should enable resource sharing and collaboration', async () => {
      // Create a shared resource
      const sharedResource = await service.createGoLink({
        shortName: 'shared-best-practices',
        fullUrl: 'https://internal.stackone.com/shared/best-practices',
        description: 'Best practices shared across all teams',
        category: 'process',
        relevantContexts: ['all'],
        tags: ['shared', 'best-practices', 'collaboration'],
        isShared: true
      }, 'sales-ops');

      // Should be discoverable by all teams
      const teams = ['enterprise', 'smb', 'mid-market'];
      
      for (const team of teams) {
        const context: SalesContext = {
          dealStage: 'discovery',
          team,
          aeId: `${team}-ae`
        };

        const recommendations = await service.getContextualRecommendations(context);
        
        const sharedRec = recommendations.find(rec => 
          rec.id === sharedResource.id
        );

        expect(sharedRec).toBeTruthy();
      }
    });
  });
});