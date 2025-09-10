/**
 * Tests for Competitive Analytics Service
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { CompetitiveAnalyticsService } from '../analytics';
import { CompetitiveIntelligence } from '../types';
import { sampleCompetitiveIntelligence } from '../sample-data';

describe('CompetitiveAnalyticsService', () => {
  let service: CompetitiveAnalyticsService;
  let mockIntelligence: CompetitiveIntelligence[];

  beforeEach(() => {
    mockIntelligence = [...sampleCompetitiveIntelligence];
    service = new CompetitiveAnalyticsService(mockIntelligence);
  });

  describe('analyzeSentiment', () => {
    it('should analyze overall sentiment correctly', async () => {
      const analysis = await service.analyzeSentiment('30d');
      
      expect(analysis).toBeDefined();
      expect(analysis.overall).toBeDefined();
      expect(analysis.overall.positive).toBeGreaterThanOrEqual(0);
      expect(analysis.overall.negative).toBeGreaterThanOrEqual(0);
      expect(analysis.overall.neutral).toBeGreaterThanOrEqual(0);
      expect(analysis.overall.positive + analysis.overall.negative + analysis.overall.neutral).toBeCloseTo(100, 1);
      expect(analysis.overall.overallScore).toBeGreaterThanOrEqual(-1);
      expect(analysis.overall.overallScore).toBeLessThanOrEqual(1);
      expect(analysis.overall.totalMentions).toBe(mockIntelligence.length);
    });

    it('should analyze sentiment by category', async () => {
      const analysis = await service.analyzeSentiment('30d');
      
      expect(analysis.byCategory).toBeDefined();
      expect(Object.keys(analysis.byCategory).length).toBeGreaterThan(0);
      
      // Each category should have valid sentiment scores
      Object.values(analysis.byCategory).forEach(categoryScore => {
        expect(categoryScore.positive + categoryScore.negative + categoryScore.neutral).toBeCloseTo(100, 1);
        expect(categoryScore.overallScore).toBeGreaterThanOrEqual(-1);
        expect(categoryScore.overallScore).toBeLessThanOrEqual(1);
      });
    });

    it('should analyze sentiment by competitor', async () => {
      const analysis = await service.analyzeSentiment('30d');
      
      expect(analysis.byCompetitor).toBeDefined();
      
      // Should have entries for competitors mentioned in sample data
      const competitors = Object.keys(analysis.byCompetitor);
      expect(competitors).toContain('zapier');
      expect(competitors).toContain('mulesoft');
    });

    it('should analyze sentiment by source', async () => {
      const analysis = await service.analyzeSentiment('30d');
      
      expect(analysis.bySource).toBeDefined();
      
      // Should have entries for sources in sample data
      const sources = Object.keys(analysis.bySource);
      expect(sources.length).toBeGreaterThan(0);
    });

    it('should handle empty intelligence gracefully', async () => {
      const emptyService = new CompetitiveAnalyticsService([]);
      const analysis = await emptyService.analyzeSentiment('30d');
      
      expect(analysis.overall.totalMentions).toBe(0);
      expect(analysis.overall.overallScore).toBe(0);
      expect(analysis.overall.confidence).toBe(0);
    });
  });

  describe('detectTrends', () => {
    it('should identify trending topics', async () => {
      const trends = await service.detectTrends('30d');
      
      expect(trends).toBeDefined();
      expect(trends.trendingTopics).toBeDefined();
      expect(Array.isArray(trends.trendingTopics)).toBe(true);
      
      // Each trending topic should have required properties
      trends.trendingTopics.forEach(topic => {
        expect(topic.topic).toBeDefined();
        expect(topic.mentionCount).toBeGreaterThan(0);
        expect(topic.growthRate).toBeDefined();
        expect(topic.sentiment).toBeDefined();
        expect(Array.isArray(topic.keyPhrases)).toBe(true);
      });
    });

    it('should identify emerging concerns', async () => {
      const trends = await service.detectTrends('30d');
      
      expect(trends.emergingConcerns).toBeDefined();
      expect(Array.isArray(trends.emergingConcerns)).toBe(true);
      
      // Each concern should have required properties
      trends.emergingConcerns.forEach(concern => {
        expect(concern.concern).toBeDefined();
        expect(['low', 'medium', 'high', 'critical']).toContain(concern.severity);
        expect(concern.firstDetected).toBeInstanceOf(Date);
        expect(concern.growthRate).toBeGreaterThanOrEqual(0);
        expect(Array.isArray(concern.affectedCategories)).toBe(true);
        expect(Array.isArray(concern.recommendedActions)).toBe(true);
      });
    });

    it('should identify improving areas', async () => {
      const trends = await service.detectTrends('30d');
      
      expect(trends.improvingAreas).toBeDefined();
      expect(Array.isArray(trends.improvingAreas)).toBe(true);
      
      // Each improving area should have required properties
      trends.improvingAreas.forEach(area => {
        expect(area.area).toBeDefined();
        expect(area.improvementRate).toBeGreaterThan(0);
        expect(Array.isArray(area.positiveSignals)).toBe(true);
        expect(area.timeframe).toBeDefined();
        expect(Array.isArray(area.contributingFactors)).toBe(true);
      });
    });

    it('should analyze competitor movements', async () => {
      const trends = await service.detectTrends('30d');
      
      expect(trends.competitorMovements).toBeDefined();
      expect(Array.isArray(trends.competitorMovements)).toBe(true);
      
      // Each movement should have required properties
      trends.competitorMovements.forEach(movement => {
        expect(movement.competitor).toBeDefined();
        expect(['gaining', 'losing', 'stable']).toContain(movement.movement);
        expect(typeof movement.mentionTrend).toBe('number');
        expect(typeof movement.sentimentTrend).toBe('number');
        expect(Array.isArray(movement.keyFactors)).toBe(true);
      });
    });
  });

  describe('generateTrendAnalysis', () => {
    it('should generate comprehensive trend analysis', async () => {
      const analysis = await service.generateTrendAnalysis('30d');
      
      expect(analysis).toBeDefined();
      expect(analysis.id).toBeDefined();
      expect(analysis.topic).toBe('StackOne Market Intelligence');
      expect(analysis.timeframe).toBe('30d');
      expect(Array.isArray(analysis.sentimentTrend)).toBe(true);
      expect(Array.isArray(analysis.volumeTrend)).toBe(true);
      expect(Array.isArray(analysis.keyInsights)).toBe(true);
      expect(Array.isArray(analysis.actionableRecommendations)).toBe(true);
      expect(Array.isArray(analysis.competitorImpact)).toBe(true);
      expect(analysis.lastAnalyzed).toBeInstanceOf(Date);
    });

    it('should generate sentiment trend data', async () => {
      const analysis = await service.generateTrendAnalysis('30d');
      
      expect(analysis.sentimentTrend.length).toBeGreaterThan(0);
      
      analysis.sentimentTrend.forEach(point => {
        expect(point.date).toBeInstanceOf(Date);
        expect(point.positive).toBeGreaterThanOrEqual(0);
        expect(point.negative).toBeGreaterThanOrEqual(0);
        expect(point.neutral).toBeGreaterThanOrEqual(0);
        expect(point.overallScore).toBeGreaterThanOrEqual(-1);
        expect(point.overallScore).toBeLessThanOrEqual(1);
      });
    });

    it('should generate volume trend data', async () => {
      const analysis = await service.generateTrendAnalysis('30d');
      
      expect(analysis.volumeTrend.length).toBeGreaterThan(0);
      
      analysis.volumeTrend.forEach(point => {
        expect(point.date).toBeInstanceOf(Date);
        expect(point.mentionCount).toBeGreaterThanOrEqual(0);
        expect(point.sourceBreakdown).toBeDefined();
        expect(typeof point.sourceBreakdown).toBe('object');
      });
    });

    it('should generate actionable insights', async () => {
      const analysis = await service.generateTrendAnalysis('30d');
      
      expect(analysis.keyInsights.length).toBeGreaterThan(0);
      expect(analysis.actionableRecommendations.length).toBeGreaterThan(0);
      
      // Insights should be strings
      analysis.keyInsights.forEach(insight => {
        expect(typeof insight).toBe('string');
        expect(insight.length).toBeGreaterThan(0);
      });
      
      // Recommendations should be strings
      analysis.actionableRecommendations.forEach(rec => {
        expect(typeof rec).toBe('string');
        expect(rec.length).toBeGreaterThan(0);
      });
    });
  });

  describe('updateIntelligence', () => {
    it('should update intelligence data', () => {
      const newIntelligence: CompetitiveIntelligence[] = [
        {
          ...sampleCompetitiveIntelligence[0],
          id: 'new-intel',
          title: 'New Intelligence Item'
        }
      ];
      
      service.updateIntelligence(newIntelligence);
      
      // Verify the intelligence was updated
      expect((service as any).intelligence).toEqual(newIntelligence);
    });
  });

  describe('addIntelligence', () => {
    it('should add new intelligence to existing data', () => {
      const initialCount = (service as any).intelligence.length;
      
      const newIntelligence: CompetitiveIntelligence[] = [
        {
          ...sampleCompetitiveIntelligence[0],
          id: 'additional-intel',
          title: 'Additional Intelligence Item'
        }
      ];
      
      service.addIntelligence(newIntelligence);
      
      // Verify the intelligence was added
      expect((service as any).intelligence.length).toBe(initialCount + 1);
      expect((service as any).intelligence.some((intel: CompetitiveIntelligence) => 
        intel.id === 'additional-intel'
      )).toBe(true);
    });
  });

  describe('timeframe filtering', () => {
    it('should filter intelligence by timeframe', async () => {
      // Create intelligence with different dates
      const oldIntel: CompetitiveIntelligence = {
        ...sampleCompetitiveIntelligence[0],
        id: 'old-intel',
        dateCollected: new Date('2023-01-01')
      };
      
      const recentIntel: CompetitiveIntelligence = {
        ...sampleCompetitiveIntelligence[0],
        id: 'recent-intel',
        dateCollected: new Date()
      };
      
      service.updateIntelligence([oldIntel, recentIntel]);
      
      // Analyze with short timeframe
      const analysis = await service.analyzeSentiment('7d');
      
      // Should only include recent intelligence
      expect(analysis.overall.totalMentions).toBe(1);
    });
  });
});