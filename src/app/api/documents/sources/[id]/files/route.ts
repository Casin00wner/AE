import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { PrismaClient } from '@prisma/client';
import { stackOneService } from '../../../../../../lib/stackone';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the document source
    const source = await prisma.documentSource.findUnique({
      where: { id: params.id }
    });

    if (!source) {
      return NextResponse.json({ error: 'Document source not found' }, { status: 404 });
    }

    // Get file picker from StackOne
    const filePickerResponse = await stackOneService.getFilePicker(
      source.connectionId,
      source.type
    );

    return NextResponse.json({ files: filePickerResponse.files });
  } catch (error) {
    console.error('Error fetching files:', error);
    return NextResponse.json(
      { error: 'Failed to fetch files' },
      { status: 500 }
    );
  }
}