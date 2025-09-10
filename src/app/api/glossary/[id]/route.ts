// API routes for individual glossary terms - GET, PUT, DELETE

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { GlossaryService } from '@/lib/glossary';
import { UpdateTermRequest } from '@/lib/glossary/types';
import { validateUpdateTerm, sanitizeTermData } from '@/lib/glossary/validation';
import { z } from 'zod';

const updateTermSchema = z.object({
  term: z.string().min(1, 'Term is required').max(200, 'Term too long').optional(),
  definition: z.string().min(1, 'Definition is required').max(2000, 'Definition too long').optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  salesContext: z.string().optional(),
  usageExamples: z.array(z.string()).optional(),
  relatedTerms: z.array(z.string()).optional(),
  competitiveInfo: z.string().optional()
});

interface RouteParams {
  params: {
    id: string;
  };
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const glossaryService = new GlossaryService(prisma);
    const term = await glossaryService.getTermById(params.id);
    
    if (!term) {
      return NextResponse.json({ error: 'Term not found' }, { status: 404 });
    }
    
    return NextResponse.json({ term });

  } catch (error) {
    console.error('Error getting term:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = updateTermSchema.parse(body);
    
    // Additional validation
    const validation = validateUpdateTerm(validatedData);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: 'Validation error', details: validation.errors },
        { status: 400 }
      );
    }
    
    // Sanitize data
    const sanitizedData = sanitizeTermData(validatedData);
    
    const glossaryService = new GlossaryService(prisma);
    const term = await glossaryService.updateTerm(params.id, sanitizedData, session.user.id);
    
    return NextResponse.json({ term });

  } catch (error) {
    console.error('Error updating term:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    
    if (error instanceof Error) {
      if (error.message.includes('not found')) {
        return NextResponse.json({ error: error.message }, { status: 404 });
      }
      if (error.message.includes('already exists')) {
        return NextResponse.json({ error: error.message }, { status: 409 });
      }
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const glossaryService = new GlossaryService(prisma);
    const success = await glossaryService.deleteTerm(params.id);
    
    if (!success) {
      return NextResponse.json({ error: 'Term not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error deleting term:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}