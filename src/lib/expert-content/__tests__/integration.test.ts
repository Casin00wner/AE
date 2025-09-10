import { describe, it, expect, beforeEach } from 'vitest';
import { ExpertContentService } from '../service';
import { sampleSMEProfiles, sampleExpertContent } from '../sample-data';

describe('Expert Content Integration', () => {
  let service: ExpertContentService;

  beforeEach(() => {
    service = new ExpertContentService();
  });

  it('should handle complete expert content workflow', async () => {
    // 1. Create SME profiles from sample data
    const smeProfiles = [];
    for (const smeData of sampleSMEProfiles.slice(0, 2)) { // Test with first 2 SMEs
      const profile = await service.createSMEProfile(smeData);
      smeProfiles.push(profile);
    }

    expect(smeProfiles).toHaveLength(2);
    expect(smeProfiles[0].name).toBe('Todd Janzen');
    expect(smeProfiles[1].name).toBe('Seth Godin');

    // 2. Create expert content linked to SMEs
    const contentItems = [];
    for (const contentData of sampleExpertContent.slice(0, 3)) { // Test with first 3 content items
      // Link content to appropriate SME
      const linkedContentData = {
        ...contentData,
        smeId: contentData.author === 'Todd Janzen' ? smeProfiles[0].id : 
               contentData.author === 'Seth Godin' ? smeProfiles[1].id : undefined
      };
      
      const content = await service.createExpertContent(linkedContentData);
      contentItems.push(content);
    }

    expect(contentItems).toHaveLength(3);

    // 3. Test content recommendations for different scenarios
    
    // Scenario 1: AE struggling with technical objections
    const technicalRequest = {
      userId: 'ae_technical_123',
      context: {
        userId: 'ae_technical_123',
        currentChallenge: 'Handling technical objections about Workday integrations',
        skillLevel: 'intermediate',
        recentTopics: ['workday', 'integrations', 'objection handling'],
        dealContext: {
          stage: 'demo',
          competitors: ['direct integration'],
          industry: 'hr tech'
        }
      },
      personality: 'jonny_sales' as const,
      maxResults: 3
    };

    const technicalRecommendations = await service.getContentRecommendations(technicalRequest);
    
    expect(technicalRecommendations.length).toBeGreaterThan(0);
    
    // Should prioritize technical content
    const topRecommendation = technicalRecommendations[0];
    expect(topRecommendation.content.topics).toContain('technical sales');
    expect(topRecommendation.personalityCommentary.jonnySales).toMatch(/Look|Here's the thing|Better to be a smart ass/);
    expect(topRecommendation.reason).toContain('current challenge');

    // Scenario 2: New AE learning marketing fundamentals
    const marketingRequest = {
      userId: 'ae_new_456',
      context: {
        userId: 'ae_new_456',
        currentChallenge: 'Understanding customer psychology',
        skillLevel: 'beginner',
        recentTopics: ['marketing', 'customer psychology'],
        learningGoals: ['improve messaging', 'understand customers better']
      },
      personality: 'standard' as const,
      maxResults: 3
    };

    const marketingRecommendations = await service.getContentRecommendations(marketingRequest);
    
    expect(marketingRecommendations.length).toBeGreaterThan(0);
    
    const marketingRec = marketingRecommendations.find(r => 
      r.content.topics.includes('marketing') || r.content.topics.includes('customer psychology')
    );
    
    if (marketingRec) {
      expect(marketingRec.personalityCommentary.standard).toMatch(/provides|insights|frameworks/);
      expect(marketingRec.content.skillLevel).toBe('beginner');
    }

    // 4. Track engagement and measure effectiveness
    const targetContent = contentItems[0];
    
    // Simulate multiple user engagements
    const engagements = [
      {
        userId: 'user1',
        contentId: targetContent.id,
        engagementType: 'view' as const,
        engagementData: { timeSpent: 600, rating: 5 },
        context: { source: 'recommendation' as const, personality: 'jonny_sales' as const }
      },
      {
        userId: 'user2',
        contentId: targetContent.id,
        engagementType: 'view' as const,
        engagementData: { timeSpent: 450, rating: 4 },
        context: { source: 'search' as const, personality: 'standard' as const }
      },
      {
        userId: 'user1',
        contentId: targetContent.id,
        engagementType: 'complete' as const,
        engagementData: { completionPercentage: 100 }
      },
      {
        userId: 'user2',
        contentId: targetContent.id,
        engagementType: 'apply' as const,
        engagementData: { feedback: 'helpful' }
      },
      {
        userId: 'user3',
        contentId: targetContent.id,
        engagementType: 'bookmark' as const
      }
    ];

    for (const engagementData of engagements) {
      await service.trackContentEngagement(engagementData);
    }

    // 5. Verify effectiveness metrics
    const effectiveness = await service.getContentEffectiveness(targetContent.id);
    
    expect(effectiveness).toBeDefined();
    expect(effectiveness!.metrics.totalViews).toBe(2);
    expect(effectiveness!.metrics.totalEngagements).toBe(5);
    expect(effectiveness!.metrics.averageRating).toBe(4.5);
    expect(effectiveness!.metrics.completionRate).toBe(0.5); // 1 completion out of 2 views
    expect(effectiveness!.metrics.applicationRate).toBe(0.5); // 1 application out of 2 views
    expect(effectiveness!.userFeedback.helpful).toBe(1);
    expect(effectiveness!.personalityPreference.jonnySales).toBe(1);
    expect(effectiveness!.personalityPreference.standard).toBe(1);

    // 6. Test SME statistics
    const toddJanzenSME = smeProfiles.find(p => p.name === 'Todd Janzen');
    if (toddJanzenSME) {
      const smeStats = await service.getSMEContentStats(toddJanzenSME.id);
      
      expect(smeStats).toBeDefined();
      expect(smeStats!.smeId).toBe(toddJanzenSME.id);
      expect(smeStats!.totalContent).toBeGreaterThan(0);
      expect(smeStats!.verifiedContent).toBeGreaterThan(0);
      expect(smeStats!.topTopics).toContain('technical sales');
      expect(smeStats!.effectivenessScore).toBeGreaterThan(0);
    }

    // 7. Test content filtering and search
    const searchResults = await service.searchExpertContent({
      verifiedOnly: true,
      contentType: ['article', 'video'],
      topics: ['technical sales'],
      skillLevel: ['intermediate', 'advanced'],
      salesRelevance: ['high']
    });

    expect(searchResults.length).toBeGreaterThan(0);
    searchResults.forEach(content => {
      expect(content.verificationStatus).toBe('verified');
      expect(['article', 'video']).toContain(content.contentType);
      expect(content.salesRelevance).toBe('high');
    });

    // 8. Test personality-specific recommendations
    const standardRecommendations = await service.getContentRecommendations({
      ...technicalRequest,
      personality: 'standard'
    });

    const jonnySalesRecommendations = await service.getContentRecommendations({
      ...technicalRequest,
      personality: 'jonny_sales'
    });

    // Both should return recommendations but with different commentary
    expect(standardRecommendations.length).toBeGreaterThan(0);
    expect(jonnySalesRecommendations.length).toBeGreaterThan(0);

    if (standardRecommendations.length > 0 && jonnySalesRecommendations.length > 0) {
      const standardCommentary = standardRecommendations[0].personalityCommentary.standard;
      const jonnySalesCommentary = jonnySalesRecommendations[0].personalityCommentary.jonnySales;

      // Verify different personality styles
      expect(standardCommentary).toMatch(/provides|insights|frameworks|structured/);
      expect(jonnySalesCommentary).toMatch(/Look|Here's the thing|Better to be a smart ass|SW SW SW/);
    }
  });

  it('should handle edge cases and error conditions', async () => {
    // Test with non-existent SME ID
    const nonExistentSME = await service.getSMEProfile('non_existent_id');
    expect(nonExistentSME).toBeNull();

    // Test with non-existent content ID
    const nonExistentContent = await service.getExpertContent('non_existent_id');
    expect(nonExistentContent).toBeNull();

    // Test recommendations with empty context
    const emptyContextRequest = {
      userId: 'test_user',
      context: {
        userId: 'test_user'
      },
      personality: 'standard' as const
    };

    const emptyRecommendations = await service.getContentRecommendations(emptyContextRequest);
    expect(emptyRecommendations).toHaveLength(0); // No content to recommend

    // Test search with restrictive filters
    const restrictiveSearch = await service.searchExpertContent({
      verifiedOnly: true,
      contentType: ['nonexistent_type'],
      topics: ['nonexistent_topic']
    });

    expect(restrictiveSearch).toHaveLength(0);

    // Test SME stats for non-existent SME
    const nonExistentStats = await service.getSMEContentStats('non_existent_sme');
    expect(nonExistentStats).toBeNull();
  });

  it('should maintain data consistency across operations', async () => {
    // Create SME and content
    const smeData = sampleSMEProfiles[0];
    const sme = await service.createSMEProfile(smeData);

    const contentData = {
      ...sampleExpertContent[0],
      smeId: sme.id
    };
    const content = await service.createExpertContent(contentData);

    // Update SME profile
    const updatedSME = await service.updateSMEProfile(sme.id, {
      title: 'Updated Title',
      expertise: [...sme.expertise, 'new expertise']
    });

    expect(updatedSME?.title).toBe('Updated Title');
    expect(updatedSME?.expertise).toContain('new expertise');

    // Verify content still references correct SME
    const retrievedContent = await service.getExpertContent(content.id);
    expect(retrievedContent?.smeId).toBe(sme.id);

    // Update content
    const updatedContent = await service.updateExpertContent(content.id, {
      title: 'Updated Content Title',
      topics: [...content.topics, 'new topic']
    });

    expect(updatedContent?.title).toBe('Updated Content Title');
    expect(updatedContent?.topics).toContain('new topic');

    // Verify SME stats reflect updates
    const stats = await service.getSMEContentStats(sme.id);
    expect(stats?.totalContent).toBe(1);
    expect(stats?.topTopics).toContain('new topic');
  });
});