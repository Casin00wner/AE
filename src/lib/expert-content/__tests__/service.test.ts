import { describe, it, expect, beforeEach } from 'vitest';
import { ExpertContentService } from '../service';
import { SMEProfile, ExpertContent, RecommendationRequest } from '../types';

describe('ExpertContentService', () => {
  let service: ExpertContentService;

  beforeEach(() => {
    service = new ExpertContentService();
  });

  describe('SME Profile Management', () => {
    it('should create SME profile', async () => {
      const profileData: Omit<SMEProfile, 'id' | 'createdAt' | 'updatedAt'> = {
        name: 'Todd Janzen',
        title: 'Sales Engineering Expert',
        expertise: ['sales engineering', 'technical sales'],
        bio: 'Expert in technical sales',
        socialLinks: { linkedin: 'https://linkedin.com/in/toddjanzen' },
        verificationStatus: 'pending'
      };

      const profile = await service.createSMEProfile(profileData);

      expect(profile.id).toBeDefined();
      expect(profile.name).toBe('Todd Janzen');
      expect(profile.verificationStatus).toBe('pending');
      expect(profile.createdAt).toBeInstanceOf(Date);
    });

    it('should update SME profile', async () => {
      const profileData: Omit<SMEProfile, 'id' | 'createdAt' | 'updatedAt'> = {
        name: 'Todd Janzen',
        title: 'Sales Engineering Expert',
        expertise: ['sales engineering'],
        bio: 'Expert in technical sales',
        socialLinks: {},
        verificationStatus: 'pending'
      };

      const profile = await service.createSMEProfile(profileData);
      const updated = await service.updateSMEProfile(profile.id, {
        title: 'Senior Sales Engineering Expert',
        expertise: ['sales engineering', 'solution architecture']
      });

      expect(updated?.title).toBe('Senior Sales Engineering Expert');
      expect(updated?.expertise).toContain('solution architecture');
      expect(updated?.updatedAt).toBeInstanceOf(Date);
    });

    it('should verify SME profile', async () => {
      const profileData: Omit<SMEProfile, 'id' | 'createdAt' | 'updatedAt'> = {
        name: 'Todd Janzen',
        title: 'Sales Engineering Expert',
        expertise: ['sales engineering'],
        bio: 'Expert in technical sales',
        socialLinks: {},
        verificationStatus: 'pending'
      };

      const profile = await service.createSMEProfile(profileData);
      const verified = await service.verifySMEProfile(profile.id, 'admin');

      expect(verified?.verificationStatus).toBe('verified');
      expect(verified?.verifiedBy).toBe('admin');
      expect(verified?.verifiedAt).toBeInstanceOf(Date);
    });

    it('should get all SME profiles with verification filter', async () => {
      const profile1Data: Omit<SMEProfile, 'id' | 'createdAt' | 'updatedAt'> = {
        name: 'Todd Janzen',
        title: 'Expert 1',
        expertise: ['sales'],
        bio: 'Bio 1',
        socialLinks: {},
        verificationStatus: 'verified'
      };

      const profile2Data: Omit<SMEProfile, 'id' | 'createdAt' | 'updatedAt'> = {
        name: 'Seth Godin',
        title: 'Expert 2',
        expertise: ['marketing'],
        bio: 'Bio 2',
        socialLinks: {},
        verificationStatus: 'pending'
      };

      await service.createSMEProfile(profile1Data);
      await service.createSMEProfile(profile2Data);

      const allProfiles = await service.getAllSMEProfiles(false);
      const verifiedOnly = await service.getAllSMEProfiles(true);

      expect(allProfiles).toHaveLength(2);
      expect(verifiedOnly).toHaveLength(1);
      expect(verifiedOnly[0].name).toBe('Todd Janzen');
    });
  });

  describe('Expert Content Management', () => {
    it('should create expert content', async () => {
      const contentData: Omit<ExpertContent, 'id' | 'createdAt' | 'updatedAt'> = {
        title: 'Technical Sales Guide',
        description: 'A comprehensive guide',
        contentType: 'article',
        url: 'https://example.com/guide',
        author: 'Todd Janzen',
        publishedAt: new Date(),
        topics: ['sales engineering', 'technical sales'],
        salesRelevance: 'high',
        skillLevel: 'intermediate',
        tags: ['technical', 'sales'],
        summary: 'Learn technical sales',
        keyTakeaways: ['Key point 1', 'Key point 2'],
        verificationStatus: 'pending'
      };

      const content = await service.createExpertContent(contentData);

      expect(content.id).toBeDefined();
      expect(content.title).toBe('Technical Sales Guide');
      expect(content.verificationStatus).toBe('pending');
      expect(content.createdAt).toBeInstanceOf(Date);
    });

    it('should search expert content with filters', async () => {
      const content1Data: Omit<ExpertContent, 'id' | 'createdAt' | 'updatedAt'> = {
        title: 'Sales Engineering Guide',
        description: 'Technical sales guide',
        contentType: 'article',
        url: 'https://example.com/guide1',
        author: 'Todd Janzen',
        publishedAt: new Date(),
        topics: ['sales engineering'],
        salesRelevance: 'high',
        skillLevel: 'intermediate',
        tags: ['technical'],
        summary: 'Technical sales',
        keyTakeaways: ['Point 1'],
        verificationStatus: 'verified'
      };

      const content2Data: Omit<ExpertContent, 'id' | 'createdAt' | 'updatedAt'> = {
        title: 'Marketing Insights',
        description: 'Marketing guide',
        contentType: 'video',
        url: 'https://example.com/guide2',
        author: 'Seth Godin',
        publishedAt: new Date(),
        topics: ['marketing'],
        salesRelevance: 'medium',
        skillLevel: 'beginner',
        tags: ['marketing'],
        summary: 'Marketing basics',
        keyTakeaways: ['Point 1'],
        verificationStatus: 'pending'
      };

      await service.createExpertContent(content1Data);
      await service.createExpertContent(content2Data);

      // Test verified only filter
      const verifiedContent = await service.searchExpertContent({ verifiedOnly: true });
      expect(verifiedContent).toHaveLength(1);
      expect(verifiedContent[0].title).toBe('Sales Engineering Guide');

      // Test content type filter
      const articles = await service.searchExpertContent({ contentType: ['article'] });
      expect(articles).toHaveLength(1);
      expect(articles[0].contentType).toBe('article');

      // Test topics filter
      const salesContent = await service.searchExpertContent({ topics: ['sales engineering'] });
      expect(salesContent).toHaveLength(1);
      expect(salesContent[0].topics).toContain('sales engineering');
    });
  });

  describe('Content Recommendation Engine', () => {
    beforeEach(async () => {
      // Create sample content for recommendations
      const content1: Omit<ExpertContent, 'id' | 'createdAt' | 'updatedAt'> = {
        title: 'Workday Integration Objections',
        description: 'Handle Workday objections',
        contentType: 'video',
        url: 'https://example.com/workday',
        author: 'Todd Janzen',
        publishedAt: new Date(),
        topics: ['workday', 'objection handling', 'integrations'],
        salesRelevance: 'high',
        skillLevel: 'advanced',
        industry: ['hr tech'],
        tags: ['workday', 'objections'],
        summary: 'Handle Workday objections effectively',
        keyTakeaways: ['Address complexity', 'Show value'],
        verificationStatus: 'verified'
      };

      const content2: Omit<ExpertContent, 'id' | 'createdAt' | 'updatedAt'> = {
        title: 'Marketing Psychology',
        description: 'Understanding customer psychology',
        contentType: 'book',
        url: 'https://example.com/psychology',
        author: 'Seth Godin',
        publishedAt: new Date(),
        topics: ['psychology', 'marketing'],
        salesRelevance: 'medium',
        skillLevel: 'beginner',
        tags: ['psychology'],
        summary: 'Customer psychology basics',
        keyTakeaways: ['Understand customers'],
        verificationStatus: 'verified'
      };

      await service.createExpertContent(content1);
      await service.createExpertContent(content2);
    });

    it('should generate content recommendations based on context', async () => {
      const request: RecommendationRequest = {
        userId: 'user123',
        context: {
          userId: 'user123',
          currentChallenge: 'Handling Workday integration objections',
          skillLevel: 'advanced',
          recentTopics: ['workday', 'integrations'],
          dealContext: {
            stage: 'negotiation',
            competitors: ['direct integration'],
            industry: 'hr tech'
          }
        },
        personality: 'standard',
        maxResults: 5
      };

      const recommendations = await service.getContentRecommendations(request);

      expect(recommendations).toHaveLength(2);
      expect(recommendations[0].relevanceScore).toBeGreaterThan(recommendations[1].relevanceScore);
      expect(recommendations[0].content.title).toBe('Workday Integration Objections');
      expect(recommendations[0].reason).toContain('current challenge');
      expect(recommendations[0].personalityCommentary.standard).toBeDefined();
      expect(recommendations[0].personalityCommentary.jonnySales).toBeDefined();
    });

    it('should generate personality-specific commentary', async () => {
      const request: RecommendationRequest = {
        userId: 'user123',
        context: {
          userId: 'user123',
          currentChallenge: 'Learning sales engineering'
        },
        personality: 'jonny_sales',
        maxResults: 1
      };

      const recommendations = await service.getContentRecommendations(request);

      expect(recommendations).toHaveLength(2);
      
      const jonnySalesCommentary = recommendations[0].personalityCommentary.jonnySales;
      const standardCommentary = recommendations[0].personalityCommentary.standard;

      // Jonny Sales should have more casual, encouraging language
      expect(jonnySalesCommentary).toMatch(/Look|Here's the thing|Better to be a smart ass|SW SW SW/);
      
      // Standard should be more professional
      expect(standardCommentary).toMatch(/provides|insights|frameworks|practical/);
    });
  });

  describe('Engagement Tracking', () => {
    it('should track content engagement', async () => {
      const contentData: Omit<ExpertContent, 'id' | 'createdAt' | 'updatedAt'> = {
        title: 'Test Content',
        description: 'Test description',
        contentType: 'article',
        url: 'https://example.com/test',
        author: 'Test Author',
        publishedAt: new Date(),
        topics: ['test'],
        salesRelevance: 'high',
        skillLevel: 'beginner',
        tags: ['test'],
        summary: 'Test summary',
        keyTakeaways: ['Test takeaway'],
        verificationStatus: 'verified'
      };

      const content = await service.createExpertContent(contentData);

      const engagement = await service.trackContentEngagement({
        userId: 'user123',
        contentId: content.id,
        engagementType: 'view',
        engagementData: {
          timeSpent: 300,
          rating: 5
        },
        context: {
          source: 'recommendation',
          personality: 'jonny_sales'
        }
      });

      expect(engagement.id).toBeDefined();
      expect(engagement.userId).toBe('user123');
      expect(engagement.contentId).toBe(content.id);
      expect(engagement.engagementType).toBe('view');
      expect(engagement.createdAt).toBeInstanceOf(Date);

      // Check that effectiveness was updated
      const effectiveness = await service.getContentEffectiveness(content.id);
      expect(effectiveness?.metrics.totalViews).toBe(1);
      expect(effectiveness?.metrics.averageRating).toBe(5);
      expect(effectiveness?.personalityPreference.jonnySales).toBe(1);
    });

    it('should get user engagements', async () => {
      const contentData: Omit<ExpertContent, 'id' | 'createdAt' | 'updatedAt'> = {
        title: 'Test Content',
        description: 'Test description',
        contentType: 'article',
        url: 'https://example.com/test',
        author: 'Test Author',
        publishedAt: new Date(),
        topics: ['test'],
        salesRelevance: 'high',
        skillLevel: 'beginner',
        tags: ['test'],
        summary: 'Test summary',
        keyTakeaways: ['Test takeaway'],
        verificationStatus: 'verified'
      };

      const content = await service.createExpertContent(contentData);

      await service.trackContentEngagement({
        userId: 'user123',
        contentId: content.id,
        engagementType: 'view'
      });

      await service.trackContentEngagement({
        userId: 'user123',
        contentId: content.id,
        engagementType: 'like'
      });

      const userEngagements = await service.getUserEngagements('user123');
      expect(userEngagements).toHaveLength(2);
      expect(userEngagements[0].userId).toBe('user123');
      expect(userEngagements[1].userId).toBe('user123');
    });
  });

  describe('Content Effectiveness Measurement', () => {
    it('should calculate content effectiveness metrics', async () => {
      const contentData: Omit<ExpertContent, 'id' | 'createdAt' | 'updatedAt'> = {
        title: 'Test Content',
        description: 'Test description',
        contentType: 'article',
        url: 'https://example.com/test',
        author: 'Test Author',
        publishedAt: new Date(),
        topics: ['test'],
        salesRelevance: 'high',
        skillLevel: 'beginner',
        tags: ['test'],
        summary: 'Test summary',
        keyTakeaways: ['Test takeaway'],
        verificationStatus: 'verified'
      };

      const content = await service.createExpertContent(contentData);

      // Track multiple engagements
      await service.trackContentEngagement({
        userId: 'user1',
        contentId: content.id,
        engagementType: 'view',
        engagementData: { rating: 5 }
      });

      await service.trackContentEngagement({
        userId: 'user2',
        contentId: content.id,
        engagementType: 'view',
        engagementData: { rating: 4 }
      });

      await service.trackContentEngagement({
        userId: 'user1',
        contentId: content.id,
        engagementType: 'complete'
      });

      await service.trackContentEngagement({
        userId: 'user2',
        contentId: content.id,
        engagementType: 'apply'
      });

      const effectiveness = await service.getContentEffectiveness(content.id);

      expect(effectiveness?.metrics.totalViews).toBe(2);
      expect(effectiveness?.metrics.totalEngagements).toBe(4);
      expect(effectiveness?.metrics.averageRating).toBe(4.5);
      expect(effectiveness?.metrics.completionRate).toBe(0.5); // 1 completion out of 2 views
      expect(effectiveness?.metrics.applicationRate).toBe(0.5); // 1 application out of 2 views
    });
  });

  describe('SME Statistics', () => {
    it('should calculate SME content statistics', async () => {
      // Create SME profile
      const smeData: Omit<SMEProfile, 'id' | 'createdAt' | 'updatedAt'> = {
        name: 'Todd Janzen',
        title: 'Expert',
        expertise: ['sales'],
        bio: 'Expert bio',
        socialLinks: {},
        verificationStatus: 'verified'
      };

      const sme = await service.createSMEProfile(smeData);

      // Create content for SME
      const content1Data: Omit<ExpertContent, 'id' | 'createdAt' | 'updatedAt'> = {
        title: 'Content 1',
        description: 'Description 1',
        contentType: 'article',
        url: 'https://example.com/1',
        author: 'Todd Janzen',
        smeId: sme.id,
        publishedAt: new Date(),
        topics: ['sales', 'technical'],
        salesRelevance: 'high',
        skillLevel: 'intermediate',
        tags: ['sales'],
        summary: 'Summary 1',
        keyTakeaways: ['Takeaway 1'],
        verificationStatus: 'verified'
      };

      const content2Data: Omit<ExpertContent, 'id' | 'createdAt' | 'updatedAt'> = {
        title: 'Content 2',
        description: 'Description 2',
        contentType: 'video',
        url: 'https://example.com/2',
        author: 'Todd Janzen',
        smeId: sme.id,
        publishedAt: new Date(),
        topics: ['sales'],
        salesRelevance: 'high',
        skillLevel: 'beginner',
        tags: ['sales'],
        summary: 'Summary 2',
        keyTakeaways: ['Takeaway 2'],
        verificationStatus: 'pending'
      };

      const content1 = await service.createExpertContent(content1Data);
      const content2 = await service.createExpertContent(content2Data);

      // Add some engagements
      await service.trackContentEngagement({
        userId: 'user1',
        contentId: content1.id,
        engagementType: 'view',
        engagementData: { rating: 5 }
      });

      await service.trackContentEngagement({
        userId: 'user2',
        contentId: content2.id,
        engagementType: 'view',
        engagementData: { rating: 4 }
      });

      const stats = await service.getSMEContentStats(sme.id);

      expect(stats?.smeId).toBe(sme.id);
      expect(stats?.totalContent).toBe(2);
      expect(stats?.verifiedContent).toBe(1);
      expect(stats?.averageRating).toBe(4.5);
      expect(stats?.totalEngagements).toBe(2);
      expect(stats?.topTopics).toContain('sales');
      expect(stats?.effectivenessScore).toBeGreaterThan(0);
    });
  });
});