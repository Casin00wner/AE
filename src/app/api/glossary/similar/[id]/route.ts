// API route for getting similar terms

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { GlossaryService } from '@/lib/glossary';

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
    const similarTerms = await glossaryService.getSimilarTerms(params.id);
    
    return NextResponse.json({ similarTerms });

  } catch (error) {
    console.error('Error getting similar terms:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}