/**
 * StackOne Competitive Intelligence System ("Haterade")
 * Main exports for the competitive intelligence module
 */

// Types
export * from './types';

// Services
export { competitiveIntelligenceService } from './service';
export { competitiveAnalyticsService } from './analytics';
export { ContentIngestionService, defaultIngestionConfig } from './ingestion';

// Type guards and utilities
export const isStackOneIntelligence = (intel: any): intel is import('./types').StackOneIntelligence => {
  return intel && typeof intel === 'object' && intel.stackOneSpecific === true;
};

export const getSeverityLevel = (severity: string): number => {
  const levels = { low: 1, medium: 2, high: 3, critical: 4 };
  return levels[severity as keyof typeof levels] || 1;
};

export const formatCategoryName = (category: string): string => {
  return category.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
};

// Default configurations
export const STACKONE_COMPETITORS = [
  'zapier', 'mulesoft', 'workato', 'tray', 'integromat', 'make', 'n8n'
];

export const STACKONE_FOCUS_AREAS = [
  'workday integration',
  'unified api',
  'ai agents',
  'context-aware agents',
  'enterprise integrations',
  'authentication complexity',
  'soap vs rest'
];