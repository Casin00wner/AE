/**
 * Types for the "Chop It Up" interactive learning sessions
 * Provides 10-minute rapid-fire conversational learning with three unique personality coaches
 */

export type PersonalityType = 'aunt_martha' | 'hockey_coach' | 'tennjed';

export type QuestionType = 'rapid_fire' | 'objection_handling' | 'scenario' | 'competitive' | 'technical';

export type SessionStatus = 'active' | 'completed' | 'abandoned';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface ChopItUpSession {
  id: string;
  userId: string;
  personality: PersonalityType;
  topic?: string;
  startTime: Date;
  endTime?: Date;
  questions: SessionQuestion[];
  currentQuestionIndex: number;
  score: number;
  status: SessionStatus;
  learningGoals: string[];
  timeRemaining: number; // in seconds, starts at 600 (10 minutes)
}

export interface SessionQuestion {
  id: string;
  type: QuestionType;
  question: string;
  personalityDelivery: {
    aunt_martha: string;
    hockey_coach: string;
    tennjed: string;
  };
  expectedAnswer: string;
  acceptableAnswers: string[];
  difficulty: Difficulty;
  category: string;
  context?: string; // Current deal, recent challenge, etc.
}

export interface AnswerFeedback {
  isCorrect: boolean;
  score: number;
  personalityResponse: string;
  explanation?: string;
  encouragement: string;
  nextQuestionPreview?: string;
  improvementTip?: string;
}

export interface SessionSummary {
  sessionId: string;
  personality: PersonalityType;
  duration: number;
  questionsAnswered: number;
  correctAnswers: number;
  score: number;
  topicsCovered: string[];
  strengthsIdentified: string[];
  areasForImprovement: string[];
  personalityClosingMessage: string;
  recommendedFollowUp: string[];
  nextSessionSuggestion: {
    personality: PersonalityType;
    topic: string;
    reasoning: string;
  };
}

export interface PersonalityCoach {
  id: PersonalityType;
  name: string;
  description: string;
  characteristics: string[];
  teachingStyle: string;
  bestFor: string[];
  voicePatterns: {
    encouragement: string[];
    correction: string[];
    celebration: string[];
    motivation: string[];
    opening: string[];
    closing: string[];
  };
  culturalReferences: string[]; // Dead songs for TennJed, hockey terms for Coach, etc.
}

export interface ChopItUpHistory {
  sessionId: string;
  personality: PersonalityType;
  date: Date;
  score: number;
  topicsCovered: string[];
  duration: number;
  improvement: number; // vs. previous sessions
  favoritePersonality: boolean;
}

export interface LearningContext {
  recentChallenges: string[];
  currentDeals: string[];
  knowledgeGaps: string[];
  preferredLearningStyle: 'visual' | 'auditory' | 'kinesthetic';
  confidenceLevel: 'low' | 'medium' | 'high';
  stressLevel: 'low' | 'medium' | 'high';
}

export interface PersonalityRecommendation {
  recommendedPersonality: PersonalityType;
  reasoning: string;
  confidence: number;
  alternativeOptions: {
    personality: PersonalityType;
    reasoning: string;
  }[];
}

export interface SessionConfig {
  duration: number; // in seconds, default 600 (10 minutes)
  questionCount: number; // target number of questions
  adaptiveDifficulty: boolean;
  focusTopics?: string[];
  excludeTopics?: string[];
}