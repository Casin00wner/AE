import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { GlossaryService } from '@/lib/glossary/service';
import { StackOneContextService, StackOneContext } from '@/lib/glossary/stackone-context';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { 
      termId, 
      objection, 
      context, 
      personalityType = 'standard' 
    }: {
      termId?: string;
      objection?: string;
      context: StackOneContext;
      personalityType?: 'standard' | 'jonny_sales';
    } = body;

    const contextService = new StackOneContextService();

    // Handle objection response
    if (objection) {
      const response = contextService.handleTechnicalObjection(
        objection,
        context,
        personalityType
      );
      
      return NextResponse.json({
        type: 'objection_response',
        response
      });
    }

    // Handle term-based contextual response
    if (termId) {
      const glossaryService = new GlossaryService(prisma);
      const term = await glossaryService.getTermById(termId);
      
      if (!term) {
        return NextResponse.json({ error: 'Term not found' }, { status: 404 });
      }

      const response = contextService.generateContextualResponse(
        term,
        context,
        personalityType
      );

      const valueProposition = contextService.getValueProposition(term, context);

      return NextResponse.json({
        type: 'term_response',
        term,
        response,
        valueProposition
      });
    }

    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });

  } catch (error) {
    console.error('StackOne context API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const category = searchParams.get('category');
    const tags = searchParams.get('tags')?.split(',').filter(Boolean);

    if (!query) {
      return NextResponse.json({ error: 'Query parameter required' }, { status: 400 });
    }

    const glossaryService = new GlossaryService(prisma);
    const results = await glossaryService.searchTerms({
      query,
      category: category || undefined,
      tags: tags || undefined,
      limit: 10,
      fuzzy: true
    });

    // Filter for StackOne-relevant terms
    const stackOneResults = results.filter(result => {
      const term = result.term;
      const isStackOneRelevant = 
        term.tags.some(tag => 
          ['stackone-core', 'integration', 'workday', 'api', 'ai', 'competitive'].includes(tag.toLowerCase())
        ) ||
        ['Integration', 'Workday', 'Competition', 'AI', 'Technical Objections', 'Business Value'].includes(term.category || '');
      
      return isStackOneRelevant;
    });

    return NextResponse.json({
      results: stackOneResults,
      total: stackOneResults.length
    });

  } catch (error) {
    console.error('StackOne context search error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}