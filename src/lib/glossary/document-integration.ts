// Document integration service using StackOne's Documents API
// Provides unified access to enterprise document sources and real-time sync

import { stackOneService } from '../stackone';
import { PrismaClient } from '@prisma/client';

export interface DocumentSource {
  id: string;
  name: string;
  type: 'sharepoint' | 'confluence' | 'google_drive' | 'notion' | 'github' | 'gitlab';
  connectionId: string;
  enabled: boolean;
  lastSync?: Date;
  syncStatus: 'idle' | 'syncing' | 'error';
  errorMessage?: string;
}

export interface Document {
  id: string;
  sourceId: string;
  sourceType: string;
  title: string;
  content: string;
  url?: string;
  path: string;
  lastModified: Date;
  author?: string;
  tags: string[];
  extractedTerms?: ExtractedTerm[];
}

export interface ExtractedTerm {
  term: string;
  definition: string;
  context: string;
  confidence: number;
  sourceDocument: string;
  sourceSection?: string;
}

export interface DocumentSearchOptions {
  query: string;
  sources?: string[];
  documentTypes?: string[];
  dateRange?: {
    from: Date;
    to: Date;
  };
  limit?: number;
  offset?: number;
}

export interface DocumentSearchResult {
  documents: Document[];
  totalCount: number;
  facets: {
    sources: { [key: string]: number };
    types: { [key: string]: number };
    authors: { [key: string]: number };
  };
}

export interface SyncResult {
  sourceId: string;
  documentsProcessed: number;
  termsExtracted: number;
  errors: string[];
  duration: number;
}

