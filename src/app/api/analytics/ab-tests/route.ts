import { NextRequest, NextResponse } from 'next/server';
import { abTestingFramework } from '@/lib/analytics/ab-testing';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    
    if (status === 'active') {
      const activeTests = await abTestingFramework.getActiveTests();
      return NextResponse.json(activeTests);
    } else {
      const allTests = await abTestingFramework.getAllTests();
      return NextResponse.json(allTests);
    }
  } catch (error) {
    console.error('A/B Tests API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch A/B tests' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'create':
        const testId = await abTestingFramework.createTest(params.config);
        return NextResponse.json({ testId, success: true });
      
      case 'start':
        await abTestingFramework.startTest(params.testId);
        return NextResponse.json({ success: true });
      
      case 'pause':
        await abTestingFramework.pauseTest(params.testId);
        return NextResponse.json({ success: true });
      
      case 'end':
        await abTestingFramework.endTest(params.testId);
        return NextResponse.json({ success: true });
      
      case 'createPersonalityTest':
        const personalityTestId = await abTestingFramework.createPersonalityEffectivenessTest();
        return NextResponse.json({ testId: personalityTestId, success: true });
      
      case 'createResponseStyleTest':
        const responseTestId = await abTestingFramework.createResponseStyleTest();
        return NextResponse.json({ testId: responseTestId, success: true });
      
      default:
        return NextResponse.json(
          { error: 'Unknown action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('A/B Tests API POST error:', error);
    return NextResponse.json(
      { error: 'Failed to process A/B test request' },
      { status: 500 }
    );
  }
}