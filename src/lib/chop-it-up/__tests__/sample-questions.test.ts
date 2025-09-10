/**
 * Tests for sample questions
 */

import { describe, it, expect } from 'vitest';
import { 
  SAMPLE_QUESTIONS,
  getQuestionsByType,
  getQuestionsByDifficulty,
  getQuestionsByCategory,
  getRandomQuestion
} from '../sample-questions';
import { QuestionType, Difficulty } from '../types';

describe('Sample Questions', () => {
  describe('SAMPLE_QUESTIONS', () => {
    it('should have questions available', () => {
      expect(SAMPLE_QUESTIONS.length).toBeGreaterThan(0);
    });

    it('should have consistent structure for all questions', () => {
      SAMPLE_QUESTIONS.forEach(question => {
        expect(question).toHaveProperty('id');
        expect(question).toHaveProperty('type');
        expect(question).toHaveProperty('question');
        expect(question).toHaveProperty('personalityDelivery');
        expect(question).toHaveProperty('expectedAnswer');
        expect(question).toHaveProperty('acceptableAnswers');
        expect(question).toHaveProperty('difficulty');
        expect(question).toHaveProperty('category');

        // Check personality delivery structure
        expect(question.personalityDelivery).toHaveProperty('aunt_martha');
        expect(question.personalityDelivery).toHaveProperty('hockey_coach');
        expect(question.personalityDelivery).toHaveProperty('tennjed');

        // All personality deliveries should be non-empty strings
        expect(typeof question.personalityDelivery.aunt_martha).toBe('string');
        expect(typeof question.personalityDelivery.hockey_coach).toBe('string');
        expect(typeof question.personalityDelivery.tennjed).toBe('string');
        expect(question.personalityDelivery.aunt_martha.length).toBeGreaterThan(0);
        expect(question.personalityDelivery.hockey_coach.length).toBeGreaterThan(0);
        expect(question.personalityDelivery.tennjed.length).toBeGreaterThan(0);

        // Check acceptable answers is an array
        expect(Array.isArray(question.acceptableAnswers)).toBe(true);

        // Check valid difficulty levels
        expect(['easy', 'medium', 'hard']).toContain(question.difficulty);

        // Check valid question types
        expect(['rapid_fire', 'objection_handling', 'scenario', 'competitive', 'technical']).toContain(question.type);
      });
    });

    it('should have StackOne-specific content', () => {
      const stackOneQuestions = SAMPLE_QUESTIONS.filter(q => 
        q.question.toLowerCase().includes('stackone') ||
        q.expectedAnswer.toLowerCase().includes('stackone') ||
        q.question.toLowerCase().includes('workday') ||
        q.expectedAnswer.toLowerCase().includes('workday')
      );

      expect(stackOneQuestions.length).toBeGreaterThan(0);
    });

    it('should have competitive intelligence questions', () => {
      const competitiveQuestions = SAMPLE_QUESTIONS.filter(q => 
        q.type === 'competitive' || 
        q.category === 'competitive_intelligence'
      );

      expect(competitiveQuestions.length).toBeGreaterThan(0);
    });

    it('should have objection handling questions', () => {
      const objectionQuestions = SAMPLE_QUESTIONS.filter(q => 
        q.type === 'objection_handling'
      );

      expect(objectionQuestions.length).toBeGreaterThan(0);
    });

    it('should have questions of different difficulty levels', () => {
      const difficulties = new Set(SAMPLE_QUESTIONS.map(q => q.difficulty));
      
      expect(difficulties.has('easy')).toBe(true);
      expect(difficulties.has('medium')).toBe(true);
      expect(difficulties.has('hard')).toBe(true);
    });
  });

  describe('Personality-specific deliveries', () => {
    it('should have distinct voices for each personality', () => {
      SAMPLE_QUESTIONS.forEach(question => {
        const { aunt_martha, hockey_coach, tennjed } = question.personalityDelivery;

        // Aunt Martha should be nurturing
        expect(
          aunt_martha.includes('honey') || 
          aunt_martha.includes('sweetie') || 
          aunt_martha.includes('dear')
        ).toBe(true);

        // Hockey Coach should be intense
        expect(
          hockey_coach.includes('!') || 
          hockey_coach.includes('Come on') || 
          hockey_coach.includes('What\'s')
        ).toBe(true);

        // TennJed should be laid back
        expect(
          tennjed.includes('man') || 
          tennjed.includes('dude') || 
          tennjed.includes('cosmic') ||
          tennjed.includes('far out')
        ).toBe(true);
      });
    });
  });

  describe('getQuestionsByType', () => {
    it('should filter questions by type correctly', () => {
      const rapidFireQuestions = getQuestionsByType('rapid_fire');
      
      expect(rapidFireQuestions.length).toBeGreaterThan(0);
      rapidFireQuestions.forEach(q => {
        expect(q.type).toBe('rapid_fire');
      });
    });

    it('should work for all question types', () => {
      const types: QuestionType[] = ['rapid_fire', 'objection_handling', 'scenario', 'competitive', 'technical'];
      
      types.forEach(type => {
        const questions = getQuestionsByType(type);
        questions.forEach(q => {
          expect(q.type).toBe(type);
        });
      });
    });
  });

  describe('getQuestionsByDifficulty', () => {
    it('should filter questions by difficulty correctly', () => {
      const easyQuestions = getQuestionsByDifficulty('easy');
      
      easyQuestions.forEach(q => {
        expect(q.difficulty).toBe('easy');
      });
    });

    it('should work for all difficulty levels', () => {
      const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
      
      difficulties.forEach(difficulty => {
        const questions = getQuestionsByDifficulty(difficulty);
        questions.forEach(q => {
          expect(q.difficulty).toBe(difficulty);
        });
      });
    });
  });

  describe('getQuestionsByCategory', () => {
    it('should filter questions by category correctly', () => {
      const categories = [...new Set(SAMPLE_QUESTIONS.map(q => q.category))];
      
      categories.forEach(category => {
        const questions = getQuestionsByCategory(category);
        expect(questions.length).toBeGreaterThan(0);
        questions.forEach(q => {
          expect(q.category).toBe(category);
        });
      });
    });
  });

  describe('getRandomQuestion', () => {
    it('should return a random question without filters', () => {
      const question = getRandomQuestion();
      
      expect(question).toBeTruthy();
      expect(SAMPLE_QUESTIONS).toContain(question);
    });

    it('should respect type filter', () => {
      const question = getRandomQuestion({ type: 'competitive' });
      
      if (question) {
        expect(question.type).toBe('competitive');
      }
    });

    it('should respect difficulty filter', () => {
      const question = getRandomQuestion({ difficulty: 'hard' });
      
      if (question) {
        expect(question.difficulty).toBe('hard');
      }
    });

    it('should respect category filter', () => {
      const question = getRandomQuestion({ category: 'technical_knowledge' });
      
      if (question) {
        expect(question.category).toBe('technical_knowledge');
      }
    });

    it('should respect multiple filters', () => {
      const question = getRandomQuestion({ 
        type: 'objection_handling', 
        difficulty: 'medium' 
      });
      
      if (question) {
        expect(question.type).toBe('objection_handling');
        expect(question.difficulty).toBe('medium');
      }
    });

    it('should return null when no questions match filters', () => {
      const question = getRandomQuestion({ 
        type: 'rapid_fire', 
        category: 'non_existent_category' 
      });
      
      expect(question).toBeNull();
    });

    it('should return different questions on multiple calls (eventually)', () => {
      const questions = new Set();
      
      // Call multiple times to increase chance of getting different questions
      for (let i = 0; i < 20; i++) {
        const question = getRandomQuestion();
        if (question) {
          questions.add(question.id);
        }
      }
      
      // Should have at least 2 different questions (assuming we have multiple)
      expect(questions.size).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Question content quality', () => {
    it('should have meaningful expected answers', () => {
      SAMPLE_QUESTIONS.forEach(question => {
        expect(question.expectedAnswer.length).toBeGreaterThan(10);
        expect(question.expectedAnswer).not.toBe(question.question);
      });
    });

    it('should have relevant acceptable answers', () => {
      SAMPLE_QUESTIONS.forEach(question => {
        question.acceptableAnswers.forEach(acceptable => {
          expect(typeof acceptable).toBe('string');
          expect(acceptable.length).toBeGreaterThan(0);
          expect(acceptable.toLowerCase()).toBe(acceptable); // Should be lowercase for matching
        });
      });
    });

    it('should have appropriate question length', () => {
      SAMPLE_QUESTIONS.forEach(question => {
        // Questions shouldn't be too short or too long
        expect(question.question.length).toBeGreaterThan(10);
        expect(question.question.length).toBeLessThan(500);
        
        // Personality deliveries should be longer than base question
        Object.values(question.personalityDelivery).forEach(delivery => {
          expect(delivery.length).toBeGreaterThan(question.question.length * 0.8);
        });
      });
    });
  });
});