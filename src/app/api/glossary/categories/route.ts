// API route for glossary categories

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { GlossaryService } from '@/lib/glossary';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const glossaryService = new GlossaryService(prisma);
    const categories = await glossaryService.getCategories();
    
    return NextResponse.json({ categories });

  } catch (error) {
    console.error('Error getting categories:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}