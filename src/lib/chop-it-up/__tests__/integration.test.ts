/**
 * Integration tests for the complete "Chop It Up" workflow
 */

import { describe, it, expect } from 'vitest';
import { chopItUpService } from '../service';
import { PersonalityType } from '../types';

describe('Chop It Up Integration', () => {
  const mockUserId = 'integration-test-user';

  it('should complete a full session workflow', async () => {
    // Start session
    const session = await chopItUpService.startChopItUpSession(
      mockUserId, 
      'aunt_martha', 
      'competitive_intelligence'
    );

    expect(session.status).toBe('active');
    expect(session.personality).toBe('aunt_martha');

    // Get first question
    const question1 = await chopItUpService.getNextQuestion(session.id);
    expect(question1).toBeTruthy();

    if (question1) {
      // Submit correct answer
      const feedback1 = await chopItUpService.submitAnswer(
        session.id, 
        question1.id, 
        question1.expectedAnswer
      );
      expect(feedback1.isCorrect).toBe(true);
      expect(feedback1.score).toBeGreaterThan(0);

      // Get next question
      const question2 = await chopItUpService.getNextQuestion(session.id);
      expect(question2).toBeTruthy();

      if (question2) {
        // Submit incorrect answer
        const feedback2 = await chopItUpService.submitAnswer(
          session.id, 
          question2.id, 
          'wrong answer'
        );
        expect(feedback2.isCorrect).toBe(false);
        expect(feedback2.score).toBe(0);
        expect(feedback2.improvementTip).toBeTruthy();
      }
    }

    // End session
    const summary = await chopItUpService.endSession(session.id);
    expect(summary.sessionId).toBe(session.id);
    expect(summary.personality).toBe('aunt_martha');
    expect(summary.questionsAnswered).toBeGreaterThan(0);

    // Check history
    const history = await chopItUpService.getSessionHistory(mockUserId);
    expect(history.length).toBeGreaterThan(0);
    expect(history[history.length - 1].sessionId).toBe(session.id);
  });

  it('should work with all personality types', async () => {
    const personalities: PersonalityType[] = ['aunt_martha', 'hockey_coach', 'tennjed'];

    for (const personality of personalities) {
      const session = await chopItUpService.startChopItUpSession(mockUserId, personality);
      expect(session.personality).toBe(personality);

      const question = await chopItUpService.getNextQuestion(session.id);
      expect(question).toBeTruthy();

      if (question) {
        expect(question.personalityDelivery[personality]).toBeTruthy();
        expect(typeof question.personalityDelivery[personality]).toBe('string');
      }

      await chopItUpService.endSession(session.id);
    }
  });
});