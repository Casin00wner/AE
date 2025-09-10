import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UsageTracker, withUsageTracking } from '../tracking';
import { analyticsService } from '../service';

// Mock the analytics service
vi.mock('../service', () => ({
  analyticsService: {
    trackInteraction: vi.fn()
  }
}));

describe('UsageTracker', () => {
  let tracker: UsageTracker;
  const mockTrackInteraction = vi.mocked(analyticsService.trackInteraction);

  beforeEach(() => {
    tracker = new UsageTracker('test-user');
    mockTrackInteraction.mockClear();
  });

  describe('trackSearch', () => {
    it('should track search interactions', async () => {
      const query = 'test query';
      const results = [{ id: 1 }, { id: 2 }];
      
      await tracker.trackSearch(query, results, 'standard');
      
      expect(mockTrackInteraction).toHaveBeenCalledWith({
        userId: 'test-user',
        sessionId: expect.stringContaining('session_'),
        interactionType: 'search',
        personality: 'standard',
        content: query,
        response: 'Found 2 results',
        context: undefined,
        metadata: { resultCount: 2, searchQuery: query },
        duration: expect.any(Number)
      });
    });
  });

  describe('trackGlossaryLookup', () => {
    it('should track glossary lookups', async () => {
      const term = 'API';
      const definition = 'Application Programming Interface';
      const category = 'technical';
      
      await tracker.trackGlossaryLookup(term, definition, 'jonny_sales', category);
      
      expect(mockTrackInteraction).toHaveBeenCalledWith({
        userId: 'test-user',
        sessionId: expect.stringContaining('session_'),
        interactionType: 'glossary_lookup',
        personality: 'jonny_sales',
        content: term,
        response: definition,
        context: { category },
        metadata: { termLength: definition.length },
        duration: expect.any(Number)
      });
    });

    it('should track glossary lookups without category', async () => {
      const term = 'API';
      const definition = 'Application Programming Interface';
      
      await tracker.trackGlossaryLookup(term, definition, 'standard');
      
      expect(mockTrackInteraction).toHaveBeenCalledWith({
        userId: 'test-user',
        sessionId: expect.stringContaining('session_'),
        interactionType: 'glossary_lookup',
        personality: 'standard',
        content: term,
        response: definition,
        context: { category: undefined },
        metadata: { termLength: definition.length },
        duration: expect.any(Number)
      });
    });
  });

  describe('trackQuestion', () => {
    it('should track question interactions', async () => {
      const question = 'How do I handle objections?';
      const answer = 'Here are some strategies...';
      const context = { dealId: 'deal123' };
      
      await tracker.trackQuestion(question, answer, 'jonny_sales', context);
      
      expect(mockTrackInteraction).toHaveBeenCalledWith({
        userId: 'test-user',
        sessionId: expect.stringContaining('session_'),
        interactionType: 'question',
        personality: 'jonny_sales',
        content: question,
        response: answer,
        context,
        metadata: { 
          questionLength: question.length, 
          answerLength: answer.length 
        },
        duration: expect.any(Number)
      });
    });
  });

  describe('trackPersonalitySwitch', () => {
    it('should track personality switches', async () => {
      await tracker.trackPersonalitySwitch('standard', 'jonny_sales', 'user preference');
      
      expect(mockTrackInteraction).toHaveBeenCalledWith({
        userId: 'test-user',
        sessionId: expect.stringContaining('session_'),
        interactionType: 'personality_switch',
        personality: 'jonny_sales',
        content: 'Switched from standard to jonny_sales',
        response: 'Personality changed successfully',
        context: undefined,
        metadata: { 
          fromPersonality: 'standard', 
          toPersonality: 'jonny_sales', 
          reason: 'user preference' 
        },
        duration: expect.any(Number)
      });
    });
  });

  describe('trackChopItUpSession', () => {
    it('should track Chop It Up sessions', async () => {
      await tracker.trackChopItUpSession(
        'jonny_sales',
        'Hockey Coach',
        10,
        8,
        600000
      );
      
      expect(mockTrackInteraction).toHaveBeenCalledWith({
        userId: 'test-user',
        sessionId: expect.stringContaining('session_'),
        interactionType: 'chop_it_up',
        personality: 'jonny_sales',
        content: 'Chop It Up session with Hockey Coach',
        response: 'Answered 8/10 correctly',
        context: undefined,
        metadata: {
          coachPersonality: 'Hockey Coach',
          questionsAnswered: 10,
          correctAnswers: 8,
          accuracy: 0.8,
          sessionDuration: 600000
        },
        duration: expect.any(Number)
      });
    });
  });

  describe('trackCompetitiveIntel', () => {
    it('should track competitive intelligence requests', async () => {
      await tracker.trackCompetitiveIntel(
        'Competitor X',
        'pricing',
        'standard',
        'deal456'
      );
      
      expect(mockTrackInteraction).toHaveBeenCalledWith({
        userId: 'test-user',
        sessionId: expect.stringContaining('session_'),
        interactionType: 'competitive_intel',
        personality: 'standard',
        content: 'Competitive intelligence request for Competitor X',
        response: 'Provided pricing intelligence',
        context: { competitorId: 'Competitor X', dealId: 'deal456' },
        metadata: { intelType: 'pricing' },
        duration: expect.any(Number)
      });
    });
  });

  describe('trackDocumentAccess', () => {
    it('should track document access', async () => {
      await tracker.trackDocumentAccess(
        'doc123',
        'battle_card',
        'jonny_sales',
        30000
      );
      
      expect(mockTrackInteraction).toHaveBeenCalledWith({
        userId: 'test-user',
        sessionId: expect.stringContaining('session_'),
        interactionType: 'document_access',
        personality: 'jonny_sales',
        content: 'Accessed document doc123',
        response: 'Document opened successfully',
        context: undefined,
        metadata: { 
          documentId: 'doc123', 
          documentType: 'battle_card', 
          timeSpent: 30000 
        },
        duration: expect.any(Number)
      });
    });
  });

  describe('trackSatisfaction', () => {
    it('should track satisfaction ratings', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      
      await tracker.trackSatisfaction('interaction123', 4);
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Satisfaction rating 4 recorded for interaction interaction123'
      );
      
      consoleSpy.mockRestore();
    });
  });
});

