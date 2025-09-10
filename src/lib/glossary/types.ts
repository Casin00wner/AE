// Glossary types and interfaces

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  category?: string;
  tags: string[];
  salesContext?: string;
  usageExamples: string[];
  relatedTerms: string[];
  competitiveInfo?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTermRequest {
  term: string;
  definition: string;
  category?: string;
  tags?: string[];
  salesContext?: string;
  usageExamples?: string[];
  relatedTerms?: string[];
  competitiveInfo?: string;
}

export interface UpdateTermRequest {
  term?: string;
  definition?: string;
  category?: string;
  tags?: string[];
  salesContext?: string;
  usageExamples?: string[];
  relatedTerms?: string[];
  competitiveInfo?: string;
}

export interface SearchOptions {
  query: string;
  category?: string;
  tags?: string[];
  limit?: number;
  fuzzy?: boolean;
}

export interface SearchResult {
  term: GlossaryTerm;
  score: number;
  matchType: 'exact' | 'fuzzy' | 'partial';
  highlightedTerm?: string;
  highlightedDefinition?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  termCount: number;
}

export interface AutoCompleteResult {
  term: string;
  category?: string;
  score: number;
}

export interface TermRelationship {
  fromTermId: string;
  toTermId: string;
  relationshipType: 'related' | 'synonym' | 'antonym' | 'parent' | 'child';
}

export interface ImportTermRequest {
  term: string;
  definition: string;
  category?: string;
  tags?: string[];
  salesContext?: string;
  usageExamples?: string[];
  relatedTerms?: string[];
  competitiveInfo?: string;
}

export interface ImportResult {
  successful: number;
  failed: number;
  errors: Array<{
    term: string;
    error: string;
  }>;
}

export interface TermVersion {
  id: string;
  termId: string;
  version: number;
  changes: Record<string, any>;
  changedBy: string;
  changedAt: Date;
}