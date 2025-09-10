/**
 * End-to-End AE Workflow Tests
 * Tests complete Account Executive workflows from start to finish
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AgentPersonalityService } from '../../lib/personality/service';
import { GlossaryService } from '../../lib/glossary/service';
import { AttioService } from '../../lib/attio/service';
import { GoLinksService } from '../../lib/golinks/service';
import { ChopItUpService } from '../../lib/chop-it-up/service';
import { GamificationService } from '../../lib/gamification/service';
import { CompetitiveIntelligenceService } from '../../lib/competitive-intelligence/service';
import { SalesIntelligenceService } from '../../lib/sales-intelligence/service';

// Mock external APIs
vi.mock('../../lib/attio/service');
vi.mock('../../lib/sales-intelligence/service');

describe('End-to-End AE Workflows', () => {
  let personalityService: AgentPersonalityService;
  let glossaryService: GlossaryService;
  let attioService: AttioService;
  let goLinksService: GoLinksService;
  let chopItUpService: ChopItUpService;
  let gamificationService: GamificationService;
  let competitiveService: CompetitiveIntelligenceService;
  let salesIntelService: SalesIntelligenceService;

  const testAE = {
    id: 'ae-workflow-test',
    name: 'Test AE',
    email: 'test.ae@stackone.com',
    team: 'enterprise'
  };

  beforeEach(() => {
    personalityService = new AgentPersonalityService();
    glossaryService = new GlossaryService();
    attioService = new AttioService();
    goLinksService = new GoLinksService();
    chopItUpService = new ChopItUpService();
    gamificationService = new GamificationService();
    competitiveService = new CompetitiveIntelligenceService();
    salesIntelService = new SalesIntelligenceService();

    vi.clearAllMocks();
  });

  describe('New AE Onboarding Workflow', () => {
    it('should complete full onboarding journey', async () => {
      // Step 1: AE selects personality preference
      const personalitySwitch = personalityService.switchPersonality(testAE.id, 'jonny_sales');
      expect(personalitySwitch).toBe(true);

      // Step 2: Initial greeting and introduction
      const greeting = personalityService.getGreeting(testAE.id);
      expect(greeting).toMatch(/Look|Hey|What's up|Alright/);

      // Step 3: AE asks basic glossary questions
      const glossaryQuestions = [
        'What is a unified API?',
        'How does StackOne compare to MuleSoft?',
        'What is Workday integration?'
      ];

      for (const question of glossaryQuestions) {
        const searchResults = await glossaryService.searchTerms(question);
        expect(searchResults.length).toBeGreaterThan(0);

        // Get personality-specific response
        const response = personalityService.getPersonalityResponse(
          testAE.id,
          searchResults[0].definition,
          { questionType: 'glossary' }
        );
        expect(response.tone).toBe('conversational');
        expect(response.content).toBeTruthy();

        // Track learning progress
        await gamificationService.recordLearningActivity(testAE.id, {
          type: 'glossary_lookup',
          topic: question,
          timeSpent: 120,
          completed: true
        });
      }

      // Step 4: Complete first "Chop It Up" session
      const chopSession = await chopItUpService.startSession(testAE.id, {
        personality: 'aunt_martha',
        duration: 600, // 10 minutes
        focusArea: 'basic_concepts'
      });

      expect(chopSession.sessionId).toBeTruthy();
      expect(chopSession.personality).toBe('aunt_martha');

      // Simulate answering questions
      const questions = await chopItUpService.getSessionQuestions(chopSession.sessionId);
      expect(questions.length).toBeGreaterThan(0);

      for (const question of questions.slice(0, 5)) {
        await chopItUpService.submitAnswer(chopSession.sessionId, question.id, {
          answer: 'Test answer',
          timeSpent: 30
        });
      }

      const completedSession = await chopItUpService.completeSession(chopSession.sessionId);
      expect(completedSession.completed).toBe(true);
      expect(completedSession.score).toBeGreaterThan(0);

      // Step 5: Check gamification progress
      const progress = await gamificationService.getUserProgress(testAE.id);
      expect(progress.totalXP).toBeGreaterThan(0);
      expect(progress.level).toBeGreaterThanOrEqual(1);
      expect(progress.badges.length).toBeGreaterThan(0);

      // Step 6: Verify onboarding completion
      const onboardingStatus = await gamificationService.getOnboardingStatus(testAE.id);
      expect(onboardingStatus.completedSteps).toContain('personality_selection');
      expect(onboardingStatus.completedSteps).toContain('first_glossary_lookup');
      expect(onboardingStatus.completedSteps).toContain('first_chop_session');
    });

    it('should provide personalized learning path recommendations', async () => {
      // Simulate AE with specific knowledge gaps
      await gamificationService.recordLearningActivity(testAE.id, {
        type: 'quiz',
        topic: 'competitive_intelligence',
        score: 0.3, // Low score indicates knowledge gap
        completed: true
      });

      await gamificationService.recordLearningActivity(testAE.id, {
        type: 'quiz',
        topic: 'technical_concepts',
        score: 0.8, // High score indicates strength
        completed: true
      });

      const recommendations = await gamificationService.getPersonalizedRecommendations(testAE.id);

      // Should recommend competitive intelligence content
      const competitiveRec = recommendations.find(rec => 
        rec.topic === 'competitive_intelligence'
      );
      expect(competitiveRec).toBeTruthy();
      expect(competitiveRec?.priority).toBe('high');

      // Should not over-recommend technical content
      const technicalRecs = recommendations.filter(rec => 
        rec.topic === 'technical_concepts'
      );
      expect(technicalRecs.length).toBeLessThan(2);
    });
  });

  describe('Deal Preparation Workflow', () => {
    it('should support complete deal preparation process', async () => {
      const opportunityId = 'opp_deal_prep';
      
      // Step 1: AE opens opportunity in Attio
      const mockOpportunity = {
        id: opportunityId,
        name: 'Enterprise Workday Integration',
        stage: 'discovery',
        account: {
          name: 'TechCorp Inc',
          domain: 'techcorp.com',
          industry: 'Technology'
        },
        competitors: ['MuleSoft', 'direct integration'],
        contacts: [
          {
            id: 'contact_123',
            firstName: 'Sarah',
            lastName: 'Johnson',
            title: 'VP of Engineering',
            email: 'sarah@techcorp.com'
          }
        ]
      };

      vi.mocked(attioService.getContextualIntelligence).mockResolvedValue({
        opportunityId,
        accountIntel: {
          name: mockOpportunity.account.name,
          domain: mockOpportunity.account.domain,
          industry: mockOpportunity.account.industry,
          techStack: ['Workday', 'Salesforce', 'Slack'],
          competitors: mockOpportunity.competitors,
          keyPersonnel: mockOpportunity.contacts,
          recentNews: ['Company raised Series B funding']
        },
        competitiveIntel: {
          threats: ['MuleSoft has enterprise credibility'],
          advantages: ['Unified API approach', 'Better developer experience'],
          objections: ['Integration complexity concerns'],
          positioning: ['Focus on maintenance savings', 'Highlight AI agent enablement']
        },
        coachingSuggestions: [
          {
            id: 'coaching_123',
            opportunityId,
            type: 'competitive_intel',
            priority: 'high',
            title: 'Competitive Positioning Against MuleSoft',
            description: 'Focus on unified API benefits',
            actionItems: ['Demonstrate API simplicity', 'Show TCO comparison'],
            personality: 'jonny_sales',
            createdAt: new Date().toISOString()
          }
        ],
        nextSteps: [
          'Schedule technical deep-dive',
          'Prepare ROI analysis',
          'Set up proof-of-concept'
        ]
      });

      // Step 2: Get contextual intelligence
      const intelligence = await attioService.getContextualIntelligence(opportunityId, 'jonny_sales');
      
      expect(intelligence.accountIntel.techStack).toContain('Workday');
      expect(intelligence.competitiveIntel.threats.length).toBeGreaterThan(0);
      expect(intelligence.coachingSuggestions.length).toBeGreaterThan(0);

      // Step 3: Get relevant GoLinks resources
      const context = {
        dealStage: 'discovery' as const,
        competitors: mockOpportunity.competitors,
        industry: mockOpportunity.account.industry,
        aeId: testAE.id
      };

      const goLinkRecommendations = await goLinksService.getContextualRecommendations(context);
      
      expect(goLinkRecommendations.length).toBeGreaterThan(0);
      
      // Should include competitive content for MuleSoft
      const mulesoftContent = goLinkRecommendations.find(rec => 
        rec.competitorRelevant === 'MuleSoft' || 
        rec.title.toLowerCase().includes('mulesoft')
      );
      expect(mulesoftContent).toBeTruthy();

      // Step 4: Look up technical terms
      const technicalTerms = ['unified API', 'Workday integration', 'SOAP vs REST'];
      
      for (const term of technicalTerms) {
        const glossaryResults = await glossaryService.searchTerms(term);
        expect(glossaryResults.length).toBeGreaterThan(0);

        // Get personality-specific explanation
        const explanation = personalityService.getPersonalityResponse(
          testAE.id,
          glossaryResults[0].definition,
          { 
            questionType: 'technical',
            dealStage: 'discovery',
            competitorMentioned: 'MuleSoft'
          }
        );
        
        expect(explanation.tone).toBe('conversational');
        expect(explanation.content).toContain(term);
      }

      // Step 5: Get competitive intelligence
      const competitiveIntel = await competitiveService.getCompetitiveAnalysis({
        competitor: 'MuleSoft',
        context: 'enterprise_integration',
        dealStage: 'discovery'
      });

      expect(competitiveIntel.competitor).toBe('MuleSoft');
      expect(competitiveIntel.strengths.length).toBeGreaterThan(0);
      expect(competitiveIntel.weaknesses.length).toBeGreaterThan(0);
      expect(competitiveIntel.positioning.length).toBeGreaterThan(0);

      // Step 6: Track preparation activities
      await gamificationService.recordLearningActivity(testAE.id, {
        type: 'deal_preparation',
        topic: 'competitive_analysis',
        dealId: opportunityId,
        timeSpent: 1800, // 30 minutes
        completed: true
      });

      const progress = await gamificationService.getUserProgress(testAE.id);
      expect(progress.recentActivities).toContainEqual(
        expect.objectContaining({
          type: 'deal_preparation',
          dealId: opportunityId
        })
      );
    });

    it('should adapt recommendations based on deal stage progression', async () => {
      const opportunityId = 'opp_progression';
      const stages = ['discovery', 'demo', 'proposal', 'negotiation', 'closing'];

      for (const stage of stages) {
        const context = {
          dealStage: stage as any,
          competitors: ['MuleSoft'],
          aeId: testAE.id
        };

        // Get stage-appropriate resources
        const recommendations = await goLinksService.getContextualRecommendations(context);
        
        expect(recommendations.length).toBeGreaterThan(0);
        
        // Verify stage-appropriate content
        if (stage === 'demo') {
          const demoContent = recommendations.find(rec => 
            rec.type === 'demo_material' || 
            rec.title.toLowerCase().includes('demo')
          );
          expect(demoContent).toBeTruthy();
        }

        if (stage === 'proposal') {
          const proposalContent = recommendations.find(rec => 
            rec.type === 'roi_calculator' || 
            rec.title.toLowerCase().includes('roi') ||
            rec.title.toLowerCase().includes('proposal')
          );
          expect(proposalContent).toBeTruthy();
        }

        if (stage === 'negotiation') {
          const negotiationContent = recommendations.find(rec => 
            rec.type === 'objection_handling' || 
            rec.title.toLowerCase().includes('objection') ||
            rec.title.toLowerCase().includes('negotiation')
          );
          expect(negotiationContent).toBeTruthy();
        }
      }
    });
  });

  describe('Objection Handling Workflow', () => {
    it('should provide comprehensive objection handling support', async () => {
      const commonObjections = [
        'Too expensive compared to building in-house',
        'We already have MuleSoft',
        'Security concerns with third-party APIs',
        'Integration seems too complex',
        'Not sure about ROI'
      ];

      for (const objection of commonObjections) {
        // Step 1: Get personality-specific objection handling
        const response = personalityService.handleObjection(testAE.id, objection, {
          questionType: 'objection',
          dealStage: 'negotiation',
          competitorMentioned: 'MuleSoft'
        });

        expect(response.content).toBeTruthy();
        expect(response.suggestions.length).toBeGreaterThan(0);
        expect(response.confidence).toBeGreaterThan(70);

        // Step 2: Get supporting resources
        const context = {
          dealStage: 'negotiation' as const,
          painPoints: [objection.toLowerCase()],
          aeId: testAE.id
        };

        const supportingResources = await goLinksService.getContextualRecommendations(context);
        
        // Should provide relevant battle cards or objection handling content
        const objectionContent = supportingResources.find(rec => 
          rec.category === 'objection_handling' ||
          rec.type === 'battle_card' ||
          rec.title.toLowerCase().includes('objection')
        );

        if (objectionContent) {
          expect(objectionContent.personalityDelivery.jonny).toBeTruthy();
        }

        // Step 3: Practice with Chop It Up
        const practiceSession = await chopItUpService.startSession(testAE.id, {
          personality: 'hockey_coach',
          duration: 300, // 5 minutes
          focusArea: 'objection_handling',
          specificObjection: objection
        });

        expect(practiceSession.sessionId).toBeTruthy();
        expect(practiceSession.focusArea).toBe('objection_handling');

        // Step 4: Track objection handling practice
        await gamificationService.recordLearningActivity(testAE.id, {
          type: 'objection_practice',
          topic: 'objection_handling',
          specificObjection: objection,
          timeSpent: 300,
          completed: true
        });
      }

      // Verify overall objection handling progress
      const progress = await gamificationService.getUserProgress(testAE.id);
      const objectionActivities = progress.recentActivities.filter(activity => 
        activity.type === 'objection_practice'
      );

      expect(objectionActivities.length).toBe(commonObjections.length);
    });
  });

  describe('Competitive Intelligence Workflow', () => {
    it('should provide comprehensive competitive intelligence', async () => {
      const competitors = ['MuleSoft', 'Zapier', 'Workato', 'direct integration'];

      for (const competitor of competitors) {
        // Step 1: Get competitive analysis
        const analysis = await competitiveService.getCompetitiveAnalysis({
          competitor,
          context: 'enterprise_integration',
          dealStage: 'demo'
        });

        expect(analysis.competitor).toBe(competitor);
        expect(analysis.strengths.length).toBeGreaterThan(0);
        expect(analysis.weaknesses.length).toBeGreaterThan(0);

        // Step 2: Get "Haterade" unfiltered feedback
        const haterade = await competitiveService.getHateradeIntelligence(competitor);
        
        expect(haterade.competitor).toBe(competitor);
        expect(haterade.marketFeedback.negative.length).toBeGreaterThan(0);
        expect(haterade.marketFeedback.positive.length).toBeGreaterThan(0);
        expect(haterade.actionableInsights.length).toBeGreaterThan(0);

        // Step 3: Get personality-specific delivery
        const jonnyDelivery = personalityService.getPersonalityResponse(
          testAE.id,
          `Competitive analysis for ${competitor}`,
          {
            questionType: 'competitive',
            competitorMentioned: competitor
          }
        );

        expect(jonnyDelivery.tone).toBe('conversational');
        expect(jonnyDelivery.content.toLowerCase()).toContain(competitor.toLowerCase());

        // Step 4: Get supporting battle cards
        const battleCards = await goLinksService.searchGoLinks({
          query: competitor,
          category: 'competitive'
        });

        const relevantCard = battleCards.find(card => 
          card.competitorRelevant === competitor ||
          card.shortName.toLowerCase().includes(competitor.toLowerCase())
        );

        if (relevantCard) {
          expect(relevantCard.category).toBe('competitive');
        }
      }
    });

    it('should track competitive intelligence usage and effectiveness', async () => {
      const competitor = 'MuleSoft';
      const dealContext = {
        dealStage: 'demo' as const,
        competitors: [competitor],
        aeId: testAE.id
      };

      // Use competitive intelligence
      await competitiveService.getCompetitiveAnalysis({
        competitor,
        context: 'enterprise_integration',
        dealStage: 'demo'
      });

      // Track usage
      await goLinksService.trackUsage('mulesoft-battle-card', testAE.id, dealContext);

      // Record positive outcome
      await goLinksService.recordFeedback(
        'mulesoft-battle-card',
        testAE.id,
        'helpful',
        'Helped overcome technical objections in demo'
      );

      // Check analytics
      const analytics = await goLinksService.getAnalytics();
      
      const mulesoftCard = analytics.topPerformingLinks.find(link => 
        link.goLink.shortName === 'mulesoft-battle-card'
      );

      if (mulesoftCard) {
        expect(mulesoftCard.effectivenessScore).toBeGreaterThan(0.5);
      }
    });
  });

  describe('Learning and Development Workflow', () => {
    it('should support continuous learning journey', async () => {
      // Step 1: Complete multiple Chop It Up sessions
      const personalities = ['aunt_martha', 'hockey_coach', 'tennjed'];
      const focusAreas = ['basic_concepts', 'competitive_intelligence', 'technical_objections'];

      for (let i = 0; i < personalities.length; i++) {
        const session = await chopItUpService.startSession(testAE.id, {
          personality: personalities[i] as any,
          duration: 600,
          focusArea: focusAreas[i] as any
        });

        // Complete session with good performance
        const questions = await chopItUpService.getSessionQuestions(session.sessionId);
        
        for (const question of questions.slice(0, 8)) {
          await chopItUpService.submitAnswer(session.sessionId, question.id, {
            answer: 'Correct answer',
            timeSpent: 20,
            correct: true
          });
        }

        const completed = await chopItUpService.completeSession(session.sessionId);
        expect(completed.score).toBeGreaterThan(0.7);
      }

      // Step 2: Check gamification progress
      const progress = await gamificationService.getUserProgress(testAE.id);
      
      expect(progress.level).toBeGreaterThan(1);
      expect(progress.totalXP).toBeGreaterThan(1000);
      expect(progress.badges.length).toBeGreaterThan(2);

      // Should have earned session completion badges
      const sessionBadges = progress.badges.filter(badge => 
        badge.type === 'session_completion'
      );
      expect(sessionBadges.length).toBe(3);

      // Step 3: Check knowledge gap analysis
      const gapAnalysis = await gamificationService.getKnowledgeGapAnalysis(testAE.id);
      
      expect(gapAnalysis.strengths.length).toBeGreaterThan(0);
      expect(gapAnalysis.improvementAreas.length).toBeGreaterThanOrEqual(0);
      expect(gapAnalysis.recommendations.length).toBeGreaterThan(0);

      // Step 4: Get personalized learning recommendations
      const recommendations = await gamificationService.getPersonalizedRecommendations(testAE.id);
      
      expect(recommendations.length).toBeGreaterThan(0);
      recommendations.forEach(rec => {
        expect(rec.topic).toBeTruthy();
        expect(rec.priority).toMatch(/high|medium|low/);
        expect(rec.estimatedTime).toBeGreaterThan(0);
      });
    });

    it('should correlate learning with sales performance', async () => {
      // Simulate learning activities
      const learningActivities = [
        { type: 'glossary_lookup', topic: 'unified_api', timeSpent: 300 },
        { type: 'chop_session', topic: 'competitive_intelligence', score: 0.85 },
        { type: 'objection_practice', topic: 'pricing_objections', timeSpent: 600 },
        { type: 'competitive_analysis', topic: 'mulesoft_comparison', timeSpent: 900 }
      ];

      for (const activity of learningActivities) {
        await gamificationService.recordLearningActivity(testAE.id, {
          ...activity,
          completed: true
        } as any);
      }

      // Simulate deal outcomes
      const dealOutcomes = [
        { dealId: 'deal_1', outcome: 'won', value: 50000 },
        { dealId: 'deal_2', outcome: 'won', value: 75000 },
        { dealId: 'deal_3', outcome: 'lost', value: 30000 }
      ];

      for (const deal of dealOutcomes) {
        await gamificationService.recordDealOutcome(testAE.id, deal);
      }

      // Get ROI correlation
      const roiAnalysis = await gamificationService.getROICorrelation(testAE.id);
      
      expect(roiAnalysis.totalLearningTime).toBeGreaterThan(0);
      expect(roiAnalysis.dealMetrics.totalValue).toBe(155000);
      expect(roiAnalysis.dealMetrics.winRate).toBeCloseTo(0.67, 1);
      expect(roiAnalysis.correlationScore).toBeGreaterThan(0);
    });
  });

  describe('Team Collaboration Workflow', () => {
    it('should support peer learning and content sharing', async () => {
      const highPerformingAE = 'ae-high-performer';
      
      // High performer creates content
      const peerContent = await gamificationService.createPeerContent(highPerformingAE, {
        title: 'How I Handle Workday Integration Objections',
        content: 'Here\'s my proven approach to handling technical objections...',
        category: 'objection_handling',
        tags: ['workday', 'technical', 'objections'],
        dealContext: {
          industry: 'enterprise',
          competitors: ['MuleSoft'],
          dealSize: 'large'
        }
      });

      expect(peerContent.id).toBeTruthy();
      expect(peerContent.author).toBe(highPerformingAE);

      // Other AEs can discover and rate the content
      const contentRecommendations = await gamificationService.getPeerContentRecommendations(testAE.id, {
        category: 'objection_handling',
        tags: ['workday']
      });

      const relevantContent = contentRecommendations.find(content => 
        content.id === peerContent.id
      );
      expect(relevantContent).toBeTruthy();

      // Rate the content
      await gamificationService.ratePeerContent(testAE.id, peerContent.id, {
        rating: 5,
        feedback: 'Very helpful for my Workday deals'
      });

      // Check content effectiveness
      const contentAnalytics = await gamificationService.getPeerContentAnalytics(peerContent.id);
      expect(contentAnalytics.averageRating).toBe(5);
      expect(contentAnalytics.totalViews).toBe(1);
      expect(contentAnalytics.helpfulVotes).toBe(1);
    });

    it('should enable team knowledge sharing through leaderboards', async () => {
      const teamMembers = ['ae-1', 'ae-2', 'ae-3', testAE.id];

      // Simulate different performance levels
      for (let i = 0; i < teamMembers.length; i++) {
        const aeId = teamMembers[i];
        const performanceLevel = (i + 1) * 250; // Different XP levels

        await gamificationService.recordLearningActivity(aeId, {
          type: 'chop_session',
          topic: 'competitive_intelligence',
          score: 0.8,
          timeSpent: 600,
          completed: true
        });

        // Manually set XP for testing
        await gamificationService.updateUserXP(aeId, performanceLevel);
      }

      // Get team leaderboard
      const leaderboard = await gamificationService.getTeamLeaderboard('enterprise');
      
      expect(leaderboard.length).toBe(4);
      expect(leaderboard[0].totalXP).toBeGreaterThan(leaderboard[1].totalXP);
      expect(leaderboard[1].totalXP).toBeGreaterThan(leaderboard[2].totalXP);

      // Top performer should be ae-3
      expect(leaderboard[0].aeId).toBe('ae-3');
      expect(leaderboard[0].totalXP).toBe(1000);
    });
  });

  describe('Performance Analytics Workflow', () => {
    it('should provide comprehensive performance insights', async () => {
      // Simulate comprehensive AE activity over time
      const activities = [
        { type: 'glossary_lookup', count: 25, avgTime: 120 },
        { type: 'chop_session', count: 8, avgScore: 0.78 },
        { type: 'objection_practice', count: 15, avgTime: 300 },
        { type: 'competitive_analysis', count: 12, avgTime: 600 },
        { type: 'deal_preparation', count: 6, avgTime: 1800 }
      ];

      for (const activity of activities) {
        for (let i = 0; i < activity.count; i++) {
          await gamificationService.recordLearningActivity(testAE.id, {
            type: activity.type as any,
            topic: 'general',
            timeSpent: activity.avgTime,
            score: (activity as any).avgScore || undefined,
            completed: true
          });
        }
      }

      // Get comprehensive analytics
      const analytics = await gamificationService.getUserAnalytics(testAE.id);
      
      expect(analytics.totalActivities).toBe(66);
      expect(analytics.totalTimeSpent).toBeGreaterThan(20000);
      expect(analytics.averageSessionScore).toBeCloseTo(0.78, 1);
      
      // Activity breakdown
      expect(analytics.activityBreakdown.glossary_lookup).toBe(25);
      expect(analytics.activityBreakdown.chop_session).toBe(8);
      expect(analytics.activityBreakdown.objection_practice).toBe(15);

      // Trends over time
      expect(analytics.weeklyTrends.length).toBeGreaterThan(0);
      expect(analytics.monthlyProgress.length).toBeGreaterThan(0);

      // Skill development
      expect(analytics.skillDevelopment.length).toBeGreaterThan(0);
      analytics.skillDevelopment.forEach(skill => {
        expect(skill.skillName).toBeTruthy();
        expect(skill.currentLevel).toBeGreaterThanOrEqual(1);
        expect(skill.progressToNext).toBeGreaterThanOrEqual(0);
      });
    });
  });
});