/**
 * Main Agent Integration Service
 * Coordinates all agent components into a cohesive experience
 */

import { PersonalityService } from '../personality/service';
import { GlossaryService } from '../glossary/service';
import { CompetitiveIntelligenceService } from '../competitive-intelligence/service';
import { ChopItUpService } from '../chop-it-up/service';
import { AttioService } from '../attio/service';
import { GoLinksService } from '../golinks/service';
import { SalesIntelligenceService } from '../sales-intelligence/service';
import { GamificationService } from '../gamification/service';
import { PeerContentService } from '../peer-content/service';
import { ExpertContentService } from '../expert-content/service';
import { AnalyticsService } from '../analytics/service';
import { logger } from '../utils/logger';
import { ErrorHandler } from '../utils/error-handler';

export interface AgentContext {
  userId: string;
  personality: 'standard' | 'jonny_sales';
  currentDeal?: {
    id: string;
    stage: string;
    competitors: string[];
    accountId: string;
  };
  customerContext?: {
    domain: string;
    industry: string;
    techStack: string[];
  };
  sessionType?: 'glossary' | 'competitive' | 'chop-it-up' | 'coaching' | 'onboarding';
}

export interface AgentResponse {
  content: string;
  personality: string;
  suggestions?: string[];
  resources?: Array<{
    title: string;
    url: string;
    type: 'golink' | 'document' | 'competitive' | 'expert';
  }>;
  analytics?: {
    interaction: string;
    context: string;
    timestamp: Date;
  };
}

export class AgentIntegrationService {
  private personalityService: PersonalityService;
  private glossaryService: GlossaryService;
  private competitiveService: CompetitiveIntelligenceService;
  private chopItUpService: ChopItUpService;
  private attioService: AttioService;
  private goLinksService: GoLinksService;
  private salesIntelService: SalesIntelligenceService;
  private gamificationService: GamificationService;
  private peerContentService: PeerContentService;
  private expertContentService: ExpertContentService;
  private analyticsService: AnalyticsService;
  private errorHandler: ErrorHandler;

  constructor() {
    this.personalityService = new PersonalityService();
    this.glossaryService = new GlossaryService();
    this.competitiveService = new CompetitiveIntelligenceService();
    this.chopItUpService = new ChopItUpService();
    this.attioService = new AttioService();
    this.goLinksService = new GoLinksService();
    this.salesIntelService = new SalesIntelligenceService();
    this.gamificationService = new GamificationService();
    this.peerContentService = new PeerContentService();
    this.expertContentService = new ExpertContentService();
    this.analyticsService = new AnalyticsService();
    this.errorHandler = new ErrorHandler();
  }

  /**
   * Main agent interaction handler
   */
  async handleAgentQuery(
    query: string,
    context: AgentContext
  ): Promise<AgentResponse> {
    try {
      logger.info('Agent query received', { 
        userId: context.userId, 
        query: query.substring(0, 100),
        personality: context.personality,
        sessionType: context.sessionType 
      });

      // Track interaction for analytics
      await this.analyticsService.trackInteraction({
        userId: context.userId,
        type: 'agent_query',
        content: query,
        context: context.sessionType || 'general',
        timestamp: new Date()
      });

      // Determine query type and route to appropriate service
      const queryType = this.classifyQuery(query, context);
      let response: AgentResponse;

      switch (queryType) {
        case 'glossary':
          response = await this.handleGlossaryQuery(query, context);
          break;
        case 'competitive':
          response = await this.handleCompetitiveQuery(query, context);
          break;
        case 'coaching':
          response = await this.handleCoachingQuery(query, context);
          break;
        case 'deal_context':
          response = await this.handleDealContextQuery(query, context);
          break;
        case 'learning':
          response = await this.handleLearningQuery(query, context);
          break;
        default:
          response = await this.handleGeneralQuery(query, context);
      }

      // Apply personality filter to response
      response.content = await this.personalityService.applyPersonality(
        response.content,
        context.personality,
        {
          context: context.sessionType || 'general',
          dealStage: context.currentDeal?.stage,
          industry: context.customerContext?.industry
        }
      );

      // Add contextual resources
      response.resources = await this.getContextualResources(query, context);

      // Track successful response
      await this.analyticsService.trackInteraction({
        userId: context.userId,
        type: 'agent_response',
        content: response.content.substring(0, 200),
        context: queryType,
        timestamp: new Date()
      });

      return response;

    } catch (error) {
      return this.errorHandler.handleAgentError(error, context);
    }
  }

