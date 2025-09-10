import { describe, it, expect, beforeEach } from 'vitest';
import { PeerContentService } from '../service';
import { ContentSubmission } from '../types';

describe('PeerContentService Integration', () => {
  let service: PeerContentService;

  beforeEach(() => {
    service = new PeerContentService();
  });

  describe('Complete Content Lifecycle', () => {
    it('should handle complete content submission to approval workflow', async () => {
      // 1. Submit content
      const submission: ContentSubmission = {
        title: 'Handling Price Objections in Enterprise Deals',
        content: 'When prospects say our solution is too expensive, I always reframe the conversation around ROI. I ask them to calculate the cost of their current manual processes, including employee time, error rates, and missed opportunities. Then I show how our solution pays for itself in 3-6 months through automation and accuracy improvements.',
        type: 'objection_handling',
        category: 'closing',
        tags: ['pricing', 'roi', 'enterprise', 'objections'],
        situationContext: 'Large enterprise prospect (500+ employees) comparing us to cheaper alternatives',
        resultsAchieved: 'Moved from price objection to ROI discussion, closed $120K deal',
        applicableScenarios: ['enterprise', 'competitive_deals', 'price_sensitive']
      };

      const content = await service.submitContent('creator1', submission);
      expect(content.status).toBe('submitted');

      // 2. Vote on content
      await service.voteOnContent(content.id, 'user1', 'upvote');
      await service.voteOnContent(content.id, 'user2', 'upvote');
      await service.voteOnContent(content.id, 'user3', 'downvote');

      // 3. Review content
      await service.reviewContent(content.id, 'reviewer1', 5, 'Excellent ROI framing technique!');
      await service.reviewContent(content.id, 'reviewer2', 4, 'This approach worked for me too.');
      await service.reviewContent(content.id, 'reviewer3', 4, 'Good practical advice.');

      // 4. Verify approval
      const searchResults = await service.searchContent({});
      const approvedContent = searchResults.find(c => c.id === content.id);
      
      expect(approvedContent?.status).toBe('approved');
      expect(approvedContent?.votes).toHaveLength(3);
      expect(approvedContent?.reviews).toHaveLength(3);
      expect(approvedContent?.impactScore).toBeGreaterThan(0);

      // 5. Test recommendations
      const recommendations = await service.getRecommendations(
        'user4',
        'prospect thinks our pricing is too high for enterprise deal',
        'closing'
      );

      const relevantRec = recommendations.find(r => r.content.id === content.id);
      expect(relevantRec).toBeDefined();
      expect(relevantRec?.relevanceScore).toBeGreaterThan(0.5);
    });

    it('should handle creator progression and spotlight creation', async () => {
      // 1. Create multiple high-quality content pieces
      const submissions = [
        {
          title: 'Discovery Questions for Technical Buyers',
          content: 'When talking to CTOs, I focus on scalability and integration challenges...',
          type: 'tactical_tip' as const,
          category: 'discovery' as const,
          tags: ['technical', 'discovery', 'cto']
        },
        {
          title: 'Competitive Battle Card: StackOne vs MuleSoft',
          content: 'When competing against MuleSoft, emphasize our AI-native approach...',
          type: 'competitive_intel' as const,
          category: 'competitive' as const,
          tags: ['mulesoft', 'competitive', 'ai']
        },
        {
          title: 'Demo Flow for Workday Integration',
          content: 'Start with the authentication complexity, then show our unified approach...',
          type: 'process_hack' as const,
          category: 'demo' as const,
          tags: ['workday', 'demo', 'integration']
        }
      ];

      const createdContent = [];
      for (const submission of submissions) {
        const content = await service.submitContent('creator2', submission);
        
        // Approve each piece
        await service.reviewContent(content.id, 'reviewer1', 5, 'Excellent!');
        await service.reviewContent(content.id, 'reviewer2', 4, 'Very helpful!');
        await service.reviewContent(content.id, 'reviewer3', 5, 'Great insights!');
        
        createdContent.push(content);
      }

      // 2. Check creator progression
      const topCreators = await service.getTopCreators(5);
      const creator = topCreators.find(c => c.id === 'creator2');
      expect(creator).toBeDefined();
      expect(creator?.totalContributions).toBeGreaterThan(0);

      // 3. Create spotlight
      const spotlight = await service.createCloserSpotlight(
        'creator2',
        'March',
        2024,
        ['Exceeded quota by 180%', 'Highest win rate on team', 'Mentored 3 new AEs'],
        {
          quotaAttainment: 180,
          dealsClosed: 15,
          avgDealSize: 95000,
          winRate: 0.85
        },
        'This quarter I focused on really understanding each prospect\'s technical architecture before proposing solutions. The key was asking better discovery questions and positioning our AI capabilities as the differentiator.',
        ['Technical discovery deep-dives', 'AI-focused value propositions', 'Executive sponsor alignment'],
        'Don\'t just sell features - sell the future. Help prospects see how AI will transform their business, and position StackOne as the foundation that makes it possible.'
      );

      expect(spotlight).toBeDefined();
      expect(spotlight.featuredContent.length).toBeGreaterThan(0);
      expect(spotlight.spotlight.jonnyCommentary).toContain('Mike Rodriguez');

      // 4. Verify spotlight retrieval
      const retrievedSpotlight = await service.getCloserSpotlight('March', 2024);
      expect(retrievedSpotlight?.id).toBe(spotlight.id);
    });

    it('should provide comprehensive analytics', async () => {
      // Create diverse content
      const contentTypes = ['battle_story', 'tactical_tip', 'objection_handling'] as const;
      const categories = ['prospecting', 'discovery', 'closing'] as const;

      for (let i = 0; i < 6; i++) {
        const submission: ContentSubmission = {
          title: `Test Content ${i + 1}`,
          content: `This is test content number ${i + 1} with detailed information...`,
          type: contentTypes[i % contentTypes.length],
          category: categories[i % categories.length],
          tags: [`tag${i}`, 'test']
        };

        const content = await service.submitContent('creator1', submission);
        
        // Approve some content
        if (i % 2 === 0) {
          await service.reviewContent(content.id, 'reviewer1', 4, 'Good content');
          await service.reviewContent(content.id, 'reviewer2', 4, 'Helpful');
          await service.reviewContent(content.id, 'reviewer3', 5, 'Excellent');
        }
      }

      const analytics = await service.getContentAnalytics();

      expect(analytics.totalContent).toBeGreaterThan(6);
      expect(Object.keys(analytics.contentByType).length).toBeGreaterThan(0);
      expect(Object.keys(analytics.contentByCategory).length).toBeGreaterThan(0);
      expect(analytics.topContributors.length).toBeGreaterThan(0);
      expect(analytics.usageTrends.length).toBe(3);

      // Verify data consistency
      const totalByType = Object.values(analytics.contentByType).reduce((sum, count) => sum + count, 0);
      const totalByCategory = Object.values(analytics.contentByCategory).reduce((sum, count) => sum + count, 0);
      
      expect(totalByType).toBe(analytics.totalContent);
      expect(totalByCategory).toBe(analytics.totalContent);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle empty search results gracefully', async () => {
      const results = await service.searchContent({
        type: 'battle_story',
        minImpactScore: 10000 // Very high threshold
      });

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBe(0);
    });

    it('should handle recommendations for non-matching situations', async () => {
      const recommendations = await service.getRecommendations(
        'user1',
        'completely unrelated topic that has no matches',
        'prospecting'
      );

      expect(Array.isArray(recommendations)).toBe(true);
      // Should return empty array or very low relevance scores
      recommendations.forEach(rec => {
        expect(rec.relevanceScore).toBeLessThan(0.5);
      });
    });

    it('should handle voting on non-existent content', async () => {
      await expect(service.voteOnContent('nonexistent', 'user1', 'upvote'))
        .rejects.toThrow('Content not found');
    });

    it('should handle reviewing non-existent content', async () => {
      await expect(service.reviewContent('nonexistent', 'reviewer1', 5, 'Great!'))
        .rejects.toThrow('Content not found');
    });

    it('should handle spotlight for non-existent AE', async () => {
      await expect(service.createCloserSpotlight(
        'nonexistent',
        'April',
        2024,
        ['Achievement'],
        { quotaAttainment: 100, dealsClosed: 5, avgDealSize: 50000, winRate: 0.7 },
        'Story',
        ['Method'],
        'Advice'
      )).rejects.toThrow('AE not found');
    });

    it('should return null for non-existent spotlight', async () => {
      const spotlight = await service.getCloserSpotlight('December', 2025);
      expect(spotlight).toBeNull();
    });
  });

  describe('Performance and Scalability', () => {
    it('should handle large numbers of votes efficiently', async () => {
      const submission: ContentSubmission = {
        title: 'Performance Test Content',
        content: 'This content is for performance testing',
        type: 'tactical_tip',
        category: 'prospecting',
        tags: ['performance', 'test']
      };

      const content = await service.submitContent('creator1', submission);

      // Add many votes
      const startTime = Date.now();
      for (let i = 0; i < 100; i++) {
        await service.voteOnContent(content.id, `user${i}`, i % 2 === 0 ? 'upvote' : 'downvote');
      }
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(5000); // Should complete in under 5 seconds

      const searchResults = await service.searchContent({});
      const votedContent = searchResults.find(c => c.id === content.id);
      expect(votedContent?.votes).toHaveLength(100);
    });

    it('should limit recommendation results appropriately', async () => {
      const recommendations = await service.getRecommendations(
        'user1',
        'general sales advice',
        'prospecting'
      );

      expect(recommendations.length).toBeLessThanOrEqual(10);
    });
  });
});