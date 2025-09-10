/**
 * Tests for ChopItUpService
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ChopItUpService } from '../service';
import { PersonalityType, SessionStatus } from '../types';

describe('ChopItUpService', () => {
  let service: ChopItUpService;
  const mockUserId = 'test-user-123';

  beforeEach(() => {
    service = new ChopItUpService();
    vi.clearAllMocks();
  });

  describe('startChopItUpSession', () => {
    it('should create a new session with correct properties', async () => {
      const personality: PersonalityType = 'aunt_martha';
      const topic = 'competitive_intelligence';

      const session = await service.startChopItUpSession(mockUserId, personality, topic);

      expect(session).toMatchObject({
        userId: mockUserId,
        personality,
        topic,
        status: 'active',
        currentQuestionIndex: 0,
        score: 0,
        timeRemaining: 600
      });
      expect(session.id).toMatch(/^chopitup_/);
      expect(session.questions).toHaveLength(15); // default question count
      expect(session.startTime).toBeInstanceOf(Date);
    });

    it('should generate questions for the session', async () => {
      const session = await service.startChopItUpSession(mockUserId, 'hockey_coach');

      expect(session.questions.length).toBeGreaterThan(0);
      session.questions.forEach(question => {
        expect(question).toHaveProperty('id');
        expect(question).toHaveProperty('personalityDelivery');
        expect(question.personalityDelivery).toHaveProperty('aunt_martha');
        expect(question.personalityDelivery).toHaveProperty('hockey_coach');
        expect(question.personalityDelivery).toHaveProperty('tennjed');
      });
    });

    it('should use custom session config', async () => {
      const config = {
        duration: 300, // 5 minutes
        questionCount: 10,
        adaptiveDifficulty: false
      };

      const session = await service.startChopItUpSession(mockUserId, 'tennjed', undefined, config);

      expect(session.timeRemaining).toBe(300);
      expect(session.questions).toHaveLength(10);
    });
  });

  describe('getNextQuestion', () => {
    it('should return the first question for a new session', async () => {
      const session = await service.startChopItUpSession(mockUserId, 'aunt_martha');
      
      const question = await service.getNextQuestion(session.id);

      expect(question).toBeTruthy();
      expect(question?.id).toBe(session.questions[0].id);
    });

    it('should return null for non-existent session', async () => {
      const question = await service.getNextQuestion('non-existent-session');

      expect(question).toBeNull();
    });

    it('should return null when session is completed', async () => {
      const session = await service.startChopItUpSession(mockUserId, 'hockey_coach');
      
      // Manually set session as completed
      const sessionData = (service as any).sessions.get(session.id);
      sessionData.status = 'completed';

      const question = await service.getNextQuestion(session.id);

      expect(question).toBeNull();
    });
  });

  describe('submitAnswer', () => {
    it('should evaluate correct answers properly', async () => {
      const session = await service.startChopItUpSession(mockUserId, 'aunt_martha');
      const question = await service.getNextQuestion(session.id);
      
      if (!question) throw new Error('No question available');

      // Submit a correct answer (using expected answer)
      const feedback = await service.submitAnswer(session.id, question.id, question.expectedAnswer);

      expect(feedback.isCorrect).toBe(true);
      expect(feedback.score).toBeGreaterThan(0);
      expect(feedback.personalityResponse).toBeTruthy();
      expect(feedback.encouragement).toBeTruthy();
    });

    it('should evaluate incorrect answers properly', async () => {
      const session = await service.startChopItUpSession(mockUserId, 'hockey_coach');
      const question = await service.getNextQuestion(session.id);
      
      if (!question) throw new Error('No question available');

      const feedback = await service.submitAnswer(session.id, question.id, 'completely wrong answer');

      expect(feedback.isCorrect).toBe(false);
      expect(feedback.score).toBe(0);
      expect(feedback.personalityResponse).toBeTruthy();
      expect(feedback.explanation).toContain(question.expectedAnswer);
      expect(feedback.improvementTip).toBeTruthy();
    });

    it('should accept partial matches from acceptable answers', async () => {
      const session = await service.startChopItUpSession(mockUserId, 'tennjed');
      const question = await service.getNextQuestion(session.id);
      
      if (!question || question.acceptableAnswers.length === 0) {
        // Skip this test if no acceptable answers
        return;
      }

      const partialAnswer = question.acceptableAnswers[0];
      const feedback = await service.submitAnswer(session.id, question.id, partialAnswer);

      expect(feedback.isCorrect).toBe(true);
    });

    it('should increment question index after submission', async () => {
      const session = await service.startChopItUpSession(mockUserId, 'aunt_martha');
      const question = await service.getNextQuestion(session.id);
      
      if (!question) throw new Error('No question available');

      const initialIndex = session.currentQuestionIndex;
      await service.submitAnswer(session.id, question.id, 'any answer');

      const updatedSession = (service as any).sessions.get(session.id);
      expect(updatedSession.currentQuestionIndex).toBe(initialIndex + 1);
    });

    it('should throw error for non-existent session', async () => {
      await expect(
        service.submitAnswer('non-existent', 'question-id', 'answer')
      ).rejects.toThrow('Session not found or not active');
    });
  });

  describe('endSession', () => {
    it('should generate comprehensive session summary', async () => {
      const session = await service.startChopItUpSession(mockUserId, 'hockey_coach');
      
      // Simulate answering some questions
      const question1 = await service.getNextQuestion(session.id);
      if (question1) {
        await service.submitAnswer(session.id, question1.id, question1.expectedAnswer);
      }

      const summary = await service.endSession(session.id);

      expect(summary).toMatchObject({
        sessionId: session.id,
        personality: 'hockey_coach',
        questionsAnswered: 1,
        correctAnswers: expect.any(Number),
        score: expect.any(Number)
      });
      expect(summary.duration).toBeGreaterThan(0);
      expect(summary.topicsCovered).toBeInstanceOf(Array);
      expect(summary.personalityClosingMessage).toBeTruthy();
      expect(summary.nextSessionSuggestion).toHaveProperty('personality');
      expect(summary.nextSessionSuggestion).toHaveProperty('reasoning');
    });

    it('should mark session as completed', async () => {
      const session = await service.startChopItUpSession(mockUserId, 'tennjed');
      
      await service.endSession(session.id);

      const sessionData = (service as any).sessions.get(session.id);
      expect(sessionData).toBeUndefined(); // Session should be cleaned up
    });

    it('should save session to history', async () => {
      const session = await service.startChopItUpSession(mockUserId, 'aunt_martha');
      
      await service.endSession(session.id);

      const history = await service.getSessionHistory(mockUserId);
      expect(history).toHaveLength(1);
      expect(history[0]).toMatchObject({
        sessionId: session.id,
        personality: 'aunt_martha',
        date: session.startTime
      });
    });
  });

  describe('getPersonalityRecommendation', () => {
    it('should recommend aunt_martha for low confidence', async () => {
      const context = {
        recentChallenges: [],
        currentDeals: [],
        knowledgeGaps: [],
        preferredLearningStyle: 'visual' as const,
        confidenceLevel: 'low' as const,
        stressLevel: 'medium' as const
      };

      const recommendation = await service.getPersonalityRecommendation(mockUserId, context);

      expect(recommendation.recommendedPersonality).toBe('aunt_martha');
      expect(recommendation.reasoning).toContain('nurturing');
      expect(recommendation.confidence).toBeGreaterThan(0);
      expect(recommendation.alternativeOptions).toHaveLength(1);
    });

    it('should recommend hockey_coach for high confidence', async () => {
      const context = {
        recentChallenges: [],
        currentDeals: [],
        knowledgeGaps: [],
        preferredLearningStyle: 'kinesthetic' as const,
        confidenceLevel: 'high' as const,
        stressLevel: 'low' as const
      };

      const recommendation = await service.getPersonalityRecommendation(mockUserId, context);

      expect(recommendation.recommendedPersonality).toBe('hockey_coach');
      expect(recommendation.reasoning).toContain('high-energy');
    });

    it('should recommend tennjed for creative challenges', async () => {
      const context = {
        recentChallenges: ['creative thinking'],
        currentDeals: [],
        knowledgeGaps: [],
        preferredLearningStyle: 'visual' as const,
        confidenceLevel: 'medium' as const,
        stressLevel: 'medium' as const
      };

      const recommendation = await service.getPersonalityRecommendation(mockUserId, context);

      expect(recommendation.recommendedPersonality).toBe('tennjed');
      expect(recommendation.reasoning).toContain('philosophical');
    });
  });

  describe('getSessionHistory', () => {
    it('should return empty array for user with no history', async () => {
      const history = await service.getSessionHistory('new-user');

      expect(history).toEqual([]);
    });

    it('should return session history after completing sessions', async () => {
      // Complete a session
      const session = await service.startChopItUpSession(mockUserId, 'hockey_coach');
      await service.endSession(session.id);

      const history = await service.getSessionHistory(mockUserId);

      expect(history).toHaveLength(1);
      expect(history[0].personality).toBe('hockey_coach');
    });
  });
});