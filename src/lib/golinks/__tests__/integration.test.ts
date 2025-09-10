/**
 * GoLinks Integration Tests
 * 
 * Tests the integration between GoLinks service and other system components
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { GoLinksService } from '../service';
import { SalesContext } from '../types';

describe('GoLinks Integration', () => {
  let service: GoLinksService;

  beforeEach(() => {
    service = new GoLinksService();
  });

  describe('StackOne-specific scenarios', () => {
    it('should provide Workday-specific resources for HRIS deals', async () => {
      const context: SalesContext = {
        dealStage: 'demo',
        industry: 'enterprise',
        competitors: ['workday'],
        painPoints: ['integration complexity', 'authentication'],
        currentActivity: 'demo',
        aeId: 'ae-001'
      };

      const recommendations = await service.getContextualRecommendations(context);
      
      // Should include Workday-specific content
      const workdayContent = recommendations.find(rec => 
        rec.title.toLowerCase().includes('workday') ||
        rec.description.toLowerCase().includes('workday')
      );
      
      expect(workdayContent).toBeTruthy();
      expect(workdayContent?.competitorRelevant).toBe('workday');
    });

    it('should provide Zapier competitive content for automation deals', async () => {
      const context: SalesContext = {
        dealStage: 'proposal',
        competitors: ['zapier'],
        painPoints: ['enterprise security', 'scalability'],
        currentActivity: 'proposal',
        aeId: 'ae-002'
      };

      const goLinks = await service.searchGoLinks({ context });
      
      // Should include Zapier competitive content
      const zapierContent = goLinks.find(link => 
        link.shortName.includes('zapier') ||
        link.description.toLowerCase().includes('zapier')
      );
      
      expect(zapierContent).toBeTruthy();
      expect(zapierContent?.category).toBe('competitive');
    });

    it('should track usage patterns for ROI measurement', async () => {
      const context: SalesContext = {
        dealStage: 'negotiation',
        aeId: 'ae-003'
      };

      // Simulate multiple usage events
      await service.trackUsage('roi-calculator', 'ae-003', context);
      await service.trackUsage('workday-battle-card', 'ae-003', context);
      
      // Record feedback
      await service.recordFeedback('roi-calculator', 'ae-003', 'helpful', 'Helped close the deal');
      
      const analytics = await service.getAnalytics();
      
      expect(analytics.totalUsage).toBeGreaterThan(0);
      expect(analytics.userAdoption.activeUsers).toBeGreaterThan(0);
    });
  });

  describe('Contextual intelligence scenarios', () => {
    it('should adapt recommendations based on deal stage progression', async () => {
      const aeId = 'ae-004';
      
      // Early stage context
      const prospectingContext: SalesContext = {
        dealStage: 'prospecting',
        currentActivity: 'prospecting',
        aeId
      };
      
      const prospectingRecs = await service.getContextualRecommendations(prospectingContext);
      
      // Later stage context
      const proposalContext: SalesContext = {
        dealStage: 'proposal',
        currentActivity: 'proposal',
        aeId
      };
      
      const proposalRecs = await service.getContextualRecommendations(proposalContext);
      
      // Should have different recommendations for different stages
      expect(prospectingRecs).not.toEqual(proposalRecs);
      
      // Proposal stage should include ROI and technical content
      const roiContent = proposalRecs.find(rec => 
        rec.title.toLowerCase().includes('roi') ||
        rec.type === 'technical_doc'
      );
      
      expect(roiContent).toBeTruthy();
    });

    it('should provide personality-specific delivery for all recommendations', async () => {
      const context: SalesContext = {
        dealStage: 'demo',
        competitors: ['workday'],
        aeId: 'ae-005'
      };

      const recommendations = await service.getContextualRecommendations(context);
      
      recommendations.forEach(rec => {
        expect(rec.personalityDelivery.standard).toBeTruthy();
        expect(rec.personalityDelivery.jonny).toBeTruthy();
        
        // Jonny's delivery should be more casual/direct
        expect(rec.personalityDelivery.jonny.length).toBeGreaterThan(0);
        expect(rec.personalityDelivery.standard.length).toBeGreaterThan(0);
        
        // Jonny should have more personality in his delivery
        const jonnyHasPersonality = 
          rec.personalityDelivery.jonny.includes('Look,') ||
          rec.personalityDelivery.jonny.includes('Here\'s') ||
          rec.personalityDelivery.jonny.includes('kid') ||
          rec.personalityDelivery.jonny.toLowerCase().includes('hell') ||
          rec.personalityDelivery.jonny.toLowerCase().includes('don\'t lie');
        
        expect(jonnyHasPersonality).toBe(true);
      });
    });
  });

  describe('Resource effectiveness tracking', () => {
    it('should correlate resource usage with deal outcomes', async () => {
      const context: SalesContext = {
        dealStage: 'negotiation',
        aeId: 'ae-006'
      };

      // Track successful resource usage
      await service.trackUsage('roi-calculator', 'ae-006', context);
      await service.recordFeedback('roi-calculator', 'ae-006', 'helpful', 'Helped justify the investment');
      
      await service.trackUsage('workday-battle-card', 'ae-006', context);
      await service.recordFeedback('workday-battle-card', 'ae-006', 'helpful', 'Overcame technical objections');
      
      const analytics = await service.getAnalytics();
      
      // Should show positive effectiveness scores
      const topPerforming = analytics.topPerformingLinks.find(link => 
        link.goLink.shortName === 'roi-calculator'
      );
      
      expect(topPerforming).toBeTruthy();
      expect(topPerforming?.effectivenessScore).toBeGreaterThan(0.5);
    });

    it('should identify underperforming resources', async () => {
      const context: SalesContext = {
        dealStage: 'demo',
        aeId: 'ae-007'
      };

      // Create a test link and mark it as not helpful
      await service.createGoLink({
        shortName: 'underperforming-test',
        fullUrl: 'https://example.com/bad',
        description: 'Test underperforming resource',
        category: 'technical',
        relevantContexts: ['demo']
      }, 'test-user');

      await service.trackUsage('underperforming-test', 'ae-007', context);
      await service.recordFeedback('underperforming-test', 'ae-007', 'not_helpful', 'Outdated information');
      
      const analytics = await service.getAnalytics();
      
      // Should be able to identify low-performing content
      const underperforming = analytics.topPerformingLinks.find(link => 
        link.goLink.shortName === 'underperforming-test'
      );
      
      if (underperforming) {
        expect(underperforming.effectivenessScore).toBeLessThan(0.5);
      }
    });
  });

  describe('Smart navigation scenarios', () => {
    it('should create contextual go/ links for common workflows', async () => {
      // Test creating links for common sales workflows
      const demoPrep = await service.createGoLink({
        shortName: 'demo-prep-checklist',
        fullUrl: 'https://internal.stackone.com/demo/prep-checklist',
        description: 'Pre-demo preparation checklist and talking points',
        category: 'process',
        relevantContexts: ['demo', 'prospecting', 'all'],
        tags: ['demo', 'preparation', 'checklist']
      }, 'sales-ops');

      expect(demoPrep.shortName).toBe('demo-prep-checklist');
      expect(demoPrep.category).toBe('process');
      
      // Should be discoverable in demo contexts
      const demoContext: SalesContext = {
        currentActivity: 'demo',
        aeId: 'ae-008'
      };
      
      const demoLinks = await service.searchGoLinks({ context: demoContext });
      const foundLink = demoLinks.find(link => link.shortName === 'demo-prep-checklist');
      
      expect(foundLink).toBeTruthy();
    });

    it('should support team-specific resource collections', async () => {
      // Create team-specific resources
      await service.createGoLink({
        shortName: 'enterprise-team-resources',
        fullUrl: 'https://internal.stackone.com/teams/enterprise/resources',
        description: 'Enterprise team specific resources and processes',
        category: 'process',
        relevantContexts: ['enterprise', 'all'],
        tags: ['enterprise', 'team', 'resources']
      }, 'enterprise-manager');

      const enterpriseContext: SalesContext = {
        industry: 'enterprise',
        aeId: 'enterprise-ae-001'
      };

      const enterpriseLinks = await service.searchGoLinks({ context: enterpriseContext });
      const teamResource = enterpriseLinks.find(link => 
        link.shortName === 'enterprise-team-resources'
      );

      expect(teamResource).toBeTruthy();
      expect(teamResource?.relevantContexts).toContain('enterprise');
    });
  });
});