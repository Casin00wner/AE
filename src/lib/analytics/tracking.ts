import { analyticsService } from './service';
import { AgentInteraction } from './types';

export class UsageTracker {
  private sessionId: string;
  private userId: string;
  private startTime: number;

  constructor(userId: string) {
    this.userId = userId;
    this.sessionId = this.generateSessionId();
    this.startTime = Date.now();
  }

  async trackInteraction(
    interactionType: AgentInteraction['interactionType'],
    personality: 'standard' | 'jonny_sales',
    content: string,
    response: string,
    context?: AgentInteraction['context'],
    metadata?: Record<string, any>
  ): Promise<void> {
    const duration = Date.now() - this.startTime;
    
    await analyticsService.trackInteraction({
      userId: this.userId,
      sessionId: this.sessionId,
      interactionType,
      personality,
      content,
      response,
      context,
      metadata,
      duration
    });
  }

  async trackSearch(query: string, results: any[], personality: 'standard' | 'jonny_sales'): Promise<void> {
    await this.trackInteraction(
      'search',
      personality,
      query,
      `Found ${results.length} results`,
      undefined,
      { resultCount: results.length, searchQuery: query }
    );
  }

  async trackGlossaryLookup(
    term: string, 
    definition: string, 
    personality: 'standard' | 'jonny_sales',
    category?: string
  ): Promise<void> {
    await this.trackInteraction(
      'glossary_lookup',
      personality,
      term,
      definition,
      { category },
      { termLength: definition.length }
    );
  }

  async trackQuestion(
    question: string, 
    answer: string, 
    personality: 'standard' | 'jonny_sales',
    context?: AgentInteraction['context']
  ): Promise<void> {
    await this.trackInteraction(
      'question',
      personality,
      question,
      answer,
      context,
      { questionLength: question.length, answerLength: answer.length }
    );
  }

  async trackPersonalitySwitch(
    fromPersonality: 'standard' | 'jonny_sales',
    toPersonality: 'standard' | 'jonny_sales',
    reason?: string
  ): Promise<void> {
    await this.trackInteraction(
      'personality_switch',
      toPersonality,
      `Switched from ${fromPersonality} to ${toPersonality}`,
      `Personality changed successfully`,
      undefined,
      { fromPersonality, toPersonality, reason }
    );
  }

  async trackChopItUpSession(
    personality: 'standard' | 'jonny_sales',
    coachPersonality: string,
    questionsAnswered: number,
    correctAnswers: number,
    sessionDuration: number
  ): Promise<void> {
    await this.trackInteraction(
      'chop_it_up',
      personality,
      `Chop It Up session with ${coachPersonality}`,
      `Answered ${correctAnswers}/${questionsAnswered} correctly`,
      undefined,
      {
        coachPersonality,
        questionsAnswered,
        correctAnswers,
        accuracy: correctAnswers / questionsAnswered,
        sessionDuration
      }
    );
  }

  async trackCompetitiveIntel(
    competitor: string,
    intelType: string,
    personality: 'standard' | 'jonny_sales',
    dealId?: string
  ): Promise<void> {
    await this.trackInteraction(
      'competitive_intel',
      personality,
      `Competitive intelligence request for ${competitor}`,
      `Provided ${intelType} intelligence`,
      { competitorId: competitor, dealId },
      { intelType }
    );
  }

  async trackDocumentAccess(
    documentId: string,
    documentType: string,
    personality: 'standard' | 'jonny_sales',
    timeSpent?: number
  ): Promise<void> {
    await this.trackInteraction(
      'document_access',
      personality,
      `Accessed document ${documentId}`,
      `Document opened successfully`,
      undefined,
      { documentId, documentType, timeSpent }
    );
  }

  async trackSatisfaction(interactionId: string, rating: number): Promise<void> {
    // Update the satisfaction rating for a specific interaction
    // This would typically update the database record
    console.log(`Satisfaction rating ${rating} recorded for interaction ${interactionId}`);
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// React hook for usage tracking
export function useUsageTracker(userId: string) {
  const tracker = new UsageTracker(userId);
  
  return {
    trackSearch: tracker.trackSearch.bind(tracker),
    trackGlossaryLookup: tracker.trackGlossaryLookup.bind(tracker),
    trackQuestion: tracker.trackQuestion.bind(tracker),
    trackPersonalitySwitch: tracker.trackPersonalitySwitch.bind(tracker),
    trackChopItUpSession: tracker.trackChopItUpSession.bind(tracker),
    trackCompetitiveIntel: tracker.trackCompetitiveIntel.bind(tracker),
    trackDocumentAccess: tracker.trackDocumentAccess.bind(tracker),
    trackSatisfaction: tracker.trackSatisfaction.bind(tracker)
  };
}

// Middleware for automatic tracking
export function withUsageTracking<T extends (...args: any[]) => any>(
  fn: T,
  tracker: UsageTracker,
  interactionType: AgentInteraction['interactionType'],
  personality: 'standard' | 'jonny_sales'
): T {
  return ((...args: Parameters<T>) => {
    const startTime = Date.now();
    
    try {
      const result = fn(...args);
      
      // Handle both sync and async functions
      if (result instanceof Promise) {
        return result.then((value) => {
          const duration = Date.now() - startTime;
          tracker.trackInteraction(
            interactionType,
            personality,
            JSON.stringify(args),
            JSON.stringify(value),
            undefined,
            { duration, success: true }
          );
          return value;
        }).catch((error) => {
          const duration = Date.now() - startTime;
          tracker.trackInteraction(
            interactionType,
            personality,
            JSON.stringify(args),
            error.message,
            undefined,
            { duration, success: false, error: error.message }
          );
          throw error;
        });
      } else {
        const duration = Date.now() - startTime;
        tracker.trackInteraction(
          interactionType,
          personality,
          JSON.stringify(args),
          JSON.stringify(result),
          undefined,
          { duration, success: true }
        );
        return result;
      }
    } catch (error) {
      const duration = Date.now() - startTime;
      tracker.trackInteraction(
        interactionType,
        personality,
        JSON.stringify(args),
        (error as Error).message,
        undefined,
        { duration, success: false, error: (error as Error).message }
      );
      throw error;
    }
  }) as T;
}