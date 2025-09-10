// Search service for glossary terms with fuzzy matching and auto-complete

import { GlossaryTerm, SearchOptions, SearchResult, AutoCompleteResult } from './types';

export class GlossarySearchService {
  /**
   * Search for terms with fuzzy matching and relevance scoring
   */
  static searchTerms(terms: GlossaryTerm[], options: SearchOptions): SearchResult[] {
    const { query, category, tags, limit = 10, fuzzy = true } = options;
    
    if (!query.trim()) {
      return [];
    }

    const queryLower = query.toLowerCase().trim();
    const results: SearchResult[] = [];

    for (const term of terms) {
      // Skip if category filter doesn't match
      if (category && term.category !== category) {
        continue;
      }

      // Skip if tag filter doesn't match
      if (tags && tags.length > 0) {
        const hasMatchingTag = tags.some(tag => 
          term.tags.some(termTag => termTag.toLowerCase().includes(tag.toLowerCase()))
        );
        if (!hasMatchingTag) {
          continue;
        }
      }

      const score = this.calculateRelevanceScore(term, queryLower, fuzzy);
      
      if (score > 0) {
        const matchType = this.getMatchType(term, queryLower);
        const result: SearchResult = {
          term,
          score,
          matchType,
          highlightedTerm: this.highlightMatches(term.term, queryLower),
          highlightedDefinition: this.highlightMatches(term.definition, queryLower)
        };
        results.push(result);
      }
    }

    // Sort by relevance score (descending)
    results.sort((a, b) => b.score - a.score);

    return results.slice(0, limit);
  }

  /**
   * Get auto-complete suggestions
   */
  static getAutoComplete(terms: GlossaryTerm[], partial: string): AutoCompleteResult[] {
    if (!partial.trim()) {
      return [];
    }

    const partialLower = partial.toLowerCase().trim();
    const suggestions: AutoCompleteResult[] = [];

    for (const term of terms) {
      if (term.term.toLowerCase().startsWith(partialLower)) {
        suggestions.push({
          term: term.term,
          category: term.category,
          score: this.calculateAutoCompleteScore(term.term, partialLower)
        });
      }
    }

    // Sort by score and return top 5
    return suggestions
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }

  /**
   * Get similar terms based on tags and categories
   */
  static getSimilarTerms(terms: GlossaryTerm[], targetTerm: GlossaryTerm): GlossaryTerm[] {
    const similar: Array<{ term: GlossaryTerm; score: number }> = [];

    for (const term of terms) {
      if (term.id === targetTerm.id) {
        continue;
      }

      let score = 0;

      // Same category gets high score
      if (term.category === targetTerm.category) {
        score += 3;
      }

      // Shared tags
      const sharedTags = term.tags.filter(tag => 
        targetTerm.tags.some(targetTag => 
          targetTag.toLowerCase() === tag.toLowerCase()
        )
      );
      score += sharedTags.length * 2;

      // Related terms reference
      if (targetTerm.relatedTerms.includes(term.term) || 
          term.relatedTerms.includes(targetTerm.term)) {
        score += 5;
      }

      if (score > 0) {
        similar.push({ term, score });
      }
    }

    return similar
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(item => item.term);
  }

  /**
   * Calculate relevance score for a term against a query
   */
  private static calculateRelevanceScore(term: GlossaryTerm, query: string, fuzzy: boolean): number {
    let score = 0;
    const termLower = term.term.toLowerCase();
    const definitionLower = term.definition.toLowerCase();

    // Exact term match gets highest score
    if (termLower === query) {
      score += 100;
    }
    // Term starts with query
    else if (termLower.startsWith(query)) {
      score += 80;
    }
    // Term contains query
    else if (termLower.includes(query)) {
      score += 60;
    }
    // Fuzzy match on term
    else if (fuzzy && this.fuzzyMatch(termLower, query)) {
      score += 40;
    }

    // Definition contains query
    if (definitionLower.includes(query)) {
      score += 30;
    }

    // Tags contain query
    const tagMatch = term.tags.some(tag => 
      tag.toLowerCase().includes(query)
    );
    if (tagMatch) {
      score += 20;
    }

    // Sales context contains query
    if (term.salesContext && term.salesContext.toLowerCase().includes(query)) {
      score += 15;
    }

    // Usage examples contain query
    const exampleMatch = term.usageExamples.some(example => 
      example.toLowerCase().includes(query)
    );
    if (exampleMatch) {
      score += 10;
    }

    return score;
  }

  /**
   * Simple fuzzy matching algorithm
   */
  private static fuzzyMatch(text: string, pattern: string): boolean {
    const textLen = text.length;
    const patternLen = pattern.length;
    
    if (patternLen === 0) return true;
    if (textLen === 0) return false;

    let patternIdx = 0;
    let textIdx = 0;

    while (textIdx < textLen && patternIdx < patternLen) {
      if (text[textIdx] === pattern[patternIdx]) {
        patternIdx++;
      }
      textIdx++;
    }

    return patternIdx === patternLen;
  }

  /**
   * Determine the type of match
   */
  private static getMatchType(term: GlossaryTerm, query: string): 'exact' | 'fuzzy' | 'partial' {
    const termLower = term.term.toLowerCase();
    
    if (termLower === query) {
      return 'exact';
    } else if (termLower.includes(query)) {
      return 'partial';
    } else {
      return 'fuzzy';
    }
  }

  /**
   * Highlight matching text
   */
  private static highlightMatches(text: string, query: string): string {
    if (!query) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }

  /**
   * Calculate auto-complete score
   */
  private static calculateAutoCompleteScore(term: string, partial: string): number {
    const termLower = term.toLowerCase();
    const partialLower = partial.toLowerCase();
    
    // Exact prefix match gets highest score
    if (termLower.startsWith(partialLower)) {
      // Shorter terms get higher scores for better UX
      return 100 - term.length;
    }
    
    return 0;
  }
}