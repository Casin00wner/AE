import { NextRequest, NextResponse } from 'next/server';
import { analyticsService } from '@/lib/analytics/service';
import { AnalyticsFilter } from '@/lib/analytics/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse filter parameters
    const filter: AnalyticsFilter = {};
    
    if (searchParams.get('startDate')) {
      filter.startDate = new Date(searchParams.get('startDate')!);
    }
    
    if (searchParams.get('endDate')) {
      filter.endDate = new Date(searchParams.get('endDate')!);
    }
    
    if (searchParams.get('userId')) {
      filter.userId = searchParams.get('userId')!;
    }
    
    if (searchParams.get('personality')) {
      filter.personality = searchParams.get('personality') as 'standard' | 'jonny_sales';
    }
    
    if (searchParams.get('interactionType')) {
      filter.interactionType = searchParams.get('interactionType')!;
    }

    const privacyMode = searchParams.get('privacyMode') === 'true';
    
    if (privacyMode) {
      const anonymizedMetrics = await analyticsService.getAnonymizedMetrics(filter);
      return NextResponse.json({
        overview: anonymizedMetrics,
        roi: [],
        content: [],
        health: await analyticsService.getSystemHealth(),
        activeTests: [],
        recentInteractions: []
      });
    } else {
      const dashboardMetrics = await analyticsService.getDashboardMetrics(filter);
      return NextResponse.json(dashboardMetrics);
    }
  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard metrics' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'enablePrivacyMode':
        await analyticsService.enablePrivacyMode(params.organizationId);
        return NextResponse.json({ success: true });
      
      default:
        return NextResponse.json(
          { error: 'Unknown action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Dashboard API POST error:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}