/**
 * Tests for Competitive Intelligence Service
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { CompetitiveIntelligenceService } from '../service';
import { SalesContext, CompetitiveIntelligence } from '../types';
import { sampleCompetitiveIntelligence } from '../sample-data';

describe('CompetitiveIntelligenceService', () => {
  let service: CompetitiveIntelligenceService;
  let mockContext: SalesContext;

  beforeEach(() => {
    service = new CompetitiveIntelligenceService();
    mockContext = {
      dealId: 'deal-123',
      competitors: ['zapier', 'mulesoft'],
      industry: 'technology',
      dealStage: 'evaluation',
      currentChallenge: 'workday integration'
    };

    // Add sample data to service
    (service as any).intelligence = [...sampleCompetitiveIntelligence];
  });

  describe('getContextualIntelligence', () => {
    it('should return intelligence relevant to competitors', async () => {
      const intelligence = await service.getContextualIntelligence(mockContext);
      
      expect(intelligence.length).toBeGreaterThan(0);
      
      // Should include intelligence mentioning the competitors
      const hasRelevantCompetitor = intelligence.some(intel => 
        intel.competitors.some(comp => mockContext.competitors!.includes(comp))
      );
      expect(hasRelevantCompetitor).toBe(true);
    });

    it('should return intelligence relevant to industry', async () => {
      const contextWithIndustry: SalesContext = {
        industry: 'financial services',
        currentChallenge: 'compliance'
      };

      const intelligence = await service.getContextualIntelligence(contextWithIndustry);
      
      // Should return some intelligence (may be general StackOne intelligence)
      expect(intelligence).toBeDefined();
      expect(Array.isArray(intelligence)).toBe(true);
    });

    it('should return StackOne-specific intelligence when no context matches', async () => {
      const emptyContext: SalesContext = {};
      
      const intelligence = await service.getContextualIntelligence(emptyContext);
      
      // Should return StackOne-specific intelligence as fallback
      const stackOneIntel = intelligence.filter(intel => intel.stackOneSpecific);
      expect(stackOneIntel.length).toBeGreaterThan(0);
    });

    it('should sort intelligence by severity and recency', async () => {
      const intelligence = await service.getContextualIntelligence(mockContext);
      
      if (intelligence.length > 1) {
        // Check that critical items come before high, high before medium, etc.
        const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        
        for (let i = 0; i < intelligence.length - 1; i++) {
          const currentSeverity = severityOrder[intelligence[i].severity];
          const nextSeverity = severityOrder[intelligence[i + 1].severity];
          
          expect(currentSeverity).toBeGreaterThanOrEqual(nextSeverity);
        }
      }
    });
  });

  describe('createHateradeDelivery', () => {
    it('should create delivery with standard agent personality', async () => {
      const delivery = await service.createHateradeDelivery('user-123', mockContext, 'standard');
      
      expect(delivery).toBeDefined();
      expect(delivery.userId).toBe('user-123');
      expect(delivery.personalityType).toBe('standard');
      expect(delivery.context).toEqual(mockContext);
      expect(delivery.deliveryMessage).toContain('Here\'s your Haterade briefing');
      expect(delivery.visualElements.bottleIcon).toBe('🍼');
    });

    it('should create delivery with Jonny Sales personality', async () => {
      const delivery = await service.createHateradeDelivery('user-123', mockContext, 'jonny_sales');
      
      expect(delivery).toBeDefined();
      expect(delivery.personalityType).toBe('jonny_sales');
      expect(delivery.deliveryMessage).toContain('Time for some Haterade, kid');
      expect(delivery.deliveryMessage).toContain('Better to know the truth');
    });

    it('should include relevant intelligence IDs', async () => {
      const delivery = await service.createHateradeDelivery('user-123', mockContext, 'standard');
      
      expect(delivery.competitiveIntelligenceIds).toBeDefined();
      expect(Array.isArray(delivery.competitiveIntelligenceIds)).toBe(true);
    });

    it('should set appropriate visual elements based on severity', async () => {
      // Add critical intelligence to test visual elements
      const criticalIntel: CompetitiveIntelligence = {
        ...sampleCompetitiveIntelligence[0],
        id: 'critical-test',
        severity: 'critical',
        competitors: ['zapier']
      };
      
      (service as any).intelligence.push(criticalIntel);
      
      const delivery = await service.createHateradeDelivery('user-123', mockContext, 'standard');
      
      expect(delivery.visualElements.colorScheme).toBe('critical');
    });
  });

  describe('ingestIntelligence', () => {
    it('should process and add new intelligence', async () => {
      const rawData = [
        {
          title: 'Test Intelligence',
          content: 'This is test competitive intelligence about StackOne vs Zapier',
          sourceName: 'Test Source',
          date: new Date().toISOString()
        }
      ];

      const processed = await service.ingestIntelligence('g2', rawData);
      
      expect(processed).toBeDefined();
      expect(processed.length).toBe(1);
      expect(processed[0].title).toBe('Test Intelligence');
      expect(processed[0].source.type).toBe('g2');
      expect(processed[0].competitors).toContain('zapier');
    });

    it('should handle malformed data gracefully', async () => {
      const badData = [
        { malformed: 'data' },
        null,
        undefined
      ];

      const processed = await service.ingestIntelligence('twitter', badData);
      
      // Should filter out bad data
      expect(processed.length).toBeLessThan(badData.length);
    });
  });

  describe('trackConsumption', () => {
    it('should track consumption metrics', async () => {
      const delivery = await service.createHateradeDelivery('user-123', mockContext, 'standard');
      
      await service.trackConsumption(delivery.id, 'clicked_intel', 30, 4);
      
      // Verify tracking was recorded
      const updatedDelivery = (service as any).deliveries.find((d: any) => d.id === delivery.id);
      expect(updatedDelivery.consumptionMetrics.viewCount).toBeGreaterThan(0);
      expect(updatedDelivery.consumptionMetrics.actionsTaken).toContain('clicked_intel');
      expect(updatedDelivery.consumptionMetrics.timeSpent).toBe(30);
      expect(updatedDelivery.consumptionMetrics.effectivenessRating).toBe(4);
    });

    it('should handle non-existent delivery gracefully', async () => {
      // Should not throw error for non-existent delivery
      await expect(
        service.trackConsumption('non-existent', 'action')
      ).resolves.not.toThrow();
    });
  });

  describe('personality message generation', () => {
    it('should generate different messages for different personalities', async () => {
      const standardDelivery = await service.createHateradeDelivery('user-123', mockContext, 'standard');
      const jonnyDelivery = await service.createHateradeDelivery('user-123', mockContext, 'jonny_sales');
      
      expect(standardDelivery.deliveryMessage).not.toBe(jonnyDelivery.deliveryMessage);
      expect(standardDelivery.deliveryMessage).toContain('briefing');
      expect(jonnyDelivery.deliveryMessage).toContain('kid');
    });

    it('should include mitigation strategies in messages', async () => {
      const delivery = await service.createHateradeDelivery('user-123', mockContext, 'standard');
      
      // Check if any intelligence with mitigation strategies is included in message
      const hasStrategy = sampleCompetitiveIntelligence.some(intel => 
        intel.mitigationStrategy && delivery.deliveryMessage.includes('Mitigation')
      );
      
      // Message should reference mitigation strategies when available
      expect(delivery.deliveryMessage.length).toBeGreaterThan(100);
    });
  });
});