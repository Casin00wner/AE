import { NextRequest, NextResponse } from 'next/server';
import { analyticsService } from '@/lib/analytics/service';
import { AgentInteraction } from '@/lib/analytics/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      userId,
      sessionId,
      interactionType,
      personality,
      content,
      response,
      context,
      metadata,
      duration,
      satisfaction
    } = body;

    // Validate required fields
    if (!userId || !interactionType || !personality || !content || !response) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, interactionType, personality, content, response' },
        { status: 400 }
      );
    }

    // Validate interaction type
    const validInteractionTypes = [
      'search', 'question', 'glossary_lookup', 'personality_switch', 
      'chop_it_up', 'competitive_intel', 'document_access'
    ];
    
    if (!validInteractionTypes.includes(interactionType)) {
      return NextResponse.json(
        { error: `Invalid interaction type. Must be one of: ${validInteractionTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate personality
    if (!['standard', 'jonny_sales'].includes(personality)) {
      return NextResponse.json(
        { error: 'Invalid personality. Must be "standard" or "jonny_sales"' },
        { status: 400 }
      );
    }

    const interaction: Omit<AgentInteraction, 'id' | 'timestamp'> = {
      userId,
      sessionId: sessionId || `session_${Date.now()}`,
      interactionType,
      personality,
      content,
      response,
      context,
      metadata,
      duration,
      satisfaction
    };

    await analyticsService.trackInteraction(interaction);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Track API error:', error);
    return NextResponse.json(
      { error: 'Failed to track interaction' },
      { status: 500 }
    );
  }
}

// Batch tracking endpoint
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { interactions } = body;

    if (!interactions || !Array.isArray(interactions)) {
      return NextResponse.json(
        { error: 'interactions array is required' },
        { status: 400 }
      );
    }

    const trackingPromises = interactions.map(interaction => 
      analyticsService.trackInteraction(interaction)
    );
    
    await Promise.all(trackingPromises);
    
    return NextResponse.json({ 
      success: true, 
      tracked: interactions.length 
    });
  } catch (error) {
    console.error('Batch track API error:', error);
    return NextResponse.json(
      { error: 'Failed to track interactions' },
      { status: 500 }
    );
  }
}