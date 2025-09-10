// API routes for glossary terms - GET (list/search) and POST (create)

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { GlossaryService } from '@/lib/glossary';
import { CreateTermRequest } from '@/lib/glossary/types';
import { validateCreateTerm, validateSearchQuery, sanitizeTermData } from '@/lib/glossary/validation';
import { z } from 'zod';

const createTermSchema = z.object({
  term: z.string().min(1, 'Term is required').max(200, 'Term too long'),
  definition: z.string().min(1, 'Definition is required').max(2000, 'Definition too long'),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  salesContext: z.string().optional(),
  usageExamples: z.array(z.string()).optional(),
  relatedTerms: z.array(z.string()).optional(),
  competitiveInfo: z.string().optional()
});

const searchParamsSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  tags: z.string().optional(),
  limit: z.string().optional(),
  fuzzy: z.string().optional(),
  page: z.string().optional()
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const params = searchParamsSchema.parse(Object.fromEntries(searchParams));
    
    const glossaryService = new GlossaryService(prisma);

    // If query parameter exists, perform search
    if (params.q) {
      // Validate search query
      const queryValidation = validateSearchQuery(params.q);
      if (!queryValidation.isValid) {
        return NextResponse.json(
          { error: 'Invalid search query', details: queryValidation.errors },
          { status: 400 }
        );
      }

      const searchOptions = {
        query: params.q,
        category: params.category,
        tags: params.tags ? params.tags.split(',') : undefined,
        limit: params.limit ? parseInt(params.limit) : 10,
        fuzzy: params.fuzzy !== 'false'
      };

      const results = await glossaryService.searchTerms(searchOptions);
      return NextResponse.json({ results });
    }

    // Otherwise, return paginated list of all terms
    const page = params.page ? parseInt(params.page) : 1;
    const limit = params.limit ? parseInt(params.limit) : 50;
    
    const { terms, total, hasMore } = await glossaryService.getAllTerms(page, limit);
    
    return NextResponse.json({
      terms,
      pagination: {
        page,
        limit,
        total,
        hasMore
      }
    });

  } catch (error) {
    console.error('Error in glossary GET:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createTermSchema.parse(body);
    
    // Additional validation
    const validation = validateCreateTerm(validatedData);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: 'Validation error', details: validation.errors },
        { status: 400 }
      );
    }
    
    // Sanitize data
    const sanitizedData = sanitizeTermData(validatedData);
    
    const glossaryService = new GlossaryService(prisma);
    const term = await glossaryService.createTerm(sanitizedData, session.user.id);
    
    return NextResponse.json({ term }, { status: 201 });

  } catch (error) {
    console.error('Error creating term:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    
    if (error instanceof Error && error.message.includes('already exists')) {
      return NextResponse.json(
        { error: error.message },
        { status: 409 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}