describe('withUsageTracking', () => {
  let tracker: UsageTracker;
  const mockTrackInteraction = vi.mocked(analyticsService.trackInteraction);

  beforeEach(() => {
    tracker = new UsageTracker('test-user');
    mockTrackInteraction.mockClear();
  });

  describe('synchronous functions', () => {
    it('should track successful function calls', () => {
      const testFunction = (a: number, b: number) => a + b;
      const trackedFunction = withUsageTracking(
        testFunction,
        tracker,
        'search',
        'standard'
      );

      const result = trackedFunction(2, 3);
      
      expect(result).toBe(5);
      expect(mockTrackInteraction).toHaveBeenCalledWith({
        userId: 'test-user',
        sessionId: expect.stringContaining('session_'),
        interactionType: 'search',
        personality: 'standard',
        content: '[2,3]',
        response: '5',
        context: undefined,
        metadata: { duration: expect.any(Number), success: true },
        duration: expect.any(Number)
      });
    });

    it('should track function errors', () => {
      const testFunction = () => {
        throw new Error('Test error');
      };
      const trackedFunction = withUsageTracking(
        testFunction,
        tracker,
        'question',
        'jonny_sales'
      );

      expect(() => trackedFunction()).toThrow('Test error');
      expect(mockTrackInteraction).toHaveBeenCalledWith({
        userId: 'test-user',
        sessionId: expect.stringContaining('session_'),
        interactionType: 'question',
        personality: 'jonny_sales',
        content: '[]',
        response: 'Test error',
        context: undefined,
        metadata: { duration: expect.any(Number), success: false, error: 'Test error' },
        duration: expect.any(Number)
      });
    });
  });

  describe('asynchronous functions', () => {
    it('should track successful async function calls', async () => {
      const testFunction = async (value: string) => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return `processed: ${value}`;
      };
      const trackedFunction = withUsageTracking(
        testFunction,
        tracker,
        'glossary_lookup',
        'standard'
      );

      const result = await trackedFunction('test');
      
      expect(result).toBe('processed: test');
      expect(mockTrackInteraction).toHaveBeenCalledWith({
        userId: 'test-user',
        sessionId: expect.stringContaining('session_'),
        interactionType: 'glossary_lookup',
        personality: 'standard',
        content: '["test"]',
        response: '"processed: test"',
        context: undefined,
        metadata: { duration: expect.any(Number), success: true },
        duration: expect.any(Number)
      });
    });

    it('should track async function errors', async () => {
      const testFunction = async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
        throw new Error('Async error');
      };
      const trackedFunction = withUsageTracking(
        testFunction,
        tracker,
        'competitive_intel',
        'jonny_sales'
      );

      await expect(trackedFunction()).rejects.toThrow('Async error');
      expect(mockTrackInteraction).toHaveBeenCalledWith({
        userId: 'test-user',
        sessionId: expect.stringContaining('session_'),
        interactionType: 'competitive_intel',
        personality: 'jonny_sales',
        content: '[]',
        response: 'Async error',
        context: undefined,
        metadata: { duration: expect.any(Number), success: false, error: 'Async error' },
        duration: expect.any(Number)
      });
    });
  });
});