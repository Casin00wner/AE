import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GlossaryService } from '../service';
import { CreateTermRequest, UpdateTermRequest } from '../types';

// Mock Prisma Client
const mockPrisma = {
  glossaryTerm: {
    create: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
    groupBy: vi.fn()
  }
};

const mockTerm = {
  id: '1',
  term: 'API',
  definition: 'Application Programming Interface',
  category: 'Technical',
  tags: ['technical', 'integration'],
  salesContext: 'Used for technical discussions',
  usageExamples: ['Our API is RESTful'],
  relatedTerms: ['REST', 'HTTP'],
  competitiveInfo: 'Better than competitors',
  createdBy: 'user1',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01')
};

describe('GlossaryService', () => {
  let service: GlossaryService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new GlossaryService(mockPrisma as any);
  });

  describe('createTerm', () => {
    it('should create a new term successfully', async () => {
      const request: CreateTermRequest = {
        term: 'API',
        definition: 'Application Programming Interface',
        category: 'Technical',
        tags: ['technical'],
        salesContext: 'Used for technical discussions'
      };

      mockPrisma.glossaryTerm.findFirst.mockResolvedValue(null);
      mockPrisma.glossaryTerm.create.mockResolvedValue(mockTerm);

      const result = await service.createTerm(request, 'user1');

      expect(mockPrisma.glossaryTerm.findFirst).toHaveBeenCalledWith({
        where: {
          term: request.term,
          category: request.category
        }
      });

      expect(mockPrisma.glossaryTerm.create).toHaveBeenCalledWith({
        data: {
          term: request.term,
          definition: request.definition,
          category: request.category,
          tags: request.tags,
          salesContext: request.salesContext,
          usageExamples: [],
          relatedTerms: [],
          competitiveInfo: undefined,
          createdBy: 'user1'
        }
      });

      expect(result.term).toBe('API');
    });

    it('should throw error for duplicate term in same category', async () => {
      const request: CreateTermRequest = {
        term: 'API',
        definition: 'Application Programming Interface',
        category: 'Technical'
      };

      mockPrisma.glossaryTerm.findFirst.mockResolvedValue(mockTerm);

      await expect(service.createTerm(request, 'user1')).rejects.toThrow(
        'Term "API" already exists in category "Technical"'
      );
    });

    it('should handle uncategorized terms', async () => {
      const request: CreateTermRequest = {
        term: 'API',
        definition: 'Application Programming Interface'
      };

      mockPrisma.glossaryTerm.findFirst.mockResolvedValue(null);
      mockPrisma.glossaryTerm.create.mockResolvedValue({
        ...mockTerm,
        category: null
      });

      await service.createTerm(request, 'user1');

      expect(mockPrisma.glossaryTerm.findFirst).toHaveBeenCalledWith({
        where: {
          term: request.term,
          category: null
        }
      });
    });
  });

  describe('updateTerm', () => {
    it('should update an existing term successfully', async () => {
      const updates: UpdateTermRequest = {
        definition: 'Updated definition',
        tags: ['updated', 'tags']
      };

      mockPrisma.glossaryTerm.findUnique.mockResolvedValue(mockTerm);
      mockPrisma.glossaryTerm.update.mockResolvedValue({
        ...mockTerm,
        ...updates,
        updatedAt: new Date()
      });

      const result = await service.updateTerm('1', updates, 'user1');

      expect(mockPrisma.glossaryTerm.findUnique).toHaveBeenCalledWith({
        where: { id: '1' }
      });

      expect(mockPrisma.glossaryTerm.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: {
          ...updates,
          updatedAt: expect.any(Date)
        }
      });

      expect(result.definition).toBe('Updated definition');
    });

    it('should throw error for non-existent term', async () => {
      mockPrisma.glossaryTerm.findUnique.mockResolvedValue(null);

      await expect(service.updateTerm('999', {}, 'user1')).rejects.toThrow(
        'Term with id "999" not found'
      );
    });

    it('should check for duplicates when updating term name or category', async () => {
      const updates: UpdateTermRequest = {
        term: 'New Term Name',
        category: 'New Category'
      };

      mockPrisma.glossaryTerm.findUnique.mockResolvedValue(mockTerm);
      mockPrisma.glossaryTerm.findFirst.mockResolvedValue({
        ...mockTerm,
        id: '2' // Different ID to simulate duplicate
      });

      await expect(service.updateTerm('1', updates, 'user1')).rejects.toThrow(
        'Term "New Term Name" already exists in category "New Category"'
      );
    });
  });

  describe('deleteTerm', () => {
    it('should delete a term successfully', async () => {
      mockPrisma.glossaryTerm.delete.mockResolvedValue(mockTerm);

      const result = await service.deleteTerm('1');

      expect(mockPrisma.glossaryTerm.delete).toHaveBeenCalledWith({
        where: { id: '1' }
      });
      expect(result).toBe(true);
    });

    it('should return false if term does not exist', async () => {
      mockPrisma.glossaryTerm.delete.mockRejectedValue(new Error('Not found'));

      const result = await service.deleteTerm('999');

      expect(result).toBe(false);
    });
  });

  describe('getTermById', () => {
    it('should return term if found', async () => {
      mockPrisma.glossaryTerm.findUnique.mockResolvedValue(mockTerm);

      const result = await service.getTermById('1');

      expect(mockPrisma.glossaryTerm.findUnique).toHaveBeenCalledWith({
        where: { id: '1' }
      });
      expect(result?.term).toBe('API');
    });

    it('should return null if not found', async () => {
      mockPrisma.glossaryTerm.findUnique.mockResolvedValue(null);

      const result = await service.getTermById('999');

      expect(result).toBeNull();
    });
  });

  describe('getTermByName', () => {
    it('should find term by name and category', async () => {
      mockPrisma.glossaryTerm.findFirst.mockResolvedValue(mockTerm);

      const result = await service.getTermByName('API', 'Technical');

      expect(mockPrisma.glossaryTerm.findFirst).toHaveBeenCalledWith({
        where: {
          term: 'API',
          category: 'Technical'
        }
      });
      expect(result?.term).toBe('API');
    });

    it('should handle uncategorized terms', async () => {
      mockPrisma.glossaryTerm.findFirst.mockResolvedValue(mockTerm);

      await service.getTermByName('API');

      expect(mockPrisma.glossaryTerm.findFirst).toHaveBeenCalledWith({
        where: {
          term: 'API',
          category: null
        }
      });
    });
  });

  describe('getCategories', () => {
    it('should return categories with term counts', async () => {
      mockPrisma.glossaryTerm.groupBy.mockResolvedValue([
        { category: 'Technical', _count: { id: 5 } },
        { category: 'Product', _count: { id: 3 } },
        { category: null, _count: { id: 2 } }
      ]);

      const result = await service.getCategories();

      expect(result).toHaveLength(3);
      expect(result[0]).toEqual({
        id: 'Technical',
        name: 'Technical',
        termCount: 5
      });
      expect(result[2]).toEqual({
        id: 'uncategorized',
        name: 'Uncategorized',
        termCount: 2
      });
    });
  });

  describe('getAllTerms', () => {
    it('should return paginated terms', async () => {
      const mockTerms = [mockTerm];
      mockPrisma.glossaryTerm.findMany.mockResolvedValue(mockTerms);
      mockPrisma.glossaryTerm.count.mockResolvedValue(10);

      const result = await service.getAllTerms(1, 5);

      expect(mockPrisma.glossaryTerm.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 5,
        orderBy: { term: 'asc' }
      });

      expect(result.terms).toHaveLength(1);
      expect(result.total).toBe(10);
      expect(result.hasMore).toBe(true);
    });

    it('should handle last page correctly', async () => {
      const mockTerms = [mockTerm];
      mockPrisma.glossaryTerm.findMany.mockResolvedValue(mockTerms);
      mockPrisma.glossaryTerm.count.mockResolvedValue(1);

      const result = await service.getAllTerms(1, 5);

      expect(result.hasMore).toBe(false);
    });
  });

  describe('bulkImport', () => {
    it('should import multiple terms successfully', async () => {
      const terms = [
        { term: 'API', definition: 'Application Programming Interface' },
        { term: 'REST', definition: 'Representational State Transfer' }
      ];

      mockPrisma.glossaryTerm.findFirst.mockResolvedValue(null);
      mockPrisma.glossaryTerm.create.mockResolvedValue(mockTerm);

      const result = await service.bulkImport(terms, 'user1');

      expect(result.successful).toBe(2);
      expect(result.failed).toBe(0);
      expect(result.errors).toHaveLength(0);
    });

    it('should handle partial failures', async () => {
      const terms = [
        { term: 'API', definition: 'Application Programming Interface' },
        { term: 'Duplicate', definition: 'This will fail' }
      ];

      mockPrisma.glossaryTerm.findFirst
        .mockResolvedValueOnce(null) // First term is unique
        .mockResolvedValueOnce(mockTerm); // Second term is duplicate

      mockPrisma.glossaryTerm.create.mockResolvedValue(mockTerm);

      const result = await service.bulkImport(terms, 'user1');

      expect(result.successful).toBe(1);
      expect(result.failed).toBe(1);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].term).toBe('Duplicate');
    });
  });
});