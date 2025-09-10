import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { PrismaClient } from '@prisma/client';
import { DocumentIntegrationService } from '../../../../../lib/glossary/document-integration';

const prisma = new PrismaClient();
const documentService = new DocumentIntegrationService(prisma);

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const source = await documentService.updateDocumentSource(params.id, body);

    return NextResponse.json({ source });
  } catch (error) {
    console.error('Error updating document source:', error);
    return NextResponse.json(
      { error: 'Failed to update document source' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await documentService.removeDocumentSource(params.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting document source:', error);
    return NextResponse.json(
      { error: 'Failed to delete document source' },
      { status: 500 }
    );
  }
}