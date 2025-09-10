import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { PrismaClient } from '@prisma/client';
import { DocumentIntegrationService } from '../../../../../../lib/glossary/document-integration';

const prisma = new PrismaClient();
const documentService = new DocumentIntegrationService(prisma);

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await documentService.syncDocumentSource(params.id);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error syncing document source:', error);
    return NextResponse.json(
      { error: 'Failed to sync document source' },
      { status: 500 }
    );
  }
}