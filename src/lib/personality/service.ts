/**
 * Agent Personality Service
 * Manages personality selection, switching, and response generation
 */

import { AgentPersonality, PersonalityType, SalesContext, PersonalityResponse, PersonalitySettings } from './types';
import { StandardAgentPersonality } from './standard';
import { JonnySalesPersonality } from './jonny-sales';

export class AgentPersonalityService {
  private personalities: Map<PersonalityType, AgentPersonality>;
  private userPersonalities: Map<string, PersonalityType>;

  constructor() {
    this.personalities = new Map();
    this.userPersonalities = new Map();
    
    // Initialize personalities
    this.personalities.set('standard', new StandardAgentPersonality());
    this.personalities.set('jonny_sales', new JonnySalesPersonality());
  }

  /**
   * Get a personality response based on user's selected personality
   */
  getPersonalityResponse(
    userId: string,
    content: string,
    context: SalesContext,
    settings?: PersonalitySettings
  ): PersonalityResponse {
    const personalityType = this.getUserPersonality(userId);
    const personality = this.personalities.get(personalityType);
    
    if (!personality) {
      throw new Error(`Personality ${personalityType} not found`);
    }

    return personality.generateResponse(content, context, settings);
  }

  /**
   * Switch user's personality preference
   */
  switchPersonality(userId: string, personalityType: PersonalityType): boolean {
    if (!this.personalities.has(personalityType)) {
      return false;
    }

    this.userPersonalities.set(userId, personalityType);
    return true;
  }

  /**
   * Get user's current personality type
   */
  getUserPersonality(userId: string): PersonalityType {
    return this.userPersonalities.get(userId) || 'standard';
  }

  /**
   * Get all available personality options
   */
  getPersonalityOptions(): AgentPersonality[] {
    return Array.from(this.personalities.values());
  }

  /**
   * Get a specific personality instance
   */
  getPersonality(type: PersonalityType): AgentPersonality | undefined {
    return this.personalities.get(type);
  }

  /**
   * Get greeting from user's selected personality
   */
  getGreeting(userId: string, context?: SalesContext): string {
    const personalityType = this.getUserPersonality(userId);
    const personality = this.personalities.get(personalityType);
    
    if (!personality) {
      return "Hello! How can I help you today?";
    }

    return personality.getGreeting(context);
  }

  /**
   * Get encouragement from user's selected personality
   */
  getEncouragement(userId: string, context?: SalesContext): string {
    const personalityType = this.getUserPersonality(userId);
    const personality = this.personalities.get(personalityType);
    
    if (!personality) {
      return "Keep up the great work!";
    }

    return personality.getEncouragement(context);
  }

  /**
   * Handle objection with user's selected personality
   */
  handleObjection(userId: string, objection: string, context: SalesContext): PersonalityResponse {
    const personalityType = this.getUserPersonality(userId);
    const personality = this.personalities.get(personalityType);
    
    if (!personality) {
      throw new Error(`Personality ${personalityType} not found`);
    }

    return personality.handleObjection(objection, context);
  }

  /**
   * Customize personality settings for a user
   */
  customizePersonality(userId: string, settings: PersonalitySettings): boolean {
    // In a real implementation, this would persist to database
    // For now, we'll just validate the settings
    if (settings.irreverenceLevel && (settings.irreverenceLevel < 1 || settings.irreverenceLevel > 10)) {
      return false;
    }
    
    if (settings.professionalismLevel && (settings.professionalismLevel < 1 || settings.professionalismLevel > 10)) {
      return false;
    }

    if (settings.useMantraFrequency && settings.useMantraFrequency < 1) {
      return false;
    }

    // Settings are valid
    return true;
  }

  /**
   * Get personality comparison for user selection
   */
  getPersonalityComparison(): Array<{
    type: PersonalityType;
    name: string;
    description: string;
    characteristics: string[];
    bestFor: string[];
  }> {
    return [
      {
        type: 'standard',
        name: 'Standard Agent',
        description: 'Professional, supportive, and structured guidance focused on best practices',
        characteristics: [
          'Professional tone',
          'Clear and methodical communication',
          'Process-oriented approach',
          'Best practices focused',
          'Encouraging and supportive'
        ],
        bestFor: [
          'New AEs learning the ropes',
          'Complex technical discussions',
          'Formal customer interactions',
          'Structured learning paths'
        ]
      },
      {
        type: 'jonny_sales',
        name: 'Jonny Sales',
        description: 'Direct, experienced "old sales dog" with street-smart wisdom and fearless honesty',
        characteristics: [
          'Direct and conversational',
          'Practical, battle-tested advice',
          'Cuts through corporate BS',
          'Confident without arrogance',
          'Hunter S. Thompson-inspired honesty'
        ],
        bestFor: [
          'Experienced AEs who want real talk',
          'Handling tough objections',
          'Competitive situations',
          'Building confidence and resilience'
        ]
      }
    ];
  }
}