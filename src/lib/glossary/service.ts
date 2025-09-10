// Core glossary service for CRUD operations and term management

import { PrismaClient } from '@prisma/client';
import { 
  GlossaryTerm, 
  CreateTermRequest, 
  UpdateTermRequest, 
  SearchOptions,
  SearchResult,
  Category,
  AutoCompleteResult,
  ImportTermRequest,
  ImportResult
} from './types';
import { GlossarySearchService } from './search';
import { DocumentIntegrationService } from './document-integration';

export class GlossaryService {
  private prisma: PrismaClient;
  private documentService: DocumentIntegrationService;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
    this.documentService = new DocumentIntegrationService(prisma);
  }

  /**
   * Create a new glossary term
   */
  async createTerm(request: CreateTermRequest, userId: string): Promise<GlossaryTerm> {
    // Check for duplicate terms in the same category
    const existing = await this.prisma.glossaryTerm.findFirst({
      where: {
        term: request.term,
        category: request.category || null
      }
    });

    if (existing) {
      throw new Error(`Term "${request.term}" already exists in category "${request.category || 'uncategorized'}"`);
    }

    const term = await this.prisma.glossaryTerm.create({
      data: {
        term: request.term,
        definition: request.definition,
        category: request.category,
        tags: request.tags || [],
        salesContext: request.salesContext,
        usageExamples: request.usageExamples || [],
        relatedTerms: request.relatedTerms || [],
        competitiveInfo: request.competitiveInfo,
        createdBy: userId
      }
    });

    return this.mapPrismaToTerm(term);
  }

  /**
   * Update an existing term
   */
  async updateTerm(id: string, updates: UpdateTermRequest, userId: string): Promise<GlossaryTerm> {
    // Check if term exists
    const existing = await this.prisma.glossaryTerm.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new Error(`Term with id "${id}" not found`);
    }

    // If updating term name or category, check for duplicates
    if (updates.term || updates.category !== undefined) {
      const termName = updates.term || existing.term;
      const category = updates.category !== undefined ? updates.category : existing.category;
      
      const duplicate = await this.prisma.glossaryTerm.findFirst({
        where: {
          term: termName,
          category: category,
          id: { not: id }
        }
      });

      if (duplicate) {
        throw new Error(`Term "${termName}" already exists in category "${category || 'uncategorized'}"`);
      }
    }

    const updated = await this.prisma.glossaryTerm.update({
      where: { id },
      data: {
        ...updates,
        updatedAt: new Date()
      }
    });

    return this.mapPrismaToTerm(updated);
  }

  /**
   * Delete a term
   */
  async deleteTerm(id: string): Promise<boolean> {
    try {
      await this.prisma.glossaryTerm.delete({
        where: { id }
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get term by ID
   */
  async getTermById(id: string): Promise<GlossaryTerm | null> {
    const term = await this.prisma.glossaryTerm.findUnique({
      where: { id }
    });

    return term ? this.mapPrismaToTerm(term) : null;
  }

  /**
   * Get term by name and category
   */
  async getTermByName(term: string, category?: string): Promise<GlossaryTerm | null> {
    const result = await this.prisma.glossaryTerm.findFirst({
      where: {
        term,
        category: category || null
      }
    });

    return result ? this.mapPrismaToTerm(result) : null;
  }

  /**
   * Search terms with fuzzy matching and auto-complete
   */
  async searchTerms(options: SearchOptions): Promise<SearchResult[]> {
    // Get all terms (in production, you might want to add pagination)
    const terms = await this.prisma.glossaryTerm.findMany({
      where: {
        ...(options.category && { category: options.category }),
        ...(options.tags && options.tags.length > 0 && {
          tags: {
            hasSome: options.tags
          }
        })
      }
    });

    const mappedTerms = terms.map(this.mapPrismaToTerm);
    return GlossarySearchService.searchTerms(mappedTerms, options);
  }

  /**
   * Get auto-complete suggestions
   */
  async getAutoComplete(partial: string): Promise<AutoCompleteResult[]> {
    if (!partial.trim()) {
      return [];
    }

    // Get terms that start with the partial string
    const terms = await this.prisma.glossaryTerm.findMany({
      where: {
        term: {
          startsWith: partial,
          mode: 'insensitive'
        }
      },
      take: 10,
      orderBy: {
        term: 'asc'
      }
    });

    const mappedTerms = terms.map(this.mapPrismaToTerm);
    return GlossarySearchService.getAutoComplete(mappedTerms, partial);
  }

  /**
   * Get similar terms
   */
  async getSimilarTerms(termId: string): Promise<GlossaryTerm[]> {
    const targetTerm = await this.getTermById(termId);
    if (!targetTerm) {
      return [];
    }

    // Get terms in same category or with similar tags
    const terms = await this.prisma.glossaryTerm.findMany({
      where: {
        OR: [
          { category: targetTerm.category },
          { tags: { hasSome: targetTerm.tags } }
        ],
        id: { not: termId }
      }
    });

    const mappedTerms = terms.map(this.mapPrismaToTerm);
    return GlossarySearchService.getSimilarTerms(mappedTerms, targetTerm);
  }

  /**
   * Get all categories with term counts
   */
  async getCategories(): Promise<Category[]> {
    const categories = await this.prisma.glossaryTerm.groupBy({
      by: ['category'],
      _count: {
        id: true
      }
    });

    return categories.map(cat => ({
      id: cat.category || 'uncategorized',
      name: cat.category || 'Uncategorized',
      termCount: cat._count.id
    }));
  }

  /**
   * Get terms by category
   */
  async getTermsByCategory(category: string): Promise<GlossaryTerm[]> {
    const terms = await this.prisma.glossaryTerm.findMany({
      where: {
        category: category === 'uncategorized' ? null : category
      },
      orderBy: {
        term: 'asc'
      }
    });

    return terms.map(this.mapPrismaToTerm);
  }

  /**
   * Bulk import terms
   */
  async bulkImport(terms: ImportTermRequest[], userId: string): Promise<ImportResult> {
    const result: ImportResult = {
      successful: 0,
      failed: 0,
      errors: []
    };

    for (const termRequest of terms) {
      try {
        await this.createTerm(termRequest, userId);
        result.successful++;
      } catch (error) {
        result.failed++;
        result.errors.push({
          term: termRequest.term,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return result;
  }

  /**
   * Get all terms (with pagination)
   */
  async getAllTerms(page: number = 1, limit: number = 50): Promise<{
    terms: GlossaryTerm[];
    total: number;
    hasMore: boolean;
  }> {
    const skip = (page - 1) * limit;
    
    const [terms, total] = await Promise.all([
      this.prisma.glossaryTerm.findMany({
        skip,
        take: limit,
        orderBy: {
          term: 'asc'
        }
      }),
      this.prisma.glossaryTerm.count()
    ]);

    return {
      terms: terms.map(this.mapPrismaToTerm),
      total,
      hasMore: skip + terms.length < total
    };
  }

  /**
   * Get context-aware document suggestions for a term
   */
  async getContextualDocuments(termId: string): Promise<any[]> {
    const term = await this.prisma.glossaryTerm.findUnique({
      where: { id: termId }
    });

    if (!term) {
      throw new Error(`Term with id "${termId}" not found`);
    }

    // Search for documents related to this term
    const searchResults = await this.documentService.searchDocuments({
      query: term.term,
      limit: 5
    });

    return searchResults.documents;
  }

  /**
   * Get extracted terms from documents that could become glossary terms
   */
  async getExtractedTermSuggestions(limit: number = 20): Promise<any[]> {
    const extractedTerms = await this.prisma.extractedTerm.findMany({
      where: {
        confidence: { gte: 0.7 } // Only high-confidence terms
      },
      orderBy: { confidence: 'desc' },
      take: limit,
      include: {
        document: {
          include: {
            source: true
          }
        }
      }
    });

    // Filter out terms that already exist in glossary
    const existingTerms = await this.prisma.glossaryTerm.findMany({
      select: { term: true }
    });
    const existingTermNames = new Set(existingTerms.map(t => t.term.toLowerCase()));

    return extractedTerms
      .filter(et => !existingTermNames.has(et.term.toLowerCase()))
      .map(et => ({
        term: et.term,
        definition: et.definition,
        context: et.context,
        confidence: et.confidence,
        sourceDocument: {
          title: et.document.title,
          source: et.document.source.name,
          sourceType: et.document.source.type
        }
      }));
  }

  /**
   * Create glossary term from extracted term
   */
  async createTermFromExtracted(extractedTermId: string, userId: string, additionalData?: Partial<CreateTermRequest>): Promise<GlossaryTerm> {
    const extractedTerm = await this.prisma.extractedTerm.findUnique({
      where: { id: extractedTermId },
      include: {
        document: {
          include: {
            source: true
          }
        }
      }
    });

    if (!extractedTerm) {
      throw new Error(`Extracted term with id "${extractedTermId}" not found`);
    }

    const termRequest: CreateTermRequest = {
      term: extractedTerm.term,
      definition: extractedTerm.definition,
      category: additionalData?.category || 'Imported',
      tags: additionalData?.tags || ['imported', 'document-extracted'],
      salesContext: additionalData?.salesContext || `Extracted from ${extractedTerm.document.title}`,
      usageExamples: additionalData?.usageExamples || [],
      relatedTerms: additionalData?.relatedTerms || [],
      competitiveInfo: additionalData?.competitiveInfo
    };

    return this.createTerm(termRequest, userId);
  }

  /**
   * Get document integration service for external access
   */
  getDocumentService(): DocumentIntegrationService {
    return this.documentService;
  }

  /**
   * Map Prisma model to our interface
   */
  private mapPrismaToTerm(prismaModel: any): GlossaryTerm {
    return {
      id: prismaModel.id,
      term: prismaModel.term,
      definition: prismaModel.definition,
      category: prismaModel.category,
      tags: prismaModel.tags,
      salesContext: prismaModel.salesContext,
      usageExamples: prismaModel.usageExamples,
      relatedTerms: prismaModel.relatedTerms,
      competitiveInfo: prismaModel.competitiveInfo,
      createdBy: prismaModel.createdBy,
      createdAt: prismaModel.createdAt,
      updatedAt: prismaModel.updatedAt
    };
  }
}