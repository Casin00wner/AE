// API route for glossary auto-complete functionality

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { GlossaryService } from '@/lib/glossary';
import { z } from 'zod';

const autocompleteParamsSchema = z.object({
  q: z.string().min(1, 'Query is required')
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const params = autocompleteParamsSchema.parse(Object.fromEntries(searchParams));
    
    const glossaryService = new GlossaryService(prisma);
    const suggestions = await glossaryService.getAutoComplete(params.q);
    
    return NextResponse.json({ suggestions });

  } catch (error) {
    console.error('Error in autocomplete:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}