  /**
   * Initialize agent for new user session
   */
  async initializeAgentSession(context: AgentContext): Promise<{
    welcomeMessage: string;
    suggestedActions: string[];
    personalityOptions: Array<{ id: string; name: string; description: string }>;
  }> {
    try {
      const personalityOptions = await this.personalityService.getPersonalityOptions();
      
      const welcomeMessage = context.personality === 'jonny_sales' 
        ? "Hey there! Jonny Sales here, ready to help you crush it. Better to be a smart ass than a dumb ass - so ask me anything you need to know. What's on your mind?"
        : "Welcome to your AE Productivity Agent. I'm here to help you with glossary terms, competitive intelligence, deal coaching, and more. How can I assist you today?";

      const suggestedActions = await this.getSuggestedActions(context);

      return {
        welcomeMessage,
        suggestedActions,
        personalityOptions
      };

    } catch (error) {
      logger.error('Failed to initialize agent session', { error, context });
      throw error;
    }
  }

  /**
   * Get contextual suggestions based on current context
   */
  private async getSuggestedActions(context: AgentContext): Promise<string[]> {
    const suggestions: string[] = [];

    // Deal-specific suggestions
    if (context.currentDeal) {
      suggestions.push(`Get competitive intelligence for ${context.currentDeal.competitors.join(', ')}`);
      suggestions.push(`Review objection handling for ${context.currentDeal.stage} stage`);
    }

    // Customer-specific suggestions
    if (context.customerContext) {
      suggestions.push(`Research ${context.customerContext.industry} industry trends`);
      suggestions.push(`Analyze tech stack: ${context.customerContext.techStack.slice(0, 3).join(', ')}`);
    }

    // General suggestions
    suggestions.push('Start a "Chop It Up" learning session');
    suggestions.push('Get today\'s Haterade competitive intelligence');
    suggestions.push('Review glossary terms for upcoming calls');

    return suggestions.slice(0, 5); // Limit to 5 suggestions
  }

  /**
   * Classify query type for routing
   */
  private classifyQuery(query: string, context: AgentContext): string {
    const lowerQuery = query.toLowerCase();

    if (lowerQuery.includes('define') || lowerQuery.includes('what is') || lowerQuery.includes('meaning')) {
      return 'glossary';
    }
    if (lowerQuery.includes('competitor') || lowerQuery.includes('vs') || lowerQuery.includes('haterade')) {
      return 'competitive';
    }
    if (lowerQuery.includes('objection') || lowerQuery.includes('coaching') || lowerQuery.includes('help me')) {
      return 'coaching';
    }
    if (context.currentDeal || lowerQuery.includes('deal') || lowerQuery.includes('opportunity')) {
      return 'deal_context';
    }
    if (lowerQuery.includes('learn') || lowerQuery.includes('chop it up') || lowerQuery.includes('quiz')) {
      return 'learning';
    }

    return 'general';
  }

  /**
   * Handle glossary-related queries
   */
  private async handleGlossaryQuery(query: string, context: AgentContext): Promise<AgentResponse> {
    const searchResults = await this.glossaryService.searchTerms(query, {
      limit: 5,
      includeRelated: true
    });

    if (searchResults.length === 0) {
      return {
        content: "I couldn't find any matching terms. Would you like me to search for related concepts or escalate to sales engineering?",
        personality: context.personality,
        suggestions: ['Search related terms', 'Contact sales engineering', 'Add new term request']
      };
    }

    const primaryTerm = searchResults[0];
    const relatedTerms = searchResults.slice(1);

    return {
      content: `**${primaryTerm.name}**: ${primaryTerm.definition}\n\n${primaryTerm.salesContext || ''}`,
      personality: context.personality,
      suggestions: relatedTerms.map(term => `Learn about ${term.name}`)
    };
  }

