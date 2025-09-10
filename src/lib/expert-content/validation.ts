/**
 * Validation script for Expert Content Curation System
 * This script validates that all core functionality works correctly
 */

import { expertContentService } from './service';
import { sampleSMEProfiles, sampleExpertContent } from './sample-data';

export async function validateExpertContentSystem(): Promise<boolean> {
  try {
    console.log('🧪 Validating Expert Content Curation System...');

    // 1. Test SME Profile Management
    console.log('📋 Testing SME Profile Management...');
    const smeProfile = await expertContentService.createSMEProfile(sampleSMEProfiles[0]);
    
    if (!smeProfile.id || smeProfile.name !== 'Todd Janzen') {
      throw new Error('SME profile creation failed');
    }

    const retrievedSME = await expertContentService.getSMEProfile(smeProfile.id);
    if (!retrievedSME || retrievedSME.name !== 'Todd Janzen') {
      throw new Error('SME profile retrieval failed');
    }

    const verifiedSME = await expertContentService.verifySMEProfile(smeProfile.id, 'validator');
    if (!verifiedSME || verifiedSME.verificationStatus !== 'verified') {
      throw new Error('SME profile verification failed');
    }

    console.log('✅ SME Profile Management: PASSED');

    // 2. Test Content Management
    console.log('📚 Testing Content Management...');
    const contentData = {
      ...sampleExpertContent[0],
      smeId: smeProfile.id
    };
    
    const expertContent = await expertContentService.createExpertContent(contentData);
    
    if (!expertContent.id || expertContent.title !== contentData.title) {
      throw new Error('Expert content creation failed');
    }

    const retrievedContent = await expertContentService.getExpertContent(expertContent.id);
    if (!retrievedContent || retrievedContent.title !== contentData.title) {
      throw new Error('Expert content retrieval failed');
    }

    const verifiedContent = await expertContentService.verifyExpertContent(expertContent.id, 'validator');
    if (!verifiedContent || verifiedContent.verificationStatus !== 'verified') {
      throw new Error('Expert content verification failed');
    }

    console.log('✅ Content Management: PASSED');

    // 3. Test Search and Filtering
    console.log('🔍 Testing Search and Filtering...');
    const searchResults = await expertContentService.searchExpertContent({
      verifiedOnly: true,
      contentType: ['article'],
      topics: ['technical sales'],
      skillLevel: ['intermediate']
    });

    if (searchResults.length === 0) {
      throw new Error('Content search returned no results');
    }

    const foundContent = searchResults.find(c => c.id === expertContent.id);
    if (!foundContent) {
      throw new Error('Content search did not find expected content');
    }

    console.log('✅ Search and Filtering: PASSED');

    // 4. Test Recommendation Engine
    console.log('🎯 Testing Recommendation Engine...');
    const recommendations = await expertContentService.getContentRecommendations({
      userId: 'test_user',
      context: {
        userId: 'test_user',
        currentChallenge: 'Learning technical sales',
        skillLevel: 'intermediate',
        recentTopics: ['technical sales', 'sales engineering']
      },
      personality: 'standard',
      maxResults: 5
    });

    if (recommendations.length === 0) {
      throw new Error('Recommendation engine returned no results');
    }

    const recommendation = recommendations[0];
    if (!recommendation.relevanceScore || !recommendation.reason || !recommendation.personalityCommentary) {
      throw new Error('Recommendation missing required fields');
    }

    if (!recommendation.personalityCommentary.standard || !recommendation.personalityCommentary.jonnySales) {
      throw new Error('Recommendation missing personality commentary');
    }

    console.log('✅ Recommendation Engine: PASSED');

    // 5. Test Engagement Tracking
    console.log('📊 Testing Engagement Tracking...');
    const engagement = await expertContentService.trackContentEngagement({
      userId: 'test_user',
      contentId: expertContent.id,
      engagementType: 'view',
      engagementData: {
        timeSpent: 300,
        rating: 5,
        feedback: 'helpful'
      },
      context: {
        source: 'recommendation',
        personality: 'standard'
      }
    });

    if (!engagement.id || engagement.userId !== 'test_user') {
      throw new Error('Engagement tracking failed');
    }

    const userEngagements = await expertContentService.getUserEngagements('test_user');
    if (userEngagements.length === 0) {
      throw new Error('User engagement retrieval failed');
    }

    console.log('✅ Engagement Tracking: PASSED');

    // 6. Test Content Effectiveness
    console.log('📈 Testing Content Effectiveness...');
    const effectiveness = await expertContentService.getContentEffectiveness(expertContent.id);
    
    if (!effectiveness || effectiveness.metrics.totalViews === 0) {
      throw new Error('Content effectiveness tracking failed');
    }

    if (effectiveness.metrics.averageRating !== 5) {
      throw new Error('Content effectiveness calculation incorrect');
    }

    console.log('✅ Content Effectiveness: PASSED');

    // 7. Test SME Statistics
    console.log('📊 Testing SME Statistics...');
    const smeStats = await expertContentService.getSMEContentStats(smeProfile.id);
    
    if (!smeStats || smeStats.totalContent === 0) {
      throw new Error('SME statistics calculation failed');
    }

    if (smeStats.verifiedContent === 0 || smeStats.averageRating === 0) {
      throw new Error('SME statistics values incorrect');
    }

    console.log('✅ SME Statistics: PASSED');

    // 8. Test Personality-Specific Commentary
    console.log('🎭 Testing Personality Commentary...');
    const standardRecs = await expertContentService.getContentRecommendations({
      userId: 'test_user',
      context: { userId: 'test_user', currentChallenge: 'Learning sales' },
      personality: 'standard'
    });

    const jonnySalesRecs = await expertContentService.getContentRecommendations({
      userId: 'test_user',
      context: { userId: 'test_user', currentChallenge: 'Learning sales' },
      personality: 'jonny_sales'
    });

    if (standardRecs.length === 0 || jonnySalesRecs.length === 0) {
      throw new Error('Personality-specific recommendations failed');
    }

    const standardCommentary = standardRecs[0].personalityCommentary.standard;
    const jonnySalesCommentary = jonnySalesRecs[0].personalityCommentary.jonnySales;

    // Verify different personality styles
    const hasStandardStyle = /provides|insights|frameworks|structured/.test(standardCommentary);
    const hasJonnySalesStyle = /Look|Here's the thing|Better to be a smart ass|SW SW SW/.test(jonnySalesCommentary);

    if (!hasStandardStyle) {
      throw new Error('Standard personality commentary style incorrect');
    }

    if (!hasJonnySalesStyle) {
      throw new Error('Jonny Sales personality commentary style incorrect');
    }

    console.log('✅ Personality Commentary: PASSED');

    console.log('🎉 All Expert Content Curation System tests PASSED!');
    return true;

  } catch (error) {
    console.error('❌ Validation failed:', error);
    return false;
  }
}

// Export for use in other validation scripts
export { validateExpertContentSystem as default };