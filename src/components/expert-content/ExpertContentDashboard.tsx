'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ExpertContent, 
  SMEProfile, 
  ContentRecommendation, 
  ContentFilter,
  RecommendationRequest 
} from '@/lib/expert-content/types';
import { expertContentService } from '@/lib/expert-content/service';

interface ExpertContentDashboardProps {
  userId: string;
  personality: 'standard' | 'jonny_sales';
  onPersonalityChange: (personality: 'standard' | 'jonny_sales') => void;
}

export function ExpertContentDashboard({ 
  userId, 
  personality, 
  onPersonalityChange 
}: ExpertContentDashboardProps) {
  const [recommendations, setRecommendations] = useState<ContentRecommendation[]>([]);
  const [searchResults, setSearchResults] = useState<ExpertContent[]>([]);
  const [smeProfiles, setSmeProfiles] = useState<SMEProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentChallenge, setCurrentChallenge] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const availableTopics = [
    'sales engineering', 'technical sales', 'objection handling', 'workday', 'integrations',
    'marketing', 'customer psychology', 'prospecting', 'challenger sale', 'sales culture',
    'leadership', 'api', 'unified api', 'enterprise sales', 'b2b sales'
  ];

  useEffect(() => {
    loadInitialData();
  }, [userId, personality]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      // Load SME profiles
      const profiles = await expertContentService.getAllSMEProfiles(true);
      setSmeProfiles(profiles);

      // Get initial recommendations
      await loadRecommendations();
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendations = async () => {
    try {
      const request: RecommendationRequest = {
        userId,
        context: {
          userId,
          currentChallenge: currentChallenge || undefined,
          recentTopics: selectedTopics.length > 0 ? selectedTopics : undefined,
          skillLevel: 'intermediate' // Could be dynamic based on user profile
        },
        personality,
        maxResults: 10
      };

      const recs = await expertContentService.getContentRecommendations(request);
      setRecommendations(recs);
    } catch (error) {
      console.error('Error loading recommendations:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const filter: ContentFilter = {
        verifiedOnly: true,
        topics: selectedTopics.length > 0 ? selectedTopics : undefined
      };

      const results = await expertContentService.searchExpertContent(filter);
      
      // Filter by search query
      const filteredResults = results.filter(content =>
        content.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        content.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        content.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        content.topics.some(topic => topic.toLowerCase().includes(searchQuery.toLowerCase()))
      );

      setSearchResults(filteredResults);
    } catch (error) {
      console.error('Error searching content:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContentEngagement = async (contentId: string, engagementType: 'view' | 'like' | 'bookmark') => {
    try {
      await expertContentService.trackContentEngagement({
        userId,
        contentId,
        engagementType,
        context: {
          source: 'recommendation',
          personality
        }
      });
    } catch (error) {
      console.error('Error tracking engagement:', error);
    }
  };

  const toggleTopic = (topic: string) => {
    setSelectedTopics(prev => 
      prev.includes(topic) 
        ? prev.filter(t => t !== topic)
        : [...prev, topic]
    );
  };

  const getPersonalityCommentary = (recommendation: ContentRecommendation): string => {
    return personality === 'standard' 
      ? recommendation.personalityCommentary.standard
      : recommendation.personalityCommentary.jonnySales;
  };

  const formatDuration = (minutes?: number): string => {
    if (!minutes) return '';
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const getContentTypeIcon = (type: string): string => {
    switch (type) {
      case 'podcast': return '🎧';
      case 'video': return '📹';
      case 'article': return '📄';
      case 'book': return '📚';
      case 'whitepaper': return '📋';
      case 'case_study': return '📊';
      case 'research_report': return '🔬';
      default: return '📄';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Expert Content Curation</h1>
          <p className="text-gray-600 mt-2">
            Curated insights from industry experts like Todd Janzen and Seth Godin
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant={personality === 'standard' ? 'default' : 'outline'}
            onClick={() => onPersonalityChange('standard')}
          >
            Standard Agent
          </Button>
          <Button
            variant={personality === 'jonny_sales' ? 'default' : 'outline'}
            onClick={() => onPersonalityChange('jonny_sales')}
          >
            Jonny Sales
          </Button>
        </div>
      </div>

      {/* Context Input */}
      <Card>
        <CardHeader>
          <CardTitle>Tell me what you're working on</CardTitle>
          <CardDescription>
            Help me recommend the most relevant expert content for your current situation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Current Challenge</label>
            <Input
              placeholder="e.g., Handling Workday integration objections"
              value={currentChallenge}
              onChange={(e) => setCurrentChallenge(e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Topics of Interest</label>
            <div className="flex flex-wrap gap-2">
              {availableTopics.map(topic => (
                <Badge
                  key={topic}
                  variant={selectedTopics.includes(topic) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => toggleTopic(topic)}
                >
                  {topic}
                </Badge>
              ))}
            </div>
          </div>
          
          <Button onClick={loadRecommendations} disabled={loading}>
            Get Recommendations
          </Button>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs defaultValue="recommendations" className="space-y-4">
        <TabsList>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="search">Search Content</TabsTrigger>
          <TabsTrigger value="experts">Expert Profiles</TabsTrigger>
        </TabsList>

        <TabsContent value="recommendations" className="space-y-4">
          {recommendations.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-gray-500">
                  No recommendations yet. Tell me about your current challenge to get started!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {recommendations.map((rec) => (
                <Card key={rec.contentId} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">{getContentTypeIcon(rec.content.contentType)}</span>
                          <Badge variant="secondary">{rec.content.contentType}</Badge>
                          <Badge variant={rec.content.salesRelevance === 'high' ? 'default' : 'outline'}>
                            {rec.content.salesRelevance} relevance
                          </Badge>
                          {(rec.content.duration || rec.content.readingTime) && (
                            <Badge variant="outline">
                              {formatDuration(rec.content.duration || rec.content.readingTime)}
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-xl">{rec.content.title}</CardTitle>
                        <CardDescription className="text-sm text-gray-600">
                          by {rec.content.author}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-blue-600">
                          {Math.round(rec.relevanceScore)}% match
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-gray-700">{rec.content.description}</p>
                    
                    <div className="flex flex-wrap gap-1">
                      {rec.content.topics.map(topic => (
                        <Badge key={topic} variant="outline" className="text-xs">
                          {topic}
                        </Badge>
                      ))}
                    </div>

                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-blue-800 mb-1">
                        {personality === 'standard' ? 'Agent Insight:' : 'Jonny Says:'}
                      </p>
                      <p className="text-sm text-blue-700">
                        {getPersonalityCommentary(rec)}
                      </p>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm font-medium text-gray-800 mb-1">Why this is relevant:</p>
                      <p className="text-sm text-gray-600">{rec.reason}</p>
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            handleContentEngagement(rec.contentId, 'view');
                            window.open(rec.content.url, '_blank');
                          }}
                        >
                          View Content
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleContentEngagement(rec.contentId, 'bookmark')}
                        >
                          Bookmark
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleContentEngagement(rec.contentId, 'like')}
                        >
                          👍 Like
                        </Button>
                      </div>
                      <Badge variant="outline">{rec.content.skillLevel}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="search" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Search Expert Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Search by title, author, or topic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button onClick={handleSearch} disabled={loading}>
                  Search
                </Button>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Filter by Topics</label>
                <div className="flex flex-wrap gap-2">
                  {availableTopics.map(topic => (
                    <Badge
                      key={topic}
                      variant={selectedTopics.includes(topic) ? 'default' : 'outline'}
                      className="cursor-pointer"
                      onClick={() => toggleTopic(topic)}
                    >
                      {topic}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            {searchResults.map((content) => (
              <Card key={content.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{getContentTypeIcon(content.contentType)}</span>
                    <Badge variant="secondary">{content.contentType}</Badge>
                    <Badge variant={content.salesRelevance === 'high' ? 'default' : 'outline'}>
                      {content.salesRelevance} relevance
                    </Badge>
                  </div>
                  <CardTitle>{content.title}</CardTitle>
                  <CardDescription>by {content.author}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-gray-700">{content.description}</p>
                  
                  <div className="flex flex-wrap gap-1">
                    {content.topics.map(topic => (
                      <Badge key={topic} variant="outline" className="text-xs">
                        {topic}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex justify-between items-center">
                    <Button
                      size="sm"
                      onClick={() => {
                        handleContentEngagement(content.id, 'view');
                        window.open(content.url, '_blank');
                      }}
                    >
                      View Content
                    </Button>
                    <Badge variant="outline">{content.skillLevel}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="experts" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            {smeProfiles.map((sme) => (
              <Card key={sme.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    {sme.profileImage && (
                      <img 
                        src={sme.profileImage} 
                        alt={sme.name}
                        className="w-12 h-12 rounded-full"
                      />
                    )}
                    <div>
                      <div>{sme.name}</div>
                      <div className="text-sm font-normal text-gray-600">{sme.title}</div>
                      {sme.company && (
                        <div className="text-sm font-normal text-gray-500">{sme.company}</div>
                      )}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-gray-700">{sme.bio}</p>
                  
                  <div>
                    <p className="text-sm font-medium mb-1">Expertise:</p>
                    <div className="flex flex-wrap gap-1">
                      {sme.expertise.map(skill => (
                        <Badge key={skill} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {Object.keys(sme.socialLinks).length > 0 && (
                    <div className="flex gap-2">
                      {sme.socialLinks.linkedin && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={sme.socialLinks.linkedin} target="_blank" rel="noopener noreferrer">
                            LinkedIn
                          </a>
                        </Button>
                      )}
                      {sme.socialLinks.twitter && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={sme.socialLinks.twitter} target="_blank" rel="noopener noreferrer">
                            Twitter
                          </a>
                        </Button>
                      )}
                      {sme.socialLinks.website && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={sme.socialLinks.website} target="_blank" rel="noopener noreferrer">
                            Website
                          </a>
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}