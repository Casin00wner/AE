// Main glossary module exports

export * from './types';
export * from './service';
export * from './search';
export * from './sample-data';
export * from './validation';
export * from './stackone-context';
export * from './document-integration';

// Re-export for convenience
export { GlossaryService } from './service';
export { GlossarySearchService } from './search';
export { StackOneContextService } from './stackone-context';
export { DocumentIntegrationService } from './document-integration';
export { seedGlossary } from './seed';