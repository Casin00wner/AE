'use client';

import React, { useState, useEffect } from 'react';
import { ExpertContentDashboard } from '@/components/expert-content';
import { expertContentService } from '@/lib/expert-content/service';
import { sampleSMEProfiles, sampleExpertContent } from '@/lib/expert-content/sample-data';

export default function ExpertContentDemo() {
  const [personality, setPersonality] = useState<'standard' | 'jonny_sales'>('standard');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initializeSampleData();
  }, []);

  const initializeSampleData = async () => {
    try {
      // Create SME profiles
      const smeProfiles = [];
      for (const smeData of sampleSMEProfiles) {
        const profile = await expertContentService.createSMEProfile(smeData);
        smeProfiles.push(profile);
      }

      // Create expert content with SME references
      for (const contentData of sampleExpertContent) {
        // Find matching SME profile
        const matchingSME = smeProfiles.find(sme => sme.name === contentData.author);
        
        const linkedContentData = {
          ...contentData,
          smeId: matchingSME?.id
        };
        
        await expertContentService.createExpertContent(linkedContentData);
      }

      // Add some sample engagements to make the system more realistic
      const allContent = await expertContentService.searchExpertContent({ verifiedOnly: true });
      
      for (const content of allContent.slice(0, 3)) {
        // Simulate different users engaging with content
        await expertContentService.trackContentEngagement({
          userId: 'demo_user_1',
          contentId: content.id,
          engagementType: 'view',
          engagementData: { rating: 5, timeSpent: 600 },
          context: { source: 'recommendation', personality: 'standard' }
        });

        await expertContentService.trackContentEngagement({
          userId: 'demo_user_2',
          contentId: content.id,
          engagementType: 'view',
          engagementData: { rating: 4, timeSpent: 450 },
          context: { source: 'search', personality: 'jonny_sales' }
        });

        await expertContentService.trackContentEngagement({
          userId: 'demo_user_1',
          contentId: content.id,
          engagementType: 'complete',
          engagementData: { completionPercentage: 100 }
        });
      }

      setIsInitialized(true);
    } catch (error) {
      console.error('Error initializing sample data:', error);
      setIsInitialized(true); // Still show the interface even if initialization fails
    }
  };

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing expert content system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <ExpertContentDashboard
          userId="demo_ae_user"
          personality={personality}
          onPersonalityChange={setPersonality}
        />
      </div>
    </div>
  );
}