/**
 * Service for managing "Chop It Up" interactive learning sessions
 * Handles session lifecycle, question generation, and personality-specific feedback
 */

import { 
  ChopItUpSession, 
  SessionQuestion, 
  AnswerFeedback, 
  SessionSummary, 
  PersonalityType, 
  LearningContext, 
  PersonalityRecommendation,
  SessionConfig,
  ChopItUpHistory,
  SessionStatus
} from './types';
import { getPersonalityCoach, getRandomVoicePattern } from './personalities';
import { SAMPLE_QUESTIONS, getRandomQuestion } from './sample-questions';

export class ChopItUpService {
  private sessions: Map<string, ChopItUpSession> = new Map();
  private sessionHistory: Map<string, ChopItUpHistory[]> = new Map();

  /**
   * Start a new "Chop It Up" session with the specified personality coach
   */
  async startChopItUpSession(
    userId: string, 
    personality: PersonalityType, 
    topic?: string,
    config: SessionConfig = { duration: 600, questionCount: 15, adaptiveDifficulty: true }
  ): Promise<ChopItUpSession> {
    const sessionId = `chopitup_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const session: ChopItUpSession = {
      id: sessionId,
      userId,
      personality,
      topic,
      startTime: new Date(),
      questions: [],
      currentQuestionIndex: 0,
      score: 0,
      status: 'active',
      learningGoals: topic ? [topic] : ['general_knowledge'],
      timeRemaining: config.duration
    };

    // Generate initial questions
    session.questions = this.generateSessionQuestions(config.questionCount, topic, config.adaptiveDifficulty);

    this.sessions.set(sessionId, session);
    return session;
  }

  /**
   * Get the next question in the session with personality-specific delivery
   */
  async getNextQuestion(sessionId: string, previousAnswer?: string): Promise<SessionQuestion | null> {
    const session = this.sessions.get(sessionId);
    if (!session || session.status !== 'active') {
      return null;
    }

    // Check if session time is up
    const elapsed = Date.now() - session.startTime.getTime();
    session.timeRemaining = Math.max(0, 600000 - elapsed); // 10 minutes in ms

    if (session.timeRemaining <= 0) {
      session.status = 'completed';
      return null;
    }

    // Check if we have more questions
    if (session.currentQuestionIndex >= session.questions.length) {
      session.status = 'completed';
      return null;
    }

    const question = session.questions[session.currentQuestionIndex];
    return question;
  }

  /**
   * Submit an answer and get personality-specific feedback
   */
  async submitAnswer(sessionId: string, questionId: string, answer: string): Promise<AnswerFeedback> {
    const session = this.sessions.get(sessionId);
    if (!session || session.status !== 'active') {
      throw new Error('Session not found or not active');
    }

    const question = session.questions.find(q => q.id === questionId);
    if (!question) {
      throw new Error('Question not found');
    }

    // Check if answer is correct
    const isCorrect = this.evaluateAnswer(answer, question);
    const score = isCorrect ? this.calculateScore(question.difficulty) : 0;
    
    session.score += score;
    session.currentQuestionIndex++;

    // Generate personality-specific feedback
    const feedback = this.generatePersonalityFeedback(session.personality, isCorrect, question, answer);

    // Update session
    this.sessions.set(sessionId, session);

    return {
      isCorrect,
      score,
      personalityResponse: feedback.response,
      explanation: feedback.explanation,
      encouragement: feedback.encouragement,
      nextQuestionPreview: this.getNextQuestionPreview(session),
      improvementTip: feedback.improvementTip
    };
  }

  /**
   * End a session and generate summary
   */
  async endSession(sessionId: string): Promise<SessionSummary> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    session.status = 'completed';
    session.endTime = new Date();

    const duration = session.endTime.getTime() - session.startTime.getTime();
    const questionsAnswered = session.currentQuestionIndex;
    const correctAnswers = this.calculateCorrectAnswers(session);

    const summary: SessionSummary = {
      sessionId,
      personality: session.personality,
      duration: Math.floor(duration / 1000), // in seconds
      questionsAnswered,
      correctAnswers,
      score: session.score,
      topicsCovered: this.getTopicsCovered(session),
      strengthsIdentified: this.identifyStrengths(session),
      areasForImprovement: this.identifyImprovementAreas(session),
      personalityClosingMessage: this.generateClosingMessage(session.personality, session.score, questionsAnswered),
      recommendedFollowUp: this.generateFollowUpRecommendations(session),
      nextSessionSuggestion: this.suggestNextSession(session)
    };

    // Save to history
    this.saveToHistory(session, summary);

    // Clean up active session
    this.sessions.delete(sessionId);

    return summary;
  }

  /**
   * Get personality recommendation based on learning context
   */
  async getPersonalityRecommendation(userId: string, context: LearningContext): Promise<PersonalityRecommendation> {
    // Simple recommendation logic based on context
    let recommendedPersonality: PersonalityType;
    let reasoning: string;

    if (context.confidenceLevel === 'low' || context.stressLevel === 'high') {
      recommendedPersonality = 'aunt_martha';
      reasoning = 'Aunt Martha\'s nurturing approach will help build confidence and reduce stress';
    } else if (context.confidenceLevel === 'high' && context.preferredLearningStyle === 'kinesthetic') {
      recommendedPersonality = 'hockey_coach';
      reasoning = 'Coach Thunder\'s high-energy style matches your confidence and active learning preference';
    } else if (context.preferredLearningStyle === 'visual' || context.recentChallenges.includes('creative thinking')) {
      recommendedPersonality = 'tennjed';
      reasoning = 'TennJed\'s philosophical approach will help with creative problem-solving';
    } else {
      recommendedPersonality = 'hockey_coach';
      reasoning = 'Coach Thunder\'s motivational style will push you to the next level';
    }

    return {
      recommendedPersonality,
      reasoning,
      confidence: 0.8,
      alternativeOptions: [
        {
          personality: recommendedPersonality === 'aunt_martha' ? 'tennjed' : 'aunt_martha',
          reasoning: 'Alternative gentle approach for different learning style'
        }
      ]
    };
  }

  /**
   * Get session history for a user
   */
  async getSessionHistory(userId: string): Promise<ChopItUpHistory[]> {
    return this.sessionHistory.get(userId) || [];
  }

  // Private helper methods

  private generateSessionQuestions(count: number, topic?: string, adaptive: boolean = true): SessionQuestion[] {
    const questions: SessionQuestion[] = [];
    const usedQuestions = new Set<string>();

    for (let i = 0; i < count; i++) {
      let question = getRandomQuestion({ category: topic });
      
      // Avoid duplicates
      let attempts = 0;
      while (question && usedQuestions.has(question.id) && attempts < 10) {
        question = getRandomQuestion({ category: topic });
        attempts++;
      }

      if (question && !usedQuestions.has(question.id)) {
        questions.push(question);
        usedQuestions.add(question.id);
      }
    }

    return questions;
  }

  private evaluateAnswer(answer: string, question: SessionQuestion): boolean {
    const normalizedAnswer = answer.toLowerCase().trim();
    const normalizedExpected = question.expectedAnswer.toLowerCase();

    // Check exact match first
    if (normalizedAnswer === normalizedExpected) {
      return true;
    }

    // Check acceptable answers
    return question.acceptableAnswers.some(acceptable => 
      normalizedAnswer.includes(acceptable.toLowerCase()) ||
      acceptable.toLowerCase().includes(normalizedAnswer)
    );
  }

  private calculateScore(difficulty: string): number {
    switch (difficulty) {
      case 'easy': return 10;
      case 'medium': return 20;
      case 'hard': return 30;
      default: return 10;
    }
  }

  private generatePersonalityFeedback(
    personality: PersonalityType, 
    isCorrect: boolean, 
    question: SessionQuestion, 
    answer: string
  ) {
    const coach = getPersonalityCoach(personality);
    
    if (isCorrect) {
      return {
        response: getRandomVoicePattern(personality, 'celebration'),
        encouragement: getRandomVoicePattern(personality, 'encouragement'),
        explanation: `That's exactly right! ${question.expectedAnswer}`,
        improvementTip: undefined
      };
    } else {
      return {
        response: getRandomVoicePattern(personality, 'correction'),
        encouragement: getRandomVoicePattern(personality, 'motivation'),
        explanation: `The correct answer is: ${question.expectedAnswer}`,
        improvementTip: this.generateImprovementTip(question, personality)
      };
    }
  }

  private generateImprovementTip(question: SessionQuestion, personality: PersonalityType): string {
    const tips = {
      aunt_martha: "Don't worry, sweetie. This is a tricky topic that even experienced AEs struggle with sometimes.",
      hockey_coach: "That's a tough one! Even the pros miss those shots sometimes. Keep practicing!",
      tennjed: "No worries, man. Knowledge flows like a river - sometimes you catch it, sometimes it flows by."
    };

    return tips[personality];
  }

  private getNextQuestionPreview(session: ChopItUpSession): string | undefined {
    if (session.currentQuestionIndex < session.questions.length) {
      const nextQuestion = session.questions[session.currentQuestionIndex];
      return `Next up: ${nextQuestion.category.replace('_', ' ')} question`;
    }
    return undefined;
  }

  private calculateCorrectAnswers(session: ChopItUpSession): number {
    // This would be tracked during the session in a real implementation
    // For now, estimate based on score
    return Math.floor(session.score / 20); // Assuming average 20 points per correct answer
  }

  private getTopicsCovered(session: ChopItUpSession): string[] {
    const topics = new Set<string>();
    session.questions.slice(0, session.currentQuestionIndex).forEach(q => {
      topics.add(q.category.replace('_', ' '));
    });
    return Array.from(topics);
  }

  private identifyStrengths(session: ChopItUpSession): string[] {
    // Simple implementation - would be more sophisticated in real app
    const strengths = [];
    if (session.score > 200) strengths.push('Strong technical knowledge');
    if (session.currentQuestionIndex > 10) strengths.push('Good endurance and focus');
    return strengths;
  }

  private identifyImprovementAreas(session: ChopItUpSession): string[] {
    // Simple implementation - would analyze wrong answers in real app
    const areas = [];
    if (session.score < 100) areas.push('Technical fundamentals');
    if (session.currentQuestionIndex < 8) areas.push('Session completion and focus');
    return areas;
  }

  private generateClosingMessage(personality: PersonalityType, score: number, questionsAnswered: number): string {
    const coach = getPersonalityCoach(personality);
    const baseMessage = getRandomVoicePattern(personality, 'closing');
    
    const performance = score > 200 ? 'excellent' : score > 100 ? 'good' : 'solid effort';
    
    const personalitySpecific = {
      aunt_martha: `${baseMessage} You answered ${questionsAnswered} questions with ${performance} results!`,
      hockey_coach: `${baseMessage} ${questionsAnswered} questions and ${performance} performance! That's championship material!`,
      tennjed: `${baseMessage} You flowed through ${questionsAnswered} questions with ${performance} cosmic energy!`
    };

    return personalitySpecific[personality];
  }

  private generateFollowUpRecommendations(session: ChopItUpSession): string[] {
    const recommendations = [];
    
    if (session.score < 100) {
      recommendations.push('Review StackOne fundamentals');
      recommendations.push('Practice competitive positioning');
    }
    
    if (session.currentQuestionIndex < 10) {
      recommendations.push('Try a longer session next time');
    }

    recommendations.push('Share insights with your team');
    
    return recommendations;
  }

  private suggestNextSession(session: ChopItUpSession) {
    // Simple logic for next session suggestion
    const personalities: PersonalityType[] = ['aunt_martha', 'hockey_coach', 'tennjed'];
    const nextPersonality = personalities.find(p => p !== session.personality) || 'aunt_martha';
    
    return {
      personality: nextPersonality,
      topic: 'objection_handling',
      reasoning: `Try ${getPersonalityCoach(nextPersonality).name} for a different learning experience`
    };
  }

  private saveToHistory(session: ChopItUpSession, summary: SessionSummary): void {
    const userId = session.userId;
    const history = this.sessionHistory.get(userId) || [];
    
    const historyEntry: ChopItUpHistory = {
      sessionId: session.id,
      personality: session.personality,
      date: session.startTime,
      score: session.score,
      topicsCovered: summary.topicsCovered,
      duration: summary.duration,
      improvement: this.calculateImprovement(history, session.score),
      favoritePersonality: this.isFavoritePersonality(history, session.personality)
    };

    history.push(historyEntry);
    this.sessionHistory.set(userId, history);
  }

  private calculateImprovement(history: ChopItUpHistory[], currentScore: number): number {
    if (history.length === 0) return 0;
    const lastScore = history[history.length - 1].score;
    return currentScore - lastScore;
  }

  private isFavoritePersonality(history: ChopItUpHistory[], personality: PersonalityType): boolean {
    if (history.length < 3) return false;
    
    const personalityCounts = history.reduce((counts, entry) => {
      counts[entry.personality] = (counts[entry.personality] || 0) + 1;
      return counts;
    }, {} as Record<PersonalityType, number>);

    const maxCount = Math.max(...Object.values(personalityCounts));
    return personalityCounts[personality] === maxCount;
  }
}

// Export singleton instance
export const chopItUpService = new ChopItUpService();