export class DocumentIntegrationService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Get all configured document sources
   */
  async getDocumentSources(): Promise<DocumentSource[]> {
    const sources = await this.prisma.documentSource.findMany({
      orderBy: { name: 'asc' }
    });

    return sources.map(source => ({
      id: source.id,
      name: source.name,
      type: source.type as DocumentSource['type'],
      connectionId: source.connectionId,
      enabled: source.enabled,
      lastSync: source.lastSync,
      syncStatus: source.syncStatus as DocumentSource['syncStatus'],
      errorMessage: source.errorMessage
    }));
  }

  /**
   * Add a new document source connection
   */
  async addDocumentSource(source: Omit<DocumentSource, 'id' | 'lastSync' | 'syncStatus'>): Promise<DocumentSource> {
    // Validate connection with StackOne
    await this.validateConnection(source.connectionId, source.type);

    const created = await this.prisma.documentSource.create({
      data: {
        name: source.name,
        type: source.type,
        connectionId: source.connectionId,
        enabled: source.enabled,
        syncStatus: 'idle'
      }
    });

    return {
      id: created.id,
      name: created.name,
      type: created.type as DocumentSource['type'],
      connectionId: created.connectionId,
      enabled: created.enabled,
      syncStatus: 'idle'
    };
  }

  /**
   * Update document source configuration
   */
  async updateDocumentSource(id: string, updates: Partial<DocumentSource>): Promise<DocumentSource> {
    const updated = await this.prisma.documentSource.update({
      where: { id },
      data: {
        name: updates.name,
        enabled: updates.enabled,
        syncStatus: updates.syncStatus
      }
    });

    return {
      id: updated.id,
      name: updated.name,
      type: updated.type as DocumentSource['type'],
      connectionId: updated.connectionId,
      enabled: updated.enabled,
      lastSync: updated.lastSync,
      syncStatus: updated.syncStatus as DocumentSource['syncStatus'],
      errorMessage: updated.errorMessage
    };
  }

  /**
   * Remove a document source
   */
  async removeDocumentSource(id: string): Promise<void> {
    // Remove all documents from this source
    await this.prisma.document.deleteMany({
      where: { sourceId: id }
    });

    // Remove the source
    await this.prisma.documentSource.delete({
      where: { id }
    });
  }

  /**
   * Validate connection to document source via StackOne
   */
  private async validateConnection(connectionId: string, sourceType: string): Promise<void> {
    try {
      // Use StackOne API to validate the connection
      const response = await stackOneService.makeRequest(`/documents/connections/${connectionId}/validate`);
      
      if (!response.valid) {
        throw new Error(`Invalid connection: ${response.error}`);
      }
    } catch (error) {
      throw new Error(`Failed to validate ${sourceType} connection: ${error.message}`);
    }
  }

  /**
   * Sync documents from a specific source
   */
  async syncDocumentSource(sourceId: string): Promise<SyncResult> {
    const startTime = Date.now();
    const errors: string[] = [];
    let documentsProcessed = 0;
    let termsExtracted = 0;

    try {
      // Update sync status
      await this.prisma.documentSource.update({
        where: { id: sourceId },
        data: { syncStatus: 'syncing' }
      });

      const source = await this.prisma.documentSource.findUnique({
        where: { id: sourceId }
      });

      if (!source) {
        throw new Error(`Document source ${sourceId} not found`);
      }

      // Get documents from StackOne
      const documents = await this.fetchDocumentsFromStackOne(source.connectionId, source.type);

      for (const doc of documents) {
        try {
          // Store or update document
          await this.storeDocument(sourceId, doc);
          documentsProcessed++;

          // Extract terms from document content
          const extractedTerms = await this.extractTermsFromDocument(doc);
          termsExtracted += extractedTerms.length;

          // Store extracted terms
          await this.storeExtractedTerms(doc.id, extractedTerms);
        } catch (error) {
          errors.push(`Error processing document ${doc.title}: ${error.message}`);
        }
      }

      // Update sync status and timestamp
      await this.prisma.documentSource.update({
        where: { id: sourceId },
        data: {
          syncStatus: 'idle',
          lastSync: new Date(),
          errorMessage: errors.length > 0 ? errors.join('; ') : null
        }
      });

    } catch (error) {
      // Update sync status with error
      await this.prisma.documentSource.update({
        where: { id: sourceId },
        data: {
          syncStatus: 'error',
          errorMessage: error.message
        }
      });
      errors.push(error.message);
    }

    const duration = Date.now() - startTime;

    return {
      sourceId,
      documentsProcessed,
      termsExtracted,
      errors,
      duration
    };
  }

  /**
   * Sync all enabled document sources
   */
  async syncAllSources(): Promise<SyncResult[]> {
    const sources = await this.prisma.documentSource.findMany({
      where: { enabled: true }
    });

    const results = await Promise.all(
      sources.map(source => this.syncDocumentSource(source.id))
    );

    return results;
  }

  /**
   * Fetch documents from StackOne API
   */
  private async fetchDocumentsFromStackOne(connectionId: string, sourceType: string): Promise<Document[]> {
    try {
      const response = await stackOneService.makeRequest(`/documents/connections/${connectionId}/documents`);
      
      return response.data.map((doc: any) => ({
        id: doc.id,
        sourceId: connectionId,
        sourceType,
        title: doc.title || doc.name,
        content: doc.content || '',
        url: doc.url,
        path: doc.path || doc.location,
        lastModified: new Date(doc.lastModified || doc.updatedAt),
        author: doc.author?.name || doc.createdBy,
        tags: doc.tags || []
      }));
    } catch (error) {
      throw new Error(`Failed to fetch documents from ${sourceType}: ${error.message}`);
    }
  }

  /**
   * Store document in database
   */
  private async storeDocument(sourceId: string, doc: Document): Promise<void> {
    await this.prisma.document.upsert({
      where: {
        sourceId_externalId: {
          sourceId,
          externalId: doc.id
        }
      },
      update: {
        title: doc.title,
        content: doc.content,
        url: doc.url,
        path: doc.path,
        lastModified: doc.lastModified,
        author: doc.author,
        tags: doc.tags
      },
      create: {
        sourceId,
        externalId: doc.id,
        title: doc.title,
        content: doc.content,
        url: doc.url,
        path: doc.path,
        lastModified: doc.lastModified,
        author: doc.author,
        tags: doc.tags
      }
    });
  }

  /**
   * Extract terms from document content using StackOne
   */
  private async extractTermsFromDocument(doc: Document): Promise<ExtractedTerm[]> {
    try {
      const response = await stackOneService.makeRequest('/documents/extract-terms', {
        method: 'POST',
        body: JSON.stringify({
          content: doc.content,
          title: doc.title,
          context: 'sales_glossary'
        })
      });

      return response.terms.map((term: any) => ({
        term: term.name,
        definition: term.definition,
        context: term.context,
        confidence: term.confidence,
        sourceDocument: doc.id,
        sourceSection: term.section
      }));
    } catch (error) {
      console.warn(`Failed to extract terms from document ${doc.title}:`, error);
      return [];
    }
  }

  /**
   * Store extracted terms
   */
  private async storeExtractedTerms(documentId: string, terms: ExtractedTerm[]): Promise<void> {
    for (const term of terms) {
      await this.prisma.extractedTerm.upsert({
        where: {
          term_sourceDocument: {
            term: term.term,
            sourceDocument: documentId
          }
        },
        update: {
          definition: term.definition,
          context: term.context,
          confidence: term.confidence,
          sourceSection: term.sourceSection
        },
        create: {
          term: term.term,
          definition: term.definition,
          context: term.context,
          confidence: term.confidence,
          sourceDocument: documentId,
          sourceSection: term.sourceSection
        }
      });
    }
  }

  /**
   * Search documents across all sources
   */
  async searchDocuments(options: DocumentSearchOptions): Promise<DocumentSearchResult> {
    const { query, sources, documentTypes, dateRange, limit = 20, offset = 0 } = options;

    // Build search filters
    const where: any = {
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { content: { contains: query, mode: 'insensitive' } },
        { tags: { hasSome: [query] } }
      ]
    };

    if (sources && sources.length > 0) {
      where.sourceId = { in: sources };
    }

    if (dateRange) {
      where.lastModified = {
        gte: dateRange.from,
        lte: dateRange.to
      };
    }

    // Execute search
    const [documents, totalCount] = await Promise.all([
      this.prisma.document.findMany({
        where,
        include: {
          source: true
        },
        orderBy: { lastModified: 'desc' },
        take: limit,
        skip: offset
      }),
      this.prisma.document.count({ where })
    ]);

    // Build facets
    const facets = await this.buildSearchFacets(where);

    return {
      documents: documents.map(doc => ({
        id: doc.id,
        sourceId: doc.sourceId,
        sourceType: doc.source.type,
        title: doc.title,
        content: doc.content,
        url: doc.url,
        path: doc.path,
        lastModified: doc.lastModified,
        author: doc.author,
        tags: doc.tags
      })),
      totalCount,
      facets
    };
  }

  /**
   * Build search facets for filtering
   */
  private async buildSearchFacets(baseWhere: any): Promise<DocumentSearchResult['facets']> {
    const [sources, authors] = await Promise.all([
      this.prisma.document.groupBy({
        by: ['sourceId'],
        where: baseWhere,
        _count: true
      }),
      this.prisma.document.groupBy({
        by: ['author'],
        where: { ...baseWhere, author: { not: null } },
        _count: true
      })
    ]);

    return {
      sources: sources.reduce((acc, item) => {
        acc[item.sourceId] = item._count;
        return acc;
      }, {} as { [key: string]: number }),
      types: {}, // Will be populated based on source types
      authors: authors.reduce((acc, item) => {
        if (item.author) {
          acc[item.author] = item._count;
        }
        return acc;
      }, {} as { [key: string]: number })
    };
  }

  /**
   * Get document by ID
   */
  async getDocument(id: string): Promise<Document | null> {
    const doc = await this.prisma.document.findUnique({
      where: { id },
      include: { source: true }
    });

    if (!doc) return null;

    return {
      id: doc.id,
      sourceId: doc.sourceId,
      sourceType: doc.source.type,
      title: doc.title,
      content: doc.content,
      url: doc.url,
      path: doc.path,
      lastModified: doc.lastModified,
      author: doc.author,
      tags: doc.tags
    };
  }

  /**
   * Get extracted terms for a document
   */
  async getDocumentTerms(documentId: string): Promise<ExtractedTerm[]> {
    const terms = await this.prisma.extractedTerm.findMany({
      where: { sourceDocument: documentId },
      orderBy: { confidence: 'desc' }
    });

    return terms.map(term => ({
      term: term.term,
      definition: term.definition,
      context: term.context,
      confidence: term.confidence,
      sourceDocument: term.sourceDocument,
      sourceSection: term.sourceSection
    }));
  }

  /**
   * Setup webhook for real-time document change notifications
   */
  async setupWebhook(sourceId: string, webhookUrl: string): Promise<void> {
    const source = await this.prisma.documentSource.findUnique({
      where: { id: sourceId }
    });

    if (!source) {
      throw new Error(`Document source ${sourceId} not found`);
    }

    try {
      await stackOneService.makeRequest(`/documents/connections/${source.connectionId}/webhooks`, {
        method: 'POST',
        body: JSON.stringify({
          url: webhookUrl,
          events: ['document.created', 'document.updated', 'document.deleted']
        })
      });
    } catch (error) {
      throw new Error(`Failed to setup webhook for ${source.name}: ${error.message}`);
    }
  }

  /**
   * Handle webhook notification for document changes
   */
  async handleWebhookNotification(payload: any): Promise<void> {
    const { event, data } = payload;
    const { connectionId, document } = data;

    // Find the source
    const source = await this.prisma.documentSource.findFirst({
      where: { connectionId }
    });

    if (!source) {
      console.warn(`Received webhook for unknown connection: ${connectionId}`);
      return;
    }

    switch (event) {
      case 'document.created':
      case 'document.updated':
        await this.handleDocumentUpdate(source.id, document);
        break;
      case 'document.deleted':
        await this.handleDocumentDeletion(source.id, document.id);
        break;
      default:
        console.warn(`Unknown webhook event: ${event}`);
    }
  }

  /**
   * Handle document update from webhook
   */
  private async handleDocumentUpdate(sourceId: string, documentData: any): Promise<void> {
    const doc: Document = {
      id: documentData.id,
      sourceId,
      sourceType: documentData.type,
      title: documentData.title || documentData.name,
      content: documentData.content || '',
      url: documentData.url,
      path: documentData.path || documentData.location,
      lastModified: new Date(documentData.lastModified || documentData.updatedAt),
      author: documentData.author?.name || documentData.createdBy,
      tags: documentData.tags || []
    };

    await this.storeDocument(sourceId, doc);

    // Extract and store terms
    const extractedTerms = await this.extractTermsFromDocument(doc);
    await this.storeExtractedTerms(doc.id, extractedTerms);
  }

  /**
   * Handle document deletion from webhook
   */
  private async handleDocumentDeletion(sourceId: string, externalId: string): Promise<void> {
    // Remove extracted terms
    await this.prisma.extractedTerm.deleteMany({
      where: { sourceDocument: externalId }
    });

    // Remove document
    await this.prisma.document.deleteMany({
      where: {
        sourceId,
        externalId
      }
    });
  }
}