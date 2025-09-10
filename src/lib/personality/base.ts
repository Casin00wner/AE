/**
 * Base personality class with common functionality
 */

import { AgentPersonality, PersonalityType, SalesContext, PersonalityResponse, PersonalitySettings } from './types';

export abstract class BasePersonality implements AgentPersonality {
  abstract type: PersonalityType;
  abstract name: string;
  abstract description: string;
  abstract characteristics: string[];

  protected defaultSettings: PersonalitySettings = {
    contextualDepth: 'detailed'
  };

  abstract generateResponse(content: string, context: SalesContext, settings?: PersonalitySettings): PersonalityResponse;
  abstract getGreeting(context?: SalesContext): string;
  abstract getEncouragement(context?: SalesContext): string;
  abstract handleObjection(objection: string, context: SalesContext): PersonalityResponse;

  /**
   * Common utility methods for all personalities
   */
  protected mergeSettings(settings?: PersonalitySettings): PersonalitySettings {
    return { ...this.defaultSettings, ...settings };
  }

  protected getContextualPrefix(context: SalesContext): string {
    if (context.urgency === 'high') {
      return 'This is time-sensitive: ';
    }
    if (context.dealStage === 'closing') {
      return 'For this closing opportunity: ';
    }
    if (context.competitorMentioned) {
      return `Regarding ${context.competitorMentioned}: `;
    }
    return '';
  }

  protected formatResponse(content: string, tone: string, confidence: number, suggestions?: string[]): PersonalityResponse {
    return {
      content: content.trim(),
      tone,
      confidence: Math.max(0, Math.min(100, confidence)),
      suggestions
    };
  }
}