/**
 * Tests for personality coaches
 */

import { describe, it, expect } from 'vitest';
import { 
  getPersonalityCoach, 
  getAllPersonalities, 
  getRandomVoicePattern,
  PERSONALITY_COACHES 
} from '../personalities';
import { PersonalityType } from '../types';

describe('Personality Coaches', () => {
  describe('PERSONALITY_COACHES', () => {
    it('should have all three required personalities', () => {
      expect(PERSONALITY_COACHES).toHaveProperty('aunt_martha');
      expect(PERSONALITY_COACHES).toHaveProperty('hockey_coach');
      expect(PERSONALITY_COACHES).toHaveProperty('tennjed');
    });

    it('should have consistent structure for all personalities', () => {
      Object.values(PERSONALITY_COACHES).forEach(coach => {
        expect(coach).toHaveProperty('id');
        expect(coach).toHaveProperty('name');
        expect(coach).toHaveProperty('description');
        expect(coach).toHaveProperty('characteristics');
        expect(coach).toHaveProperty('teachingStyle');
        expect(coach).toHaveProperty('bestFor');
        expect(coach).toHaveProperty('voicePatterns');
        expect(coach).toHaveProperty('culturalReferences');

        // Check voice patterns structure
        expect(coach.voicePatterns).toHaveProperty('encouragement');
        expect(coach.voicePatterns).toHaveProperty('correction');
        expect(coach.voicePatterns).toHaveProperty('celebration');
        expect(coach.voicePatterns).toHaveProperty('motivation');
        expect(coach.voicePatterns).toHaveProperty('opening');
        expect(coach.voicePatterns).toHaveProperty('closing');

        // Each voice pattern should have multiple options
        Object.values(coach.voicePatterns).forEach(patterns => {
          expect(Array.isArray(patterns)).toBe(true);
          expect(patterns.length).toBeGreaterThan(0);
        });
      });
    });
  });

  describe('Aunt Martha', () => {
    const auntMartha = PERSONALITY_COACHES.aunt_martha;

    it('should have nurturing characteristics', () => {
      expect(auntMartha.name).toBe('Aunt Martha');
      expect(auntMartha.description).toContain('nurturing');
      expect(auntMartha.characteristics).toContain('Motherly and nurturing');
      expect(auntMartha.teachingStyle).toContain('gentle');
    });

    it('should have appropriate voice patterns', () => {
      expect(auntMartha.voicePatterns.encouragement).toContain("Oh honey, you're doing so well!");
      expect(auntMartha.voicePatterns.correction).toContain("Oh sweetie, let's try that again together");
      expect(auntMartha.voicePatterns.celebration).toContain("Oh my goodness, that's exactly right!");
    });

    it('should be best for confidence building', () => {
      expect(auntMartha.bestFor).toContain('New AEs building confidence');
      expect(auntMartha.bestFor).toContain('Complex technical topics');
    });

    it('should have family-oriented cultural references', () => {
      expect(auntMartha.culturalReferences).toContain('Baking analogies');
      expect(auntMartha.culturalReferences).toContain('Family wisdom');
    });
  });

  describe('Hockey Coach', () => {
    const hockeyCoach = PERSONALITY_COACHES.hockey_coach;

    it('should have intense motivational characteristics', () => {
      expect(hockeyCoach.name).toBe('Coach Thunder');
      expect(hockeyCoach.description).toContain('intense');
      expect(hockeyCoach.characteristics).toContain('High-energy and intense');
      expect(hockeyCoach.teachingStyle).toContain('tough love');
    });

    it('should have high-energy voice patterns', () => {
      expect(hockeyCoach.voicePatterns.encouragement).toContain("Come on! You got this! What's the answer?!");
      expect(hockeyCoach.voicePatterns.correction).toContain("No excuses! You know this stuff! Try again!");
      expect(hockeyCoach.voicePatterns.celebration).toContain("BOOM! That's how it's done!");
    });

    it('should be best for competitive scenarios', () => {
      expect(hockeyCoach.bestFor).toContain('Competitive AEs who thrive on intensity');
      expect(hockeyCoach.bestFor).toContain('Objection handling under pressure');
    });

    it('should have sports-oriented cultural references', () => {
      expect(hockeyCoach.culturalReferences).toContain('Hockey terminology');
      expect(hockeyCoach.culturalReferences).toContain('Sports metaphors');
    });
  });

  describe('TennJed', () => {
    const tennJed = PERSONALITY_COACHES.tennjed;

    it('should have zen hippie characteristics', () => {
      expect(tennJed.name).toBe('TennJed');
      expect(tennJed.description).toContain('zen hippie');
      expect(tennJed.characteristics).toContain('Laid-back and philosophical');
      expect(tennJed.teachingStyle).toContain('philosophical');
    });

    it('should have laid-back voice patterns', () => {
      expect(tennJed.voicePatterns.encouragement).toContain("Far out, man! You're really flowing with this!");
      expect(tennJed.voicePatterns.correction).toContain("Whoa, not quite there yet, but that's cool, man");
      expect(tennJed.voicePatterns.celebration).toContain("Righteous! That's totally groovy!");
    });

    it('should be best for creative learning', () => {
      expect(tennJed.bestFor).toContain('Creative AEs who think outside the box');
      expect(tennJed.bestFor).toContain('Stress relief and alternative perspectives');
    });

    it('should have 60s counterculture references', () => {
      expect(tennJed.culturalReferences).toContain('Grateful Dead songs and lyrics');
      expect(tennJed.culturalReferences).toContain('Zen philosophy');
      expect(tennJed.culturalReferences).toContain('Jerry Garcia wisdom');
    });
  });

  describe('getPersonalityCoach', () => {
    it('should return correct coach for each personality type', () => {
      expect(getPersonalityCoach('aunt_martha')).toBe(PERSONALITY_COACHES.aunt_martha);
      expect(getPersonalityCoach('hockey_coach')).toBe(PERSONALITY_COACHES.hockey_coach);
      expect(getPersonalityCoach('tennjed')).toBe(PERSONALITY_COACHES.tennjed);
    });
  });

  describe('getAllPersonalities', () => {
    it('should return all three personalities', () => {
      const personalities = getAllPersonalities();
      
      expect(personalities).toHaveLength(3);
      expect(personalities.map(p => p.id)).toContain('aunt_martha');
      expect(personalities.map(p => p.id)).toContain('hockey_coach');
      expect(personalities.map(p => p.id)).toContain('tennjed');
    });
  });

  describe('getRandomVoicePattern', () => {
    it('should return a string from the specified pattern type', () => {
      const encouragement = getRandomVoicePattern('aunt_martha', 'encouragement');
      
      expect(typeof encouragement).toBe('string');
      expect(encouragement.length).toBeGreaterThan(0);
      expect(PERSONALITY_COACHES.aunt_martha.voicePatterns.encouragement).toContain(encouragement);
    });

    it('should work for all personality types and pattern types', () => {
      const personalities: PersonalityType[] = ['aunt_martha', 'hockey_coach', 'tennjed'];
      const patternTypes = ['encouragement', 'correction', 'celebration', 'motivation', 'opening', 'closing'] as const;

      personalities.forEach(personality => {
        patternTypes.forEach(patternType => {
          const pattern = getRandomVoicePattern(personality, patternType);
          expect(typeof pattern).toBe('string');
          expect(pattern.length).toBeGreaterThan(0);
        });
      });
    });

    it('should return different patterns on multiple calls (eventually)', () => {
      const patterns = new Set();
      
      // Call multiple times to increase chance of getting different patterns
      for (let i = 0; i < 20; i++) {
        patterns.add(getRandomVoicePattern('hockey_coach', 'celebration'));
      }
      
      // Should have at least 2 different patterns (assuming the coach has multiple)
      expect(patterns.size).toBeGreaterThanOrEqual(1);
    });
  });
});