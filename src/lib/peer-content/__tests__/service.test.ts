import { describe, it, expect, beforeEach } from 'vitest';
import { PeerContentService } from '../service';
import { ContentSubmission, ContentType, ContentCategory } from '../types';

describe('PeerContentService', () => {
  let service: PeerContentService;

  beforeEach(() => {
    service = new PeerContentService();
  });

  describe('Content Submission', () => {
    it('should submit content successfully', async () => {
      const submission: ContentSubmission = {
        title: 'Test Objection Handling',
        content: 'When prospects say they can build it themselves, I ask about maintenance costs.',
        type: 'objection_handling',
        category: 'technical',
        tags: ['workday', 'build_vs_buy'],
        situationContext: 'Enterprise prospect with strong engineering team',
        resultsAchieved: 'Moved to next stage, closed deal in 2 weeks',
        applicableScenarios: ['enterprise', 'technical_evaluation']
      };

      const result = await service.submitContent('creator1', submission);

      expect(result).toBeDefined();
      expect(result.title).toBe(submission.title);
      expect(result.content).toBe(submission.content);
      expect(result.type).toBe(submission.type);
      expect(result.status).toBe('submitted');
      expect(result.authorId).toBe('creator1');
      expect(result.votes).toHaveLength(0);
      expect(result.reviews).toHaveLength(0);
    });

    it('should throw error for non-existent creator', async () => {
      const submission: ContentSubmission = {
        title: 'Test Content',
        content: 'Test content',
        type: 'tactical_tip',
        category: 'prospecting',
        tags: []
      };

      await expect(service.submitContent('nonexistent', submission))
        .rejects.toThrow('Creator not found');
    });
  });

  describe('Voting System', () => {
    it('should allow voting on content', async () => {
      const submission: ContentSubmission = {
        title: 'Test Content',
        content: 'Test content',
        type: 'tactical_tip',
        category: 'prospecting',
        tags: ['test']
      };

      const content = await service.submitContent('creator1', submission);
      await service.voteOnContent(content.id, 'user1', 'upvote');

      const searchResults = await service.searchContent({});
      const votedContent = searchResults.find(c => c.id === content.id);

      expect(votedContent?.votes).toHaveLength(1);
      expect(votedContent?.votes[0].voteType).toBe('upvote');
      expect(votedContent?.votes[0].userId).toBe('user1');
    });

    it('should replace existing vote from same user', async () => {
      const submission: ContentSubmission = {
        title: 'Test Content',
        content: 'Test content',
        type: 'tactical_tip',
        category: 'prospecting',
        tags: ['test']
      };

      const content = await service.submitContent('creator1', submission);
      await service.voteOnContent(content.id, 'user1', 'upvote');
      await service.voteOnContent(content.id, 'user1', 'downvote');

      const searchResults = await service.searchContent({});
      const votedContent = searchResults.find(c => c.id === content.id);

      expect(votedContent?.votes).toHaveLength(1);
      expect(votedContent?.votes[0].voteType).toBe('downvote');
    });

    it('should update impact score after voting', async () => {
      const submission: ContentSubmission = {
        title: 'Test Content',
        content: 'Test content',
        type: 'tactical_tip',
        category: 'prospecting',
        tags: ['test']
      };

      const content = await service.submitContent('creator1', submission);
      const initialScore = content.impactScore;

      await service.voteOnContent(content.id, 'user1', 'upvote');

      const searchResults = await service.searchContent({});
      const votedContent = searchResults.find(c => c.id === content.id);

      expect(votedContent?.impactScore).toBeGreaterThan(initialScore);
    });
  });

  describe('Review System', () => {
    it('should allow reviewing content', async () => {
      const submission: ContentSubmission = {
        title: 'Test Content',
        content: 'Test content',
        type: 'tactical_tip',
        category: 'prospecting',
        tags: ['test']
      };

      const content = await service.submitContent('creator1', submission);
      await service.reviewContent(content.id, 'reviewer1', 4, 'Great technique!');

      const searchResults = await service.searchContent({});
      const reviewedContent = searchResults.find(c => c.id === content.id);

      expect(reviewedContent?.reviews).toHaveLength(1);
      expect(reviewedContent?.reviews[0].rating).toBe(4);
      expect(reviewedContent?.reviews[0].feedback).toBe('Great technique!');
    });

    it('should approve content with high average rating', async () => {
      const submission: ContentSubmission = {
        title: 'Test Content',
        content: 'Test content',
        type: 'tactical_tip',
        category: 'prospecting',
        tags: ['test']
      };

      const content = await service.submitContent('creator1', submission);
      
      // Add 3 positive reviews to trigger approval
      await service.reviewContent(content.id, 'reviewer1', 5, 'Excellent!');
      await service.reviewContent(content.id, 'reviewer2', 4, 'Very good!');
      await service.reviewContent(content.id, 'reviewer3', 4, 'Helpful!');

      const searchResults = await service.searchContent({});
      const reviewedContent = searchResults.find(c => c.id === content.id);

      expect(reviewedContent?.status).toBe('approved');
    });

    it('should reject content with low average rating', async () => {
      const submission: ContentSubmission = {
        title: 'Test Content',
        content: 'Test content',
        type: 'tactical_tip',
        category: 'prospecting',
        tags: ['test']
      };

      const content = await service.submitContent('creator1', submission);
      
      // Add 3 negative reviews to trigger rejection
      await service.reviewContent(content.id, 'reviewer1', 2, 'Not helpful');
      await service.reviewContent(content.id, 'reviewer2', 1, 'Poor quality');
      await service.reviewContent(content.id, 'reviewer3', 2, 'Needs work');

      const searchResults = await service.searchContent({});
      const reviewedContent = searchResults.find(c => c.id === content.id);

      expect(reviewedContent?.status).toBe('rejected');
    });
  });

  describe('Content Recommendations', () => {
    it('should return relevant recommendations', async () => {
      const recommendations = await service.getRecommendations(
        'user1',
        'handling workday integration objections',
        'technical'
      );

      expect(recommendations).toBeDefined();
      expect(Array.isArray(recommendations)).toBe(true);
      
      if (recommendations.length > 0) {
        expect(recommendations[0]).toHaveProperty('content');
        expect(recommendations[0]).toHaveProperty('relevanceScore');
        expect(recommendations[0]).toHaveProperty('reason');
        expect(recommendations[0].relevanceScore).toBeGreaterThan(0);
        expect(recommendations[0].relevanceScore).toBeLessThanOrEqual(1);
      }
    });

    it('should sort recommendations by relevance score', async () => {
      const recommendations = await service.getRecommendations(
        'user1',
        'sales techniques',
        'prospecting'
      );

      if (recommendations.length > 1) {
        for (let i = 1; i < recommendations.length; i++) {
          expect(recommendations[i-1].relevanceScore)
            .toBeGreaterThanOrEqual(recommendations[i].relevanceScore);
        }
      }
    });
  });

  describe('Content Search', () => {
    it('should search content with filters', async () => {
      const results = await service.searchContent({
        type: 'objection_handling',
        category: 'technical'
      });

      expect(Array.isArray(results)).toBe(true);
      results.forEach(content => {
        if (content.type) expect(content.type).toBe('objection_handling');
        if (content.category) expect(content.category).toBe('technical');
      });
    });

    it('should return only approved content in search', async () => {
      const results = await service.searchContent({});
      
      results.forEach(content => {
        expect(content.status).toBe('approved');
      });
    });

    it('should sort results by impact score', async () => {
      const results = await service.searchContent({});
      
      if (results.length > 1) {
        for (let i = 1; i < results.length; i++) {
          expect(results[i-1].impactScore)
            .toBeGreaterThanOrEqual(results[i].impactScore);
        }
      }
    });
  });

  describe('Creator Management', () => {
    it('should get top creators', async () => {
      const creators = await service.getTopCreators(5);

      expect(Array.isArray(creators)).toBe(true);
      expect(creators.length).toBeLessThanOrEqual(5);
      
      if (creators.length > 1) {
        for (let i = 1; i < creators.length; i++) {
          expect(creators[i-1].impactScore)
            .toBeGreaterThanOrEqual(creators[i].impactScore);
        }
      }
    });

    it('should promote creator tier', async () => {
      const creators = await service.getTopCreators(1);
      if (creators.length > 0) {
        const creator = creators[0];
        const originalTier = creator.creatorTier;
        
        await service.promoteCreator(creator.id);
        
        const updatedCreators = await service.getTopCreators(10);
        const updatedCreator = updatedCreators.find(c => c.id === creator.id);
        
        if (originalTier !== 'platinum') {
          expect(updatedCreator?.creatorTier).not.toBe(originalTier);
        }
      }
    });
  });

  describe('Closer of the Month', () => {
    it('should create closer spotlight', async () => {
      const spotlight = await service.createCloserSpotlight(
        'creator1',
        'January',
        2024,
        ['Exceeded quota by 150%', 'Closed largest deal in company history'],
        {
          quotaAttainment: 150,
          dealsClosed: 12,
          avgDealSize: 85000,
          winRate: 0.75
        },
        'This month was all about focusing on the right prospects and really understanding their pain points.',
        ['Deep discovery calls', 'Technical proof of concepts', 'Executive alignment'],
        'Always remember that people buy from people they trust. Build that trust first.'
      );

      expect(spotlight).toBeDefined();
      expect(spotlight.aeName).toBe('Sarah Chen'); // From sample data
      expect(spotlight.month).toBe('January');
      expect(spotlight.year).toBe(2024);
      expect(spotlight.achievements).toHaveLength(2);
      expect(spotlight.spotlight.jonnyCommentary).toContain('Sarah Chen');
    });

    it('should retrieve closer spotlight', async () => {
      await service.createCloserSpotlight(
        'creator1',
        'February',
        2024,
        ['Test achievement'],
        { quotaAttainment: 120, dealsClosed: 8, avgDealSize: 50000, winRate: 0.8 },
        'Test story',
        ['Test method'],
        'Test advice'
      );

      const spotlight = await service.getCloserSpotlight('February', 2024);

      expect(spotlight).toBeDefined();
      expect(spotlight?.month).toBe('February');
      expect(spotlight?.year).toBe(2024);
    });

    it('should get all closer spotlights', async () => {
      const spotlights = await service.getAllCloserSpotlights();

      expect(Array.isArray(spotlights)).toBe(true);
      
      if (spotlights.length > 1) {
        for (let i = 1; i < spotlights.length; i++) {
          expect(new Date(spotlights[i-1].createdAt).getTime())
            .toBeGreaterThanOrEqual(new Date(spotlights[i].createdAt).getTime());
        }
      }
    });
  });

  describe('Analytics', () => {
    it('should generate content analytics', async () => {
      const analytics = await service.getContentAnalytics();

      expect(analytics).toBeDefined();
      expect(analytics.totalContent).toBeGreaterThanOrEqual(0);
      expect(analytics.contentByType).toBeDefined();
      expect(analytics.contentByCategory).toBeDefined();
      expect(Array.isArray(analytics.topContributors)).toBe(true);
      expect(Array.isArray(analytics.mostImpactfulContent)).toBe(true);
      expect(Array.isArray(analytics.usageTrends)).toBe(true);
    });

    it('should limit top contributors and content', async () => {
      const analytics = await service.getContentAnalytics();

      expect(analytics.topContributors.length).toBeLessThanOrEqual(10);
      expect(analytics.mostImpactfulContent.length).toBeLessThanOrEqual(10);
    });
  });
});