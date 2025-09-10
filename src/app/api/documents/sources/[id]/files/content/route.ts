import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { PrismaClient } from '@prisma/client';
import { stackOneService } from '../../../../../../../lib/stackone';

const prisma = new PrismaClient();

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { fileIds } = body;

    if (!fileIds || !Array.isArray(fileIds)) {
      return NextResponse.json(
        { error: 'fileIds array is required' },
        { status: 400 }
      );
    }

    // Get the document source
    const source = await prisma.documentSource.findUnique({
      where: { id: params.id }
    });

    if (!source) {
      return NextResponse.json({ error: 'Document source not found' }, { status: 404 });
    }

    // Fetch file contents from StackOne
    const files = [];
    for (const fileId of fileIds) {
      try {
        const fileContent = await stackOneService.getSelectedFiles(
          source.connectionId,
          fileId
        );
        files.push(fileContent);
      } catch (error) {
        console.warn(`Failed to fetch file ${fileId}:`, error);
      }
    }

    return NextResponse.json({ files });
  } catch (error) {
    console.error('Error fetching file contents:', error);
    return NextResponse.json(
      { error: 'Failed to fetch file contents' },
      { status: 500 }
    );
  }
}