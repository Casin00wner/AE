import { NextRequest, NextResponse } from 'next/server';
import { analyticsService } from '@/lib/analytics/service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const userId = searchParams.get('userId');
    const period = searchParams.get('period') as 'week' | 'month' | 'quarter' || 'month';
    
    if (!userId) {
      return NextResponse.json(
        { error: 'userId parameter is required' },
        { status: 400 }
      );
    }

    const roiMetrics = await analyticsService.calculateROIMetrics(userId, period);
    return NextResponse.json(roiMetrics);
  } catch (error) {
    console.error('ROI API error:', error);
    return NextResponse.json(
      { error: 'Failed to calculate ROI metrics' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userIds, period = 'month' } = body;

    if (!userIds || !Array.isArray(userIds)) {
      return NextResponse.json(
        { error: 'userIds array is required' },
        { status: 400 }
      );
    }

    const roiPromises = userIds.map(userId => 
      analyticsService.calculateROIMetrics(userId, period)
    );
    
    const roiMetrics = await Promise.all(roiPromises);
    return NextResponse.json(roiMetrics);
  } catch (error) {
    console.error('ROI bulk API error:', error);
    return NextResponse.json(
      { error: 'Failed to calculate bulk ROI metrics' },
      { status: 500 }
    );
  }
}