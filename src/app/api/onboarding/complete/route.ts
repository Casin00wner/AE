import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const onboardingSchema = z.object({
  companyName: z.string().min(1),
  domain: z.string().min(1),
  industry: z.string().min(1),
  websites: z.string().transform(str => JSON.parse(str)),
  videos: z.string().transform(str => JSON.parse(str)),
  selectedPersonality: z.enum(['STANDARD', 'JONNY_SALES']).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const formData = await request.formData()
    
    // Extract basic data
    const basicData = {
      companyName: formData.get('companyName') as string,
      domain: formData.get('domain') as string,
      industry: formData.get('industry') as string,
      websites: formData.get('websites') as string,
      videos: formData.get('videos') as string,
      selectedPersonality: formData.get('selectedPersonality') as 'STANDARD' | 'JONNY_SALES' || 'STANDARD',
    }

    const validatedData = onboardingSchema.parse(basicData)

    // Extract uploaded files
    const documents: File[] = []
    for (const [key, value] of formData.entries()) {
      if (key.startsWith('document_') && value instanceof File) {
        documents.push(value)
      }
    }

    // Create customer intelligence record
    const customerIntelligence = await prisma.customerIntelligence.create({
      data: {
        userId: session.user.id,
        companyName: validatedData.companyName,
        domain: validatedData.domain,
        industry: validatedData.industry,
        websites: validatedData.websites,
        videos: validatedData.videos,
        competitors: ['Zapier', 'MuleSoft', 'Workato'], // Mock data for now
        businessContext: `${validatedData.companyName} is a ${validatedData.industry} company that likely uses multiple enterprise systems and could benefit from unified API solutions for their integration challenges.`,
        techStack: {
          identified: ['Workday', 'Salesforce', 'Microsoft 365'],
          confidence: 'medium'
        },
        keyPersonnel: {
          contacts: []
        }
      }
    })

    // Process and store documents
    for (let i = 0; i < documents.length; i++) {
      const file = documents[i]
      
      // In a real implementation, you would:
      // 1. Upload file to storage (S3, etc.)
      // 2. Process with StackOne Documents API
      // 3. Extract terms and intelligence
      
      // For now, create document record with mock processing
      await prisma.document.create({
        data: {
          filename: file.name,
          fileType: file.type,
          fileSize: file.size,
          url: `/uploads/${file.name}`, // Mock URL
          processed: true,
          extractedText: `Mock extracted text from ${file.name}`,
          extractedTerms: {
            terms: ['integration', 'API', 'Workday', 'automation'],
            confidence: 'high'
          },
          customerIntelligenceId: customerIntelligence.id
        }
      })
    }

    // Update user onboarding status and personality
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        onboardingCompleted: true,
        agentPersonality: validatedData.selectedPersonality
      }
    })

    // Create initial analytics record
    await prisma.userAnalytics.create({
      data: {
        userId: session.user.id,
        date: new Date(),
        weekStart: new Date(),
        monthStart: new Date(),
        personalityUsage: {
          [validatedData.selectedPersonality]: 1
        }
      }
    })

    return NextResponse.json({
      message: 'Onboarding completed successfully',
      customerIntelligence: {
        id: customerIntelligence.id,
        companyName: customerIntelligence.companyName,
        documentsProcessed: documents.length
      }
    })

  } catch (error) {
    console.error('Onboarding completion error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data provided', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}