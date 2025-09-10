/**
 * Performance Tests for Search and Recommendation Systems
 * Tests performance, scalability, and efficiency of core search functionality
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GlossaryService } from '../../lib/glossary/service';
import { SearchService } from '../../lib/glossary/search';
import { GoLinksService } from '../../lib/golinks/service';
import { CompetitiveIntelligenceService } from '../../lib/competitive-intelligence/service';
import { GamificationService } from '../../lib/gamification/service';

describe('Search and Recommendation Performance Tests', () => {
  let glossaryService: GlossaryService;
  let searchService: SearchService;
  let goLinksService: GoLinksService;
  let competitiveService: CompetitiveIntelligenceService;
  let gamificationService: GamificationService;

  beforeEach(() => {
    glossaryService = new GlossaryService();
    searchService = new SearchService();
    goLinksService = new GoLinksService();
    competitiveService = new CompetitiveIntelligenceService();
    gamificationService = new GamificationService();
  });

  describe('Glossary Search Performance', () => {
    it('should handle high-volume search queries efficiently', async () => {
      // Create a large dataset of terms
      const terms = [];
      for (let i = 0; i < 10000; i++) {
        terms.push({
          name: `test-term-${i}`,
          definition: `Definition for test term ${i} with various keywords and concepts`,
          category: `category-${i % 10}`,
          tags: [`tag-${i % 5}`, `tag-${i % 3}`, 'common-tag'],
          examples: [`Example usage for term ${i}`],
          relatedTerms: [`test-term-${(i + 1) % 1000}`, `test-term-${(i + 2) % 1000}`]
        });
      }

      // Bulk create terms
      const start = Date.now();
      await glossaryService.bulkCreateTerms(terms);
      const creationTime = Date.now() - start;
      
      expect(creationTime).toBeLessThan(30000); // Should complete within 30 seconds

      // Test search performance with various query types
      const searchQueries = [
        'test-term-1234',      // Exact match
        'test term',           // Partial match
        'definition',          // Content search
        'category-5',          // Category search
        'tag-2',              // Tag search
        'unified api',         // Real-world term
        'workday integration', // Multi-word search
        'xyz-nonexistent'      // No results
      ];

      const searchTimes = [];
      
      for (const query of searchQueries) {
        const searchStart = Date.now();
        const results = await glossaryService.searchTerms(query, {
          limit: 50,
          includeDefinitions: true,
          includeTags: true
        });
        const searchTime = Date.now() - searchStart;
        
        searchTimes.push(searchTime);
        
        // Each search should complete quickly
        expect(searchTime).toBeLessThan(500); // Under 500ms
        
        // Results should be relevant (except for nonexistent terms)
        if (query !== 'xyz-nonexistent') {
          expect(results.length).toBeGreaterThan(0);
        }
      }

      // Average search time should be reasonable
      const avgSearchTime = searchTimes.reduce((a, b) => a + b, 0) / searchTimes.length;
      expect(avgSearchTime).toBeLessThan(200); // Average under 200ms
    });

    it('should handle concurrent search requests efficiently', async () => {
      const concurrentQueries = 100;
      const queries = [];
      
      for (let i = 0; i < concurrentQueries; i++) {
        queries.push(`search-query-${i % 20}`); // Some overlap for cache testing
      }

      const start = Date.now();
      
      const searchPromises = queries.map(query => 
        glossaryService.searchTerms(query, { limit: 10 })
      );

      const results = await Promise.all(searchPromises);
      const totalTime = Date.now() - start;

      expect(results).toHaveLength(concurrentQueries);
      expect(totalTime).toBeLessThan(5000); // Should complete within 5 seconds

      // All results should be valid
      results.forEach(result => {
        expect(Array.isArray(result)).toBe(true);
      });

      // Performance should benefit from caching for repeated queries
      const avgTimePerQuery = totalTime / concurrentQueries;
      expect(avgTimePerQuery).toBeLessThan(100); // Under 100ms per query on average
    });

    it('should provide fast autocomplete suggestions', async () => {
      const partialQueries = [
        'uni',      // Should suggest 'unified'
        'work',     // Should suggest 'workday'
        'api',      // Should suggest API-related terms
        'inte',     // Should suggest 'integration'
        'rest',     // Should suggest 'REST API'
        'soap',     // Should suggest 'SOAP'
        'auth',     // Should suggest 'authentication'
        'sec',      // Should suggest 'security'
        'scal',     // Should suggest 'scalability'
        'perf'      // Should suggest 'performance'
      ];

      const autocompleteTimes = [];

      for (const partial of partialQueries) {
        const start = Date.now();
        const suggestions = await glossaryService.getAutocompleteSuggestions(partial, {
          limit: 10,
          minLength: 2
        });
        const time = Date.now() - start;

        autocompleteTimes.push(time);

        // Should be very fast
        expect(time).toBeLessThan(100); // Under 100ms
        
        // Should provide relevant suggestions
        expect(suggestions.length).toBeGreaterThan(0);
        expect(suggestions.length).toBeLessThanOrEqual(10);
        
        // Suggestions should start with or contain the partial query
        suggestions.forEach(suggestion => {
          const matchesPartial = 
            suggestion.toLowerCase().startsWith(partial.toLowerCase()) ||
            suggestion.toLowerCase().includes(partial.toLowerCase());
          expect(matchesPartial).toBe(true);
        });
      }

      // Average autocomplete time should be very fast
      const avgTime = autocompleteTimes.reduce((a, b) => a + b, 0) / autocompleteTimes.length;
      expect(avgTime).toBeLessThan(50); // Average under 50ms
    });

    it('should handle fuzzy search efficiently', async () => {
      const typoQueries = [
        { query: 'unifed api', expected: 'unified api' },
        { query: 'workdya', expected: 'workday' },
        { query: 'integraion', expected: 'integration' },
        { query: 'authentcation', expected: 'authentication' },
        { query: 'scalabilty', expected: 'scalability' },
        { query: 'performnce', expected: 'performance' },
        { query: 'competitve', expected: 'competitive' },
        { query: 'intellgence', expected: 'intelligence' }
      ];

      for (const { query, expected } of typoQueries) {
        const start = Date.now();
        const results = await glossaryService.searchTerms(query, {
          fuzzySearch: true,
          fuzzyThreshold: 0.8
        });
        const time = Date.now() - start;

        expect(time).toBeLessThan(300); // Should handle fuzzy search quickly
        
        // Should find relevant results despite typos
        if (results.length > 0) {
          const hasExpected = results.some(result => 
            result.name.toLowerCase().includes(expected.toLowerCase()) ||
            result.definition.toLowerCase().includes(expected.toLowerCase())
          );
          expect(hasExpected).toBe(true);
        }
      }
    });
  });

  describe('GoLinks Recommendation Performance', () => {
    it('should provide contextual recommendations quickly', async () => {
      // Create a large set of GoLinks
      const goLinks = [];
      const categories = ['competitive', 'technical', 'process', 'objection_handling', 'demo_material'];
      const contexts = ['discovery', 'demo', 'proposal', 'negotiation', 'closing'];
      const competitors = ['MuleSoft', 'Zapier', 'Workato', 'direct integration'];

      for (let i = 0; i < 5000; i++) {
        goLinks.push({
          shortName: `link-${i}`,
          fullUrl: `https://internal.stackone.com/resource-${i}`,
          description: `Resource ${i} for various sales contexts`,
          category: categories[i % categories.length],
          relevantContexts: [contexts[i % contexts.length], 'all'],
          tags: [`tag-${i % 10}`, `resource-${i % 20}`],
          competitorRelevant: i % 4 === 0 ? competitors[i % competitors.length] : undefined
        });
      }

      // Bulk create GoLinks
      const creationStart = Date.now();
      await Promise.all(
        goLinks.map(link => goLinksService.createGoLink(link, 'test-user'))
      );
      const creationTime = Date.now() - creationStart;
      
      expect(creationTime).toBeLessThan(60000); // Should complete within 60 seconds

      // Test recommendation performance for various contexts
      const testContexts = [
        {
          dealStage: 'demo' as const,
          competitors: ['MuleSoft'],
          industry: 'enterprise',
          aeId: 'ae-perf-test'
        },
        {
          dealStage: 'proposal' as const,
          competitors: ['Zapier'],
          painPoints: ['pricing'],
          aeId: 'ae-perf-test'
        },
        {
          dealStage: 'negotiation' as const,
          competitors: ['Workato'],
          painPoints: ['integration complexity'],
          aeId: 'ae-perf-test'
        }
      ];

      const recommendationTimes = [];

      for (const context of testContexts) {
        const start = Date.now();
        const recommendations = await goLinksService.getContextualRecommendations(context);
        const time = Date.now() - start;

        recommendationTimes.push(time);

        // Should be fast
        expect(time).toBeLessThan(1000); // Under 1 second
        
        // Should provide relevant recommendations
        expect(recommendations.length).toBeGreaterThan(0);
        expect(recommendations.length).toBeLessThanOrEqual(20); // Reasonable limit
        
        // Recommendations should be contextually relevant
        recommendations.forEach(rec => {
          expect(rec.relevantContexts).toContain(context.dealStage);
        });
      }

      // Average recommendation time should be reasonable
      const avgTime = recommendationTimes.reduce((a, b) => a + b, 0) / recommendationTimes.length;
      expect(avgTime).toBeLessThan(500); // Average under 500ms
    });

    it('should handle high-volume concurrent recommendation requests', async () => {
      const concurrentRequests = 50;
      const contexts = [];

      for (let i = 0; i < concurrentRequests; i++) {
        contexts.push({
          dealStage: ['discovery', 'demo', 'proposal', 'negotiation'][i % 4] as const,
          competitors: [['MuleSoft'], ['Zapier'], ['Workato']][i % 3],
          aeId: `ae-concurrent-${i}`
        });
      }

      const start = Date.now();
      
      const recommendationPromises = contexts.map(context => 
        goLinksService.getContextualRecommendations(context)
      );

      const results = await Promise.all(recommendationPromises);
      const totalTime = Date.now() - start;

      expect(results).toHaveLength(concurrentRequests);
      expect(totalTime).toBeLessThan(10000); // Should complete within 10 seconds

      // All results should be valid
      results.forEach(result => {
        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBeGreaterThan(0);
      });

      const avgTimePerRequest = totalTime / concurrentRequests;
      expect(avgTimePerRequest).toBeLessThan(300); // Under 300ms per request on average
    });
  });

  describe('Competitive Intelligence Performance', () => {
    it('should provide competitive analysis quickly', async () => {
      const competitors = ['MuleSoft', 'Zapier', 'Workato', 'direct integration', 'custom solution'];
      const contexts = ['enterprise_integration', 'smb_automation', 'mid_market_efficiency'];
      const dealStages = ['discovery', 'demo', 'proposal', 'negotiation'];

      const analysisTimes = [];

      for (const competitor of competitors) {
        for (const context of contexts) {
          for (const dealStage of dealStages) {
            const start = Date.now();
            
            const analysis = await competitiveService.getCompetitiveAnalysis({
              competitor,
              context,
              dealStage: dealStage as any
            });
            
            const time = Date.now() - start;
            analysisTimes.push(time);

            // Should be reasonably fast
            expect(time).toBeLessThan(2000); // Under 2 seconds
            
            // Should provide comprehensive analysis
            expect(analysis.competitor).toBe(competitor);
            expect(analysis.strengths.length).toBeGreaterThan(0);
            expect(analysis.weaknesses.length).toBeGreaterThan(0);
            expect(analysis.positioning.length).toBeGreaterThan(0);
          }
        }
      }

      // Average analysis time should be reasonable
      const avgTime = analysisTimes.reduce((a, b) => a + b, 0) / analysisTimes.length;
      expect(avgTime).toBeLessThan(1000); // Average under 1 second
    });

    it('should handle Haterade intelligence requests efficiently', async () => {
      const competitors = ['MuleSoft', 'Zapier', 'Workato'];
      const hateradeTimes = [];

      for (const competitor of competitors) {
        const start = Date.now();
        
        const haterade = await competitiveService.getHateradeIntelligence(competitor);
        
        const time = Date.now() - start;
        hateradeTimes.push(time);

        // Should be fast
        expect(time).toBeLessThan(1500); // Under 1.5 seconds
        
        // Should provide unfiltered intelligence
        expect(haterade.competitor).toBe(competitor);
        expect(haterade.marketFeedback.negative.length).toBeGreaterThan(0);
        expect(haterade.marketFeedback.positive.length).toBeGreaterThan(0);
        expect(haterade.actionableInsights.length).toBeGreaterThan(0);
      }

      const avgTime = hateradeTimes.reduce((a, b) => a + b, 0) / hateradeTimes.length;
      expect(avgTime).toBeLessThan(800); // Average under 800ms
    });
  });

  describe('Gamification Analytics Performance', () => {
    it('should handle large-scale user analytics efficiently', async () => {
      const userCount = 1000;
      const users = [];

      // Create test users with various activity levels
      for (let i = 0; i < userCount; i++) {
        const userId = `perf-user-${i}`;
        users.push(userId);

        // Simulate different activity levels
        const activityCount = Math.floor(Math.random() * 100) + 10;
        
        for (let j = 0; j < activityCount; j++) {
          await gamificationService.recordLearningActivity(userId, {
            type: ['glossary_lookup', 'chop_session', 'objection_practice'][j % 3] as any,
            topic: `topic-${j % 10}`,
            timeSpent: Math.floor(Math.random() * 600) + 60,
            score: Math.random(),
            completed: true
          });
        }
      }

      // Test analytics performance
      const analyticsStart = Date.now();
      
      const analyticsPromises = users.slice(0, 100).map(userId => 
        gamificationService.getUserAnalytics(userId)
      );

      const analyticsResults = await Promise.all(analyticsPromises);
      const analyticsTime = Date.now() - analyticsStart;

      expect(analyticsResults).toHaveLength(100);
      expect(analyticsTime).toBeLessThan(10000); // Should complete within 10 seconds

      // Test leaderboard performance
      const leaderboardStart = Date.now();
      const leaderboard = await gamificationService.getTeamLeaderboard('enterprise', {
        limit: 50
      });
      const leaderboardTime = Date.now() - leaderboardStart;

      expect(leaderboardTime).toBeLessThan(2000); // Under 2 seconds
      expect(leaderboard.length).toBeGreaterThan(0);
      expect(leaderboard.length).toBeLessThanOrEqual(50);

      // Test knowledge gap analysis performance
      const gapAnalysisStart = Date.now();
      const gapAnalysisPromises = users.slice(0, 20).map(userId => 
        gamificationService.getKnowledgeGapAnalysis(userId)
      );
      const gapAnalysisResults = await Promise.all(gapAnalysisPromises);
      const gapAnalysisTime = Date.now() - gapAnalysisStart;

      expect(gapAnalysisTime).toBeLessThan(5000); // Under 5 seconds for 20 users
      expect(gapAnalysisResults).toHaveLength(20);

      gapAnalysisResults.forEach(analysis => {
        expect(analysis.strengths).toBeDefined();
        expect(analysis.improvementAreas).toBeDefined();
        expect(analysis.recommendations).toBeDefined();
      });
    });

    it('should provide real-time progress updates efficiently', async () => {
      const userId = 'real-time-user';
      const updateCount = 100;

      const start = Date.now();

      // Simulate rapid progress updates
      for (let i = 0; i < updateCount; i++) {
        await gamificationService.recordLearningActivity(userId, {
          type: 'glossary_lookup',
          topic: `rapid-topic-${i}`,
          timeSpent: 30,
          completed: true
        });

        // Every 10 updates, check progress
        if (i % 10 === 0) {
          const progress = await gamificationService.getUserProgress(userId);
          expect(progress.totalXP).toBeGreaterThan(0);
          expect(progress.recentActivities.length).toBeGreaterThan(0);
        }
      }

      const totalTime = Date.now() - start;
      expect(totalTime).toBeLessThan(15000); // Should complete within 15 seconds

      // Final progress check
      const finalProgress = await gamificationService.getUserProgress(userId);
      expect(finalProgress.recentActivities.length).toBe(updateCount);
    });
  });

  describe('Memory and Resource Usage', () => {
    it('should handle large datasets without memory leaks', async () => {
      const initialMemory = process.memoryUsage();

      // Perform intensive operations
      const operations = [
        () => glossaryService.searchTerms('test', { limit: 1000 }),
        () => goLinksService.getContextualRecommendations({
          dealStage: 'demo',
          aeId: 'memory-test'
        }),
        () => competitiveService.getCompetitiveAnalysis({
          competitor: 'MuleSoft',
          context: 'enterprise_integration',
          dealStage: 'demo'
        }),
        () => gamificationService.getUserAnalytics('memory-test-user')
      ];

      // Run operations multiple times
      for (let i = 0; i < 50; i++) {
        const operation = operations[i % operations.length];
        await operation();

        // Force garbage collection periodically
        if (i % 10 === 0 && global.gc) {
          global.gc();
        }
      }

      const finalMemory = process.memoryUsage();
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;

      // Memory increase should be reasonable (less than 100MB)
      expect(memoryIncrease).toBeLessThan(100 * 1024 * 1024);
    });

    it('should clean up resources properly', async () => {
      const resourceIntensiveOperations = [];

      // Create many concurrent operations
      for (let i = 0; i < 100; i++) {
        resourceIntensiveOperations.push(
          glossaryService.searchTerms(`concurrent-${i}`, { limit: 100 })
        );
      }

      const start = Date.now();
      const results = await Promise.all(resourceIntensiveOperations);
      const duration = Date.now() - start;

      expect(results).toHaveLength(100);
      expect(duration).toBeLessThan(10000); // Should complete within 10 seconds

      // All operations should complete successfully
      results.forEach(result => {
        expect(Array.isArray(result)).toBe(true);
      });
    });
  });

  describe('Caching and Optimization', () => {
    it('should benefit from caching for repeated queries', async () => {
      const query = 'unified api integration';

      // First query (cold cache)
      const coldStart = Date.now();
      const coldResult = await glossaryService.searchTerms(query);
      const coldTime = Date.now() - coldStart;

      // Second query (warm cache)
      const warmStart = Date.now();
      const warmResult = await glossaryService.searchTerms(query);
      const warmTime = Date.now() - warmStart;

      // Third query (hot cache)
      const hotStart = Date.now();
      const hotResult = await glossaryService.searchTerms(query);
      const hotTime = Date.now() - hotStart;

      // Results should be identical
      expect(warmResult).toEqual(coldResult);
      expect(hotResult).toEqual(coldResult);

      // Cached queries should be faster
      expect(warmTime).toBeLessThanOrEqual(coldTime);
      expect(hotTime).toBeLessThanOrEqual(warmTime);

      // Hot cache should be very fast
      expect(hotTime).toBeLessThan(50); // Under 50ms
    });

    it('should optimize database queries efficiently', async () => {
      const complexQueries = [
        { query: 'workday integration', filters: { category: 'technical' } },
        { query: 'competitive analysis', filters: { tags: ['mulesoft'] } },
        { query: 'api authentication', filters: { category: 'security' } },
        { query: 'unified api benefits', filters: { tags: ['benefits', 'roi'] } }
      ];

      const queryTimes = [];

      for (const { query, filters } of complexQueries) {
        const start = Date.now();
        
        const results = await glossaryService.searchTerms(query, {
          ...filters,
          limit: 50,
          includeDefinitions: true,
          includeRelated: true
        });
        
        const time = Date.now() - start;
        queryTimes.push(time);

        // Complex queries should still be reasonably fast
        expect(time).toBeLessThan(1000); // Under 1 second
        expect(results.length).toBeGreaterThanOrEqual(0);
      }

      // Average query time should be acceptable
      const avgTime = queryTimes.reduce((a, b) => a + b, 0) / queryTimes.length;
      expect(avgTime).toBeLessThan(500); // Average under 500ms
    });
  });
});