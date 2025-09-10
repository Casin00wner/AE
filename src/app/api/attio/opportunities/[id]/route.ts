import { NextRequest, NextResponse } from 'next/server'
import { getOpportunityIntelligence } from '@/lib/attio/service'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const personality = searchParams.get('personality') as 'standard' | 'jonny_sales' || 'standard'
    
    const intelligence = await getOpportunityIntelligence(params.id, personality)
    
    return NextResponse.json(intelligence)
  } catch (error) {
    console.error('Error fetching opportunity intelligence:', error)
    return NextResponse.json(
      { error: 'Failed to fetch opportunity intelligence' },
      { status: 500 }
    )
  }
}