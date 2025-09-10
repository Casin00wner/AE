import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { DocumentIntegrationService, DocumentSource, Document } from '../document-integration';
import { stackOneService } from '../../stackone';

// Mock StackOne service
vi.mock('../../stackone', () => ({
  stackOneService: {
    makeRequest: vi.fn(),
    getFilePicker: vi.fn(),
    getSelectedFiles: vi.fn()
  }
}));

// Mock Prisma
const mockPrisma = {
  documentSource: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    deleteMany: vi.fn()
  },
  document: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    count: vi.fn(),
    upsert: vi.fn(),
    deleteMany: vi.fn(),
    groupBy: vi.fn()
  },
  extractedTerm: {
    findMany: vi.fn(),
    upsert: vi.fn(),
    deleteMany: vi.fn()
  }
} as unknown as PrismaClient;

describe('DocumentIntegrationService', () => {
  let service: DocumentIntegrationService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new DocumentIntegrationService(mockPrisma);
  });

  describe('getDocumentSources', () => {
    it('should return formatted document sources', async () => {
      const mockSources = [
        {
          id: '1',
          name: 'Test SharePoint',
          type: 'sharepoint',
          connectionId: 'conn-123',
          enabled: true,
          lastSync: new Date('2024-01-01'),
          syncStatus: 'idle',
          errorMessage: null
        }
      ];

      (mockPrisma.documentSource.findMany as Mock).mockResolvedValue(mockSources);

      const result = await service.getDocumentSources();

      expect(result).toEqual([
        {
          id: '1',
          name: 'Test SharePoint',
          type: 'sharepoint',
          connectionId: 'conn-123',
          enabled: true,
          lastSync: new Date('2024-01-01'),
          syncStatus: 'idle',
          errorMessage: null
        }
      ]);
    });
  });

  describe('addDocumentSource', () => {
    it('should validate connection and create source', async () => {
      const sourceData = {
        name: 'Test Source',
        type: 'sharepoint' as DocumentSource['type'],
        connectionId: 'conn-123',
        enabled: true
      };

      const mockCreated = {
        id: '1',
        ...sourceData,
        syncStatus: 'idle'
      };

      (stackOneService.makeRequest as Mock).mockResolvedValue({ valid: true });
      (mockPrisma.documentSource.create as Mock).mockResolvedValue(mockCreated);

      const result = await service.addDocumentSource(sourceData);

      expect(stackOneService.makeRequest).toHaveBeenCalledWith(
        '/documents/connections/conn-123/validate'
      );
      expect(mockPrisma.documentSource.create).toHaveBeenCalledWith({
        data: {
          name: 'Test Source',
          type: 'sharepoint',
          connectionId: 'conn-123',
          enabled: true,
          syncStatus: 'idle'
        }
      });
      expect(result.id).toBe('1');
    });

    it('should throw error for invalid connection', async () => {
      const sourceData = {
        name: 'Test Source',
        type: 'sharepoint' as DocumentSource['type'],
        connectionId: 'invalid-conn',
        enabled: true
      };

      (stackOneService.makeRequest as Mock).mockResolvedValue({ 
        valid: false, 
        error: 'Connection not found' 
      });

      await expect(service.addDocumentSource(sourceData)).rejects.toThrow(
        'Invalid connection: Connection not found'
      );
    });
  });

  describe('syncDocumentSource', () => {
    it('should sync documents and extract terms', async () => {
      const sourceId = '1';
      const mockSource = {
        id: sourceId,
        connectionId: 'conn-123',
        type: 'sharepoint'
      };

      const mockDocuments = [
        {
          id: 'doc-1',
          title: 'Test Document',
          content: 'This is a test document about APIs.',
          url: 'https://example.com/doc1',
          path: '/documents/test.docx',
          lastModified: '2024-01-01T00:00:00Z',
          author: { name: 'John Doe' },
          tags: ['api', 'documentation']
        }
      ];

      const mockExtractedTerms = [
        {
          name: 'API',
          definition: 'Application Programming Interface',
          context: 'Technical documentation',
          confidence: 0.9,
          section: 'Introduction'
        }
      ];

      (mockPrisma.documentSource.update as Mock).mockResolvedValue({});
      (mockPrisma.documentSource.findUnique as Mock).mockResolvedValue(mockSource);
      (stackOneService.makeRequest as Mock)
        .mockResolvedValueOnce({ data: mockDocuments }) // fetchDocumentsFromStackOne
        .mockResolvedValueOnce({ terms: mockExtractedTerms }); // extractTermsFromDocument
      (mockPrisma.document.upsert as Mock).mockResolvedValue({});
      (mockPrisma.extractedTerm.upsert as Mock).mockResolvedValue({});

      const result = await service.syncDocumentSource(sourceId);

      expect(result.sourceId).toBe(sourceId);
      expect(result.documentsProcessed).toBe(1);
      expect(result.termsExtracted).toBe(1);
      expect(result.errors).toEqual([]);
      expect(mockPrisma.documentSource.update).toHaveBeenCalledWith({
        where: { id: sourceId },
        data: { syncStatus: 'syncing' }
      });
    });

    it('should handle sync errors gracefully', async () => {
      const sourceId = '1';
      
      (mockPrisma.documentSource.update as Mock).mockResolvedValue({});
      (mockPrisma.documentSource.findUnique as Mock).mockResolvedValue(null);

      const result = await service.syncDocumentSource(sourceId);

      expect(result.errors).toContain('Document source 1 not found');
      expect(mockPrisma.documentSource.update).toHaveBeenCalledWith({
        where: { id: sourceId },
        data: {
          syncStatus: 'error',
          errorMessage: 'Document source 1 not found'
        }
      });
    });
  });

  describe('searchDocuments', () => {
    it('should search documents with filters', async () => {
      const mockDocuments = [
        {
          id: '1',
          sourceId: 'source-1',
          title: 'API Documentation',
          content: 'This document explains APIs',
          url: 'https://example.com/api-docs',
          path: '/docs/api.md',
          lastModified: new Date('2024-01-01'),
          author: 'John Doe',
          tags: ['api', 'documentation'],
          source: { type: 'confluence' }
        }
      ];

      const mockFacets = [
        { sourceId: 'source-1', _count: 1 }
      ];

      (mockPrisma.document.findMany as Mock).mockResolvedValue(mockDocuments);
      (mockPrisma.document.count as Mock).mockResolvedValue(1);
      (mockPrisma.document.groupBy as Mock)
        .mockResolvedValueOnce(mockFacets) // sources
        .mockResolvedValueOnce([]); // authors

      const result = await service.searchDocuments({
        query: 'API',
        limit: 10,
        offset: 0
      });

      expect(result.documents).toHaveLength(1);
      expect(result.totalCount).toBe(1);
      expect(result.documents[0].title).toBe('API Documentation');
      expect(result.facets.sources).toEqual({ 'source-1': 1 });
    });
  });

  describe('handleWebhookNotification', () => {
    it('should handle document created event', async () => {
      const payload = {
        event: 'document.created',
        data: {
          connectionId: 'conn-123',
          document: {
            id: 'doc-1',
            title: 'New Document',
            content: 'New content',
            type: 'confluence',
            url: 'https://example.com/new-doc',
            path: '/new-doc',
            lastModified: '2024-01-01T00:00:00Z',
            author: { name: 'Jane Doe' },
            tags: ['new']
          }
        }
      };

      const mockSource = {
        id: 'source-1',
        connectionId: 'conn-123'
      };

      (mockPrisma.documentSource.findFirst as Mock).mockResolvedValue(mockSource);
      (mockPrisma.document.upsert as Mock).mockResolvedValue({});
      (stackOneService.makeRequest as Mock).mockResolvedValue({ terms: [] });
      (mockPrisma.extractedTerm.upsert as Mock).mockResolvedValue({});

      await service.handleWebhookNotification(payload);

      expect(mockPrisma.document.upsert).toHaveBeenCalled();
    });

    it('should handle document deleted event', async () => {
      const payload = {
        event: 'document.deleted',
        data: {
          connectionId: 'conn-123',
          document: { id: 'doc-1' }
        }
      };

      const mockSource = {
        id: 'source-1',
        connectionId: 'conn-123'
      };

      (mockPrisma.documentSource.findFirst as Mock).mockResolvedValue(mockSource);
      (mockPrisma.extractedTerm.deleteMany as Mock).mockResolvedValue({});
      (mockPrisma.document.deleteMany as Mock).mockResolvedValue({});

      await service.handleWebhookNotification(payload);

      expect(mockPrisma.extractedTerm.deleteMany).toHaveBeenCalledWith({
        where: { sourceDocument: 'doc-1' }
      });
      expect(mockPrisma.document.deleteMany).toHaveBeenCalledWith({
        where: { sourceId: 'source-1', externalId: 'doc-1' }
      });
    });

    it('should ignore webhook for unknown connection', async () => {
      const payload = {
        event: 'document.created',
        data: {
          connectionId: 'unknown-conn',
          document: { id: 'doc-1' }
        }
      };

      (mockPrisma.documentSource.findFirst as Mock).mockResolvedValue(null);

      // Should not throw error
      await service.handleWebhookNotification(payload);

      expect(mockPrisma.document.upsert).not.toHaveBeenCalled();
    });
  });

  describe('getDocumentTerms', () => {
    it('should return extracted terms for document', async () => {
      const documentId = 'doc-1';
      const mockTerms = [
        {
          term: 'API',
          definition: 'Application Programming Interface',
          context: 'Technical documentation',
          confidence: 0.9,
          sourceDocument: documentId,
          sourceSection: 'Introduction'
        }
      ];

      (mockPrisma.extractedTerm.findMany as Mock).mockResolvedValue(mockTerms);

      const result = await service.getDocumentTerms(documentId);

      expect(result).toEqual(mockTerms);
      expect(mockPrisma.extractedTerm.findMany).toHaveBeenCalledWith({
        where: { sourceDocument: documentId },
        orderBy: { confidence: 'desc' }
      });
    });
  });
});