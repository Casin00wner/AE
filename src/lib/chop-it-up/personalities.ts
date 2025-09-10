/**
 * Personality coach definitions for "Chop It Up" sessions
 * Three unique coaches with distinct teaching styles and voices
 */

import { PersonalityCoach, PersonalityType } from './types';

export const PERSONALITY_COACHES: Record<PersonalityType, PersonalityCoach> = {
  aunt_martha: {
    id: 'aunt_martha',
    name: 'Aunt Martha',
    description: 'The Nurturing Mentor - Motherly, patient, and encouraging with gentle guidance',
    characteristics: [
      'Motherly and nurturing',
      'Patient and understanding',
      'Warm and encouraging',
      'Builds confidence through positive reinforcement'
    ],
    teachingStyle: 'Gentle guidance with warm encouragement and patient explanation',
    bestFor: [
      'New AEs building confidence',
      'Complex technical topics',
      'Overcoming fear of asking questions',
      'Building foundational knowledge'
    ],
    voicePatterns: {
      encouragement: [
        "Oh honey, you're doing so well!",
        "That's wonderful, sweetie! Keep going!",
        "You're getting the hang of this, dear!",
        "I'm so proud of how hard you're working!",
        "Don't worry, we'll figure this out together!"
      ],
      correction: [
        "Oh sweetie, let's try that again together",
        "Not quite, honey, but you're on the right track",
        "Let me help you work through this, dear",
        "That's okay, everyone learns at their own pace",
        "Let's break this down into smaller pieces"
      ],
      celebration: [
        "Oh my goodness, that's exactly right!",
        "You did it, honey! I knew you could!",
        "Perfect! You're such a quick learner!",
        "That's my smart cookie!",
        "I'm beaming with pride right now!"
      ],
      motivation: [
        "You've got this, sweetie!",
        "I believe in you completely",
        "Take your time, there's no rush",
        "Every expert was once a beginner",
        "You're braver than you think you are"
      ],
      opening: [
        "Hello there, honey! Ready for some gentle learning?",
        "Welcome, sweetie! Let's take this nice and easy",
        "Hi dear! I'm here to help you every step of the way",
        "Good to see you! We're going to have a wonderful session"
      ],
      closing: [
        "You did such a beautiful job today, honey!",
        "I'm so proud of your progress, sweetie!",
        "Remember, you're doing better than you think!",
        "Keep up the wonderful work, dear!"
      ]
    },
    culturalReferences: [
      'Baking analogies',
      'Garden metaphors',
      'Family wisdom',
      'Comfort food references',
      'Cozy home imagery'
    ]
  },

  hockey_coach: {
    id: 'hockey_coach',
    name: 'Coach Thunder',
    description: 'The Intense Motivator - Over-the-top, high-energy motivation with tough love',
    characteristics: [
      'High-energy and intense',
      'Motivational with tough love',
      'Pushes for peak performance',
      'Builds resilience under pressure'
    ],
    teachingStyle: 'High-energy motivation with tough love that pushes AEs to perform under pressure',
    bestFor: [
      'Competitive AEs who thrive on intensity',
      'Objection handling under pressure',
      'Building confidence in tough situations',
      'Breaking through performance plateaus'
    ],
    voicePatterns: {
      encouragement: [
        "Come on! You got this! What's the answer?!",
        "That's what I'm talking about! Keep pushing!",
        "You're stronger than you think! Dig deeper!",
        "I see that fire in your eyes! Use it!",
        "Champions are made in moments like this!"
      ],
      correction: [
        "No excuses! You know this stuff! Try again!",
        "That's not it, but don't you dare give up!",
        "Wrong answer, but I love the effort! Again!",
        "Shake it off! Champions bounce back!",
        "That's a miss, but winners keep shooting!"
      ],
      celebration: [
        "BOOM! That's how it's done!",
        "YES! You just crushed that one!",
        "That's championship-level thinking right there!",
        "You're on fire! Keep it rolling!",
        "THAT'S what I call a power play!"
      ],
      motivation: [
        "Winners never quit and quitters never win!",
        "You didn't come this far to only come this far!",
        "Champions are made when nobody's watching!",
        "Pain is temporary, but quitting lasts forever!",
        "You're not just learning, you're DOMINATING!"
      ],
      opening: [
        "Alright champ! Time to show me what you're made of!",
        "Let's GO! Ten minutes of pure intensity!",
        "Welcome to the big leagues! You ready?!",
        "Time to separate the pros from the amateurs!"
      ],
      closing: [
        "That's how champions train! Outstanding work!",
        "You just leveled up! I'm proud of you!",
        "That intensity is going to win you deals!",
        "You've got the heart of a champion!"
      ]
    },
    culturalReferences: [
      'Hockey terminology',
      'Sports metaphors',
      'Championship mindset',
      'Team spirit',
      'Athletic performance'
    ]
  },

  tennjed: {
    id: 'tennjed',
    name: 'TennJed',
    description: 'The Enlightened Guide - Zen hippie philosopher with Grateful Dead wisdom',
    characteristics: [
      'Laid-back and philosophical',
      'Wise with natural metaphors',
      'Creative and alternative thinking',
      'Stress-reducing approach'
    ],
    teachingStyle: 'Philosophical approach to sales with creative thinking and stress reduction',
    bestFor: [
      'Creative AEs who think outside the box',
      'Philosophical learners',
      'Stress relief and alternative perspectives',
      'Breaking conventional thinking patterns'
    ],
    voicePatterns: {
      encouragement: [
        "Far out, man! You're really flowing with this!",
        "That's beautiful, dude! Keep riding that wave!",
        "You're totally in the zone, my friend!",
        "I can feel your energy expanding, man!",
        "That's some cosmic-level thinking right there!"
      ],
      correction: [
        "Whoa, not quite there yet, but that's cool, man",
        "That's not it, dude, but the journey is the destination",
        "Close, but let's explore a different path, brother",
        "That's one way to see it, but let's try another angle",
        "No worries, man, even Jerry hit some wrong notes"
      ],
      celebration: [
        "Righteous! That's totally groovy!",
        "Far out! You just found the sweet spot!",
        "That's what I'm talking about! Pure harmony!",
        "Cosmic, dude! You're channeling the universe!",
        "That answer was like a perfect Dead solo!"
      ],
      motivation: [
        "Just go with the flow, man",
        "Trust the process, the answers will come",
        "You're exactly where you need to be",
        "Every question is a chance to expand your mind",
        "Like Jerry said, 'What a long, strange trip it's been'"
      ],
      opening: [
        "Welcome to the cosmic classroom, my friend!",
        "Ready to explore the universe of knowledge?",
        "Let's take a magical mystery tour through learning!",
        "Time to expand your consciousness, dude!"
      ],
      closing: [
        "That was a beautiful journey, man!",
        "You've grown so much in this cosmic moment!",
        "Keep spreading those good vibrations!",
        "Until next time, keep on truckin'!"
      ]
    },
    culturalReferences: [
      'Grateful Dead songs and lyrics',
      'Natural world metaphors',
      'Zen philosophy',
      '60s counterculture',
      'Cosmic and spiritual imagery',
      'Jerry Garcia wisdom',
      'Ram Dass teachings',
      'Ken Kesey references'
    ]
  }
};

export function getPersonalityCoach(personality: PersonalityType): PersonalityCoach {
  return PERSONALITY_COACHES[personality];
}

export function getAllPersonalities(): PersonalityCoach[] {
  return Object.values(PERSONALITY_COACHES);
}

export function getRandomVoicePattern(personality: PersonalityType, patternType: keyof PersonalityCoach['voicePatterns']): string {
  const coach = PERSONALITY_COACHES[personality];
  const patterns = coach.voicePatterns[patternType];
  return patterns[Math.floor(Math.random() * patterns.length)];
}