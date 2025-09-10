import { describe, it, expect } from 'vitest';
import { GlossarySearchService } from '../search';
import { GlossaryTerm } from '../types';

const mockTerms: GlossaryTerm[] = [
  {
    id: '1',
    term: 'API',
    definition: 'Application Programming Interface - a set of protocols and tools for building software applications',
    category: 'Technical',
    tags: ['technical', 'integration'],
    salesContext: 'Used when discussing technical integration capabilities',
    usageExamples: ['Our API allows seamless integration with your existing systems'],
    relatedTerms: ['REST', 'SOAP', 'Integration'],
    competitiveInfo: 'Our API is more flexible than competitors',
    createdBy: 'user1',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: '2',
    term: 'REST API',
    definition: 'Representational State Transfer API - an architectural style for designing networked applications',
    category: 'Technical',
    tags: ['technical', 'integration', 'web'],
    salesContext: 'Highlight when customers need modern web-based integrations',
    usageExamples: ['Our REST API follows industry standards for easy adoption'],
    relatedTerms: ['API', 'HTTP', 'JSON'],
    competitiveInfo: undefined,
    createdBy: 'user1',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02')
  },
  {
    id: '3',
    term: 'Unified API',
    definition: 'A single API that provides access to multiple underlying systems or services',
    category: 'Product',
    tags: ['product', 'integration', 'unified'],
    salesContext: 'Key differentiator - one API instead of many',
    usageExamples: ['Instead of managing 20 different APIs, use our unified API'],
    relatedTerms: ['API', 'Integration', 'Abstraction'],
    competitiveInfo: 'Major advantage over point-to-point solutions',
    createdBy: 'user1',
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-03')
  }
];

describe('GlossarySearchService', () => {
  describe('searchTerms', () => {
    it('should return exact matches with highest score', () => {
      const results = GlossarySearchService.searchTerms(mockTerms, {
        query: 'API',
        fuzzy: true
      });

      expect(results).toHaveLength(3);
      expect(results[0].term.term).toBe('API');
      expect(results[0].score).toBeGreaterThan(results[1].score);
      expect(results[0].matchType).toBe('exact');
    });

    it('should return partial matches', () => {
      const results = GlossarySearchService.searchTerms(mockTerms, {
        query: 'unified',
        fuzzy: true
      });

      expect(results).toHaveLength(1);
      expect(results[0].term.term).toBe('Unified API');
      expect(results[0].matchType).toBe('partial');
    });

    it('should search in definitions', () => {
      const results = GlossarySearchService.searchTerms(mockTerms, {
        query: 'architectural style',
        fuzzy: true
      });

      expect(results).toHaveLength(1);
      expect(results[0].term.term).toBe('REST API');
    });

    it('should filter by category', () => {
      const results = GlossarySearchService.searchTerms(mockTerms, {
        query: 'API',
        category: 'Product',
        fuzzy: true
      });

      expect(results).toHaveLength(1);
      expect(results[0].term.term).toBe('Unified API');
    });

    it('should filter by tags', () => {
      const results = GlossarySearchService.searchTerms(mockTerms, {
        query: 'API',
        tags: ['web'],
        fuzzy: true
      });

      expect(results).toHaveLength(1);
      expect(results[0].term.term).toBe('REST API');
    });

    it('should limit results', () => {
      const results = GlossarySearchService.searchTerms(mockTerms, {
        query: 'API',
        limit: 2,
        fuzzy: true
      });

      expect(results).toHaveLength(2);
    });

    it('should return empty array for empty query', () => {
      const results = GlossarySearchService.searchTerms(mockTerms, {
        query: '',
        fuzzy: true
      });

      expect(results).toHaveLength(0);
    });

    it('should handle fuzzy matching', () => {
      const results = GlossarySearchService.searchTerms(mockTerms, {
        query: 'AP',
        fuzzy: true
      });

      expect(results.length).toBeGreaterThan(0);
      expect(results.some(r => r.matchType === 'fuzzy')).toBe(true);
    });
  });

  describe('getAutoComplete', () => {
    it('should return suggestions for partial matches', () => {
      const suggestions = GlossarySearchService.getAutoComplete(mockTerms, 'AP');

      expect(suggestions).toHaveLength(1);
      expect(suggestions[0].term).toBe('API');
    });

    it('should return multiple suggestions ordered by relevance', () => {
      const suggestions = GlossarySearchService.getAutoComplete(mockTerms, 'A');

      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions[0].score).toBeGreaterThanOrEqual(suggestions[1]?.score || 0);
    });

    it('should return empty array for empty input', () => {
      const suggestions = GlossarySearchService.getAutoComplete(mockTerms, '');

      expect(suggestions).toHaveLength(0);
    });

    it('should limit suggestions to 5', () => {
      // Create more terms to test limit
      const manyTerms = Array.from({ length: 10 }, (_, i) => ({
        ...mockTerms[0],
        id: `term-${i}`,
        term: `API ${i}`
      }));

      const suggestions = GlossarySearchService.getAutoComplete(manyTerms, 'API');

      expect(suggestions.length).toBeLessThanOrEqual(5);
    });
  });

  describe('getSimilarTerms', () => {
    it('should return terms with same category', () => {
      const similar = GlossarySearchService.getSimilarTerms(mockTerms, mockTerms[0]);

      expect(similar.length).toBeGreaterThan(0);
      expect(similar.some(term => term.category === mockTerms[0].category)).toBe(true);
    });

    it('should return terms with shared tags', () => {
      const similar = GlossarySearchService.getSimilarTerms(mockTerms, mockTerms[0]);

      expect(similar.length).toBeGreaterThan(0);
      expect(similar.some(term => 
        term.tags.some(tag => mockTerms[0].tags.includes(tag))
      )).toBe(true);
    });

    it('should return terms mentioned in relatedTerms', () => {
      const similar = GlossarySearchService.getSimilarTerms(mockTerms, mockTerms[2]);

      expect(similar.some(term => 
        mockTerms[2].relatedTerms.includes(term.term)
      )).toBe(true);
    });

    it('should not include the target term itself', () => {
      const similar = GlossarySearchService.getSimilarTerms(mockTerms, mockTerms[0]);

      expect(similar.every(term => term.id !== mockTerms[0].id)).toBe(true);
    });

    it('should limit results to 5', () => {
      const similar = GlossarySearchService.getSimilarTerms(mockTerms, mockTerms[0]);

      expect(similar.length).toBeLessThanOrEqual(5);
    });
  });
});