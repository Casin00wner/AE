import { NextRequest, NextResponse } from 'next/server';
import { salesIntelligenceService } from '@/lib/sales-intelligence';

export async function GET(
  request: NextRequest,
  { params }: { params: { contactId: string } }
) {
  try {
    const { contactId } = params;
    
    if (!contactId) {
      return NextResponse.json(
        { error: 'Contact ID parameter is required' },
        { status: 400 }
      );
    }

    // Get contact intelligence
    const contact = await salesIntelligenceService.getContactIntelligence(contactId);

    return NextResponse.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.error('Contact intelligence API error:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch contact intelligence',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}