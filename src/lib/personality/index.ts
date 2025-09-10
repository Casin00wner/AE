/**
 * Agent Personality System
 * Export all personality-related functionality
 */

export * from './types';
export * from './base';
export * from './standard';
export * from './jonny-sales';
export * from './service';

// Convenience exports
export { AgentPersonalityService } from './service';
export type { 
  PersonalityType, 
  SalesContext, 
  PersonalityResponse, 
  PersonalitySettings,
  AgentPersonality 
} from './types';