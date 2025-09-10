import { NextRequest, NextResponse } from 'next/server';
import { salesIntelligenceService } from '@/lib/sales-intelligence';
import { sampleCompetitiveInsights } from '@/lib/sales-intelligence/sample-data';
import { config } from '@/lib/config';

export async function GET(
  request: NextRequest,
  { params }: { params: { companyId: string } }
) {
  try {
    const { companyId } = params;
    
    if (!companyId) {
      return NextResponse.json(
        { error: 'Company ID parameter is required' },
        { status: 400 }
      );
    }

    // Check if we have API keys configured
    const hasApiKeys = config.salesIntelligence.zoominfo.apiKey || 
                      config.salesIntelligence.cognism.apiKey || 
                      config.salesIntelligence.apollo.apiKey;

    let analysis;
    
    if (hasApiKeys) {
      // Use real API
      analysis = await salesIntelligenceService.getCompetitiveAnalysis(companyId);
    } else {
      // Use sample data for demo
      analysis = {
        ...sampleCompetitiveInsights,
        companyId,
      };
    }

    return NextResponse.json({
      success: true,
      data: analysis,
      demo: !hasApiKeys,
    });
  } catch (error) {
    console.error('Competitive analysis API error:', error);
    
    // Fallback to sample data on error
    return NextResponse.json({
      success: true,
      data: {
        ...sampleCompetitiveInsights,
        companyId: params.companyId,
      },
      demo: true,
      fallback: true,
    });
  }
}