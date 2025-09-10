import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { PrismaClient } from '@prisma/client';
import { DocumentIntegrationService } from '../../../../lib/glossary/document-integration';

const prisma = new PrismaClient();
const documentService = new DocumentIntegrationService(prisma);

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sources = await documentService.getDocumentSources();
    
    return NextResponse.json({ sources });
  } catch (error) {
    console.error('Error fetching document sources:', error);
    return NextResponse.json(
      { error: 'Failed to fetch document sources' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, type, connectionId, enabled = true } = body;

    if (!name || !type || !connectionId) {
      return NextResponse.json(
        { error: 'Missing required fields: name, type, connectionId' },
        { status: 400 }
      );
    }

    const source = await documentService.addDocumentSource({
      name,
      type,
      connectionId,
      enabled
    });

    return NextResponse.json({ source }, { status: 201 });
  } catch (error) {
    console.error('Error creating document source:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create document source' },
      { status: 500 }
    );
  }
}