// Validation utilities for glossary terms

import { CreateTermRequest, UpdateTermRequest } from './types';

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

/**
 * Validate term creation request
 */
export function validateCreateTerm(data: CreateTermRequest): ValidationResult {
  const errors: ValidationError[] = [];

  // Required fields
  if (!data.term || !data.term.trim()) {
    errors.push({ field: 'term', message: 'Term is required' });
  } else if (data.term.length > 200) {
    errors.push({ field: 'term', message: 'Term must be 200 characters or less' });
  }

  if (!data.definition || !data.definition.trim()) {
    errors.push({ field: 'definition', message: 'Definition is required' });
  } else if (data.definition.length > 2000) {
    errors.push({ field: 'definition', message: 'Definition must be 2000 characters or less' });
  }

  // Optional field validation
  if (data.category && data.category.length > 100) {
    errors.push({ field: 'category', message: 'Category must be 100 characters or less' });
  }

  if (data.salesContext && data.salesContext.length > 1000) {
    errors.push({ field: 'salesContext', message: 'Sales context must be 1000 characters or less' });
  }

  if (data.competitiveInfo && data.competitiveInfo.length > 1000) {
    errors.push({ field: 'competitiveInfo', message: 'Competitive info must be 1000 characters or less' });
  }

  // Array field validation
  if (data.tags && data.tags.length > 20) {
    errors.push({ field: 'tags', message: 'Maximum 20 tags allowed' });
  }

  if (data.usageExamples && data.usageExamples.length > 10) {
    errors.push({ field: 'usageExamples', message: 'Maximum 10 usage examples allowed' });
  }

  if (data.relatedTerms && data.relatedTerms.length > 20) {
    errors.push({ field: 'relatedTerms', message: 'Maximum 20 related terms allowed' });
  }

  // Validate individual array items
  if (data.tags) {
    data.tags.forEach((tag, index) => {
      if (tag.length > 50) {
        errors.push({ field: `tags[${index}]`, message: 'Tag must be 50 characters or less' });
      }
    });
  }

  if (data.usageExamples) {
    data.usageExamples.forEach((example, index) => {
      if (example.length > 500) {
        errors.push({ field: `usageExamples[${index}]`, message: 'Usage example must be 500 characters or less' });
      }
    });
  }

  if (data.relatedTerms) {
    data.relatedTerms.forEach((term, index) => {
      if (term.length > 200) {
        errors.push({ field: `relatedTerms[${index}]`, message: 'Related term must be 200 characters or less' });
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate term update request
 */
export function validateUpdateTerm(data: UpdateTermRequest): ValidationResult {
  const errors: ValidationError[] = [];

  // Only validate fields that are being updated
  if (data.term !== undefined) {
    if (!data.term || !data.term.trim()) {
      errors.push({ field: 'term', message: 'Term cannot be empty' });
    } else if (data.term.length > 200) {
      errors.push({ field: 'term', message: 'Term must be 200 characters or less' });
    }
  }

  if (data.definition !== undefined) {
    if (!data.definition || !data.definition.trim()) {
      errors.push({ field: 'definition', message: 'Definition cannot be empty' });
    } else if (data.definition.length > 2000) {
      errors.push({ field: 'definition', message: 'Definition must be 2000 characters or less' });
    }
  }

  if (data.category !== undefined && data.category && data.category.length > 100) {
    errors.push({ field: 'category', message: 'Category must be 100 characters or less' });
  }

  if (data.salesContext !== undefined && data.salesContext && data.salesContext.length > 1000) {
    errors.push({ field: 'salesContext', message: 'Sales context must be 1000 characters or less' });
  }

  if (data.competitiveInfo !== undefined && data.competitiveInfo && data.competitiveInfo.length > 1000) {
    errors.push({ field: 'competitiveInfo', message: 'Competitive info must be 1000 characters or less' });
  }

  // Array field validation
  if (data.tags !== undefined && data.tags && data.tags.length > 20) {
    errors.push({ field: 'tags', message: 'Maximum 20 tags allowed' });
  }

  if (data.usageExamples !== undefined && data.usageExamples && data.usageExamples.length > 10) {
    errors.push({ field: 'usageExamples', message: 'Maximum 10 usage examples allowed' });
  }

  if (data.relatedTerms !== undefined && data.relatedTerms && data.relatedTerms.length > 20) {
    errors.push({ field: 'relatedTerms', message: 'Maximum 20 related terms allowed' });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Sanitize term data by trimming whitespace and removing empty values
 */
export function sanitizeTermData<T extends CreateTermRequest | UpdateTermRequest>(data: T): T {
  const sanitized = { ...data };

  // Trim string fields
  if (sanitized.term) {
    sanitized.term = sanitized.term.trim();
  }
  if (sanitized.definition) {
    sanitized.definition = sanitized.definition.trim();
  }
  if (sanitized.category) {
    sanitized.category = sanitized.category.trim() || undefined;
  }
  if (sanitized.salesContext) {
    sanitized.salesContext = sanitized.salesContext.trim() || undefined;
  }
  if (sanitized.competitiveInfo) {
    sanitized.competitiveInfo = sanitized.competitiveInfo.trim() || undefined;
  }

  // Clean array fields
  if (sanitized.tags) {
    sanitized.tags = sanitized.tags
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);
  }

  if (sanitized.usageExamples) {
    sanitized.usageExamples = sanitized.usageExamples
      .map(example => example.trim())
      .filter(example => example.length > 0);
  }

  if (sanitized.relatedTerms) {
    sanitized.relatedTerms = sanitized.relatedTerms
      .map(term => term.trim())
      .filter(term => term.length > 0);
  }

  return sanitized;
}

/**
 * Check if a search query is valid
 */
export function validateSearchQuery(query: string): ValidationResult {
  const errors: ValidationError[] = [];

  if (query.length > 200) {
    errors.push({ field: 'query', message: 'Search query must be 200 characters or less' });
  }

  // Check for potentially problematic characters
  const dangerousChars = /[<>'"&]/;
  if (dangerousChars.test(query)) {
    errors.push({ field: 'query', message: 'Search query contains invalid characters' });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}