  /**
   * Handle competitive intelligence queries
   */
  private async handleCompetitiveQuery(query: string, context: AgentContext): Promise<AgentResponse> {
    const competitors = context.currentDeal?.competitors || ['general'];
    const intelligence = await this.competitiveService.getCompetitiveIntelligence(competitors[0]);

    return {
      content: intelligence.summary,
      personality: context.personality,
      suggestions: [
        'Get more Haterade intelligence',
        'Review objection handling',
        'See win/loss analysis'
      ]
    };
  }

  /**
   * Handle coaching and objection queries
   */
  private async handleCoachingQuery(query: string, context: AgentContext): Promise<AgentResponse> {
    // Get relevant peer content
    const peerContent = await this.peerContentService.getRecommendations({
      userId: context.userId,
      context: query,
      limit: 3
    });

    // Get expert content
    const expertContent = await this.expertContentService.getRecommendations({
      topic: query,
      limit: 2
    });

    return {
      content: "Here's some coaching guidance based on your question...",
      personality: context.personality,
      suggestions: [
        ...peerContent.map(content => content.title),
        ...expertContent.map(content => content.title)
      ]
    };
  }

  /**
   * Handle deal context queries
   */
  private async handleDealContextQuery(query: string, context: AgentContext): Promise<AgentResponse> {
    if (!context.currentDeal) {
      return {
        content: "I don't have context about your current deal. Please provide deal information or access this through Attio.",
        personality: context.personality,
        suggestions: ['Open Attio integration', 'Provide deal context']
      };
    }

    // Get deal-specific intelligence
    const dealIntel = await this.attioService.getDealIntelligence(context.currentDeal.id);
    
    return {
      content: `Based on your ${context.currentDeal.stage} stage deal: ${dealIntel.summary}`,
      personality: context.personality,
      suggestions: dealIntel.suggestedActions
    };
  }

  /**
   * Handle learning queries
   */
  private async handleLearningQuery(query: string, context: AgentContext): Promise<AgentResponse> {
    const gamificationData = await this.gamificationService.getUserProgress(context.userId);
    
    return {
      content: `Your current learning progress: Level ${gamificationData.level} with ${gamificationData.xp} XP. Ready for a challenge?`,
      personality: context.personality,
      suggestions: [
        'Start Chop It Up session',
        'Take knowledge quiz',
        'Review learning gaps'
      ]
    };
  }

  /**
   * Handle general queries
   */
  private async handleGeneralQuery(query: string, context: AgentContext): Promise<AgentResponse> {
    return {
      content: "I'm here to help with glossary terms, competitive intelligence, deal coaching, and learning. What specific area would you like to explore?",
      personality: context.personality,
      suggestions: [
        'Search glossary terms',
        'Get competitive intelligence',
        'Start coaching session',
        'Begin learning module'
      ]
    };
  }

  /**
   * Get contextual resources for the response
   */
  private async getContextualResources(query: string, context: AgentContext): Promise<AgentResponse['resources']> {
    const resources: AgentResponse['resources'] = [];

    try {
      // Add relevant GoLinks
      const goLinks = await this.goLinksService.getContextualLinks({
        query,
        dealStage: context.currentDeal?.stage,
        industry: context.customerContext?.industry
      });

      resources.push(...goLinks.map(link => ({
        title: link.title,
        url: link.url,
        type: 'golink' as const
      })));

      // Add competitive resources if relevant
      if (query.toLowerCase().includes('competitor') || context.currentDeal?.competitors) {
        resources.push({
          title: 'Haterade Competitive Intelligence',
          url: '/competitive-intelligence',
          type: 'competitive'
        });
      }

      return resources.slice(0, 5); // Limit to 5 resources

    } catch (error) {
      logger.error('Failed to get contextual resources', { error, query, context });
      return [];
    }
  }
}

export const agentIntegration = new AgentIntegrationService();