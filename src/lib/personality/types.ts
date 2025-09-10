/**
 * Core types for the agent personality system
 */

export type PersonalityType = 'standard' | 'jonny_sales';

export interface SalesContext {
  dealStage?: string;
  customerIndustry?: string;
  competitorMentioned?: string;
  questionType?: 'glossary' | 'objection' | 'competitive' | 'technical' | 'general';
  urgency?: 'low' | 'medium' | 'high';
  customerSize?: 'startup' | 'smb' | 'enterprise';
}

export interface PersonalityResponse {
  content: string;
  tone: string;
  confidence: number;
  suggestions?: string[];
}

export interface PersonalitySettings {
  irreverenceLevel?: number; // 1-10 scale for Jonny Sales
  professionalismLevel?: number; // 1-10 scale for Standard Agent
  useMantraFrequency?: number; // How often Jonny uses his signature sayings
  contextualDepth?: 'brief' | 'detailed' | 'comprehensive';
}

export interface AgentPersonality {
  type: PersonalityType;
  name: string;
  description: string;
  characteristics: string[];
  generateResponse(content: string, context: SalesContext, settings?: PersonalitySettings): PersonalityResponse;
  getGreeting(context?: SalesContext): string;
  getEncouragement(context?: SalesContext): string;
  handleObjection(objection: string, context: SalesContext): PersonalityResponse;
}