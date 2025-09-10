import { NextRequest, NextResponse } from 'next/server';
import { abTestingFramework } from '@/lib/analytics/ab-testing';

export async function GET(
  request: NextRequest,
  { params }: { params: { testId: string } }
) {
  try {
    const testId = params.testId;
    
    if (!testId) {
      return NextResponse.json(
        { error: 'testId is required' },
        { status: 400 }
      );
    }

    const results = await abTestingFramework.getTestResults(testId);
    return NextResponse.json(results);
  } catch (error) {
    console.error('A/B Test Results API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch A/B test results' },
      { status: 500 }
    );
  }
}