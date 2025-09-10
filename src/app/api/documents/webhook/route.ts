import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { DocumentIntegrationService } from '../../../../lib/glossary/document-integration';

const prisma = new PrismaClient();
const documentService = new DocumentIntegrationService(prisma);

export async function POST(request: NextRequest) {
  try {
    // Verify webhook signature (in production, you'd verify this against StackOne's signature)
    const signature = request.headers.get('x-stackone-signature');
    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 401 });
    }

    const payload = await request.json();
    
    // Handle the webhook notification
    await documentService.handleWebhookNotification(payload);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error handling document webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    );
  }
}