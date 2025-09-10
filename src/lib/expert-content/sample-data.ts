import { SMEProfile, ExpertContent } from './types';

export const sampleSMEProfiles: Omit<SMEProfile, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Todd Janzen',
    title: 'Sales Engineering Expert',
    company: 'Independent Consultant',
    expertise: ['sales engineering', 'technical sales', 'solution architecture', 'customer success'],
    bio: 'Todd Janzen is a renowned sales engineering expert with over 15 years of experience helping technical sales teams bridge the gap between complex products and customer needs. He specializes in enterprise software sales and solution architecture.',
    profileImage: '/images/experts/todd-janzen.jpg',
    socialLinks: {
      linkedin: 'https://linkedin.com/in/toddjanzen',
      twitter: 'https://twitter.com/toddjanzen',
      website: 'https://toddjanzen.com'
    },
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-01-15')
  },
  {
    name: 'Seth Godin',
    title: 'Marketing Guru & Author',
    company: 'Seth Godin Productions',
    expertise: ['marketing', 'leadership', 'change management', 'customer psychology', 'business strategy'],
    bio: 'Seth Godin is a bestselling author, entrepreneur, and thought leader who has written 20 books that have been bestsellers around the world. His insights on marketing, leadership, and change are essential for modern sales professionals.',
    profileImage: '/images/experts/seth-godin.jpg',
    socialLinks: {
      linkedin: 'https://linkedin.com/in/sethgodin',
      website: 'https://seths.blog'
    },
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-01-15')
  },
  {
    name: 'Jill Konrath',
    title: 'Sales Acceleration Expert',
    company: 'Selling to Big Companies',
    expertise: ['prospecting', 'sales acceleration', 'B2B sales', 'account-based selling'],
    bio: 'Jill Konrath is a sales acceleration expert who helps sellers get meetings with crazy-busy prospects, speed up sluggish sales cycles, and win more business. She\'s the author of four bestselling sales books.',
    profileImage: '/images/experts/jill-konrath.jpg',
    socialLinks: {
      linkedin: 'https://linkedin.com/in/jillkonrath',
      twitter: 'https://twitter.com/jillkonrath',
      website: 'https://jillkonrath.com'
    },
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-01-15')
  },
  {
    name: 'Matthew Dixon',
    title: 'Challenger Sale Co-Author',
    company: 'DCM Insights',
    expertise: ['challenger sale', 'sales methodology', 'customer insights', 'sales training'],
    bio: 'Matthew Dixon is the co-author of The Challenger Sale and The Challenger Customer. He\'s a leading expert on sales methodology and customer engagement strategies that drive revenue growth.',
    profileImage: '/images/experts/matthew-dixon.jpg',
    socialLinks: {
      linkedin: 'https://linkedin.com/in/matthewdixon',
      website: 'https://dcminsights.com'
    },
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-01-15')
  },
  {
    name: 'Keenan',
    title: 'Sales Rebel & CEO',
    company: 'A Sales Guy Inc.',
    expertise: ['sales leadership', 'sales process', 'sales culture', 'sales transformation'],
    bio: 'Keenan is the CEO of A Sales Guy Inc., a sales consulting and training company. Known as the "Sales Rebel," he challenges conventional sales wisdom and helps organizations transform their sales approach.',
    profileImage: '/images/experts/keenan.jpg',
    socialLinks: {
      linkedin: 'https://linkedin.com/in/keenan',
      twitter: 'https://twitter.com/keenan',
      website: 'https://asalesguy.com'
    },
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-01-15')
  }
];

export const sampleExpertContent: Omit<ExpertContent, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'The Technical Sales Engineer\'s Guide to Customer Discovery',
    description: 'A comprehensive guide to conducting effective customer discovery calls when selling complex technical solutions.',
    contentType: 'article',
    url: 'https://toddjanzen.com/technical-customer-discovery',
    author: 'Todd Janzen',
    smeId: 'todd_janzen_id', // Would be populated with actual SME ID
    publishedAt: new Date('2024-02-15'),
    readingTime: 12,
    topics: ['customer discovery', 'technical sales', 'sales engineering', 'qualification'],
    salesRelevance: 'high',
    skillLevel: 'intermediate',
    industry: ['software', 'technology', 'saas'],
    tags: ['discovery', 'qualification', 'technical', 'enterprise'],
    summary: 'Learn how to conduct customer discovery calls that uncover technical requirements, business pain points, and decision-making criteria for complex B2B sales.',
    keyTakeaways: [
      'Ask technical questions that reveal underlying business problems',
      'Map technical requirements to business outcomes',
      'Identify all technical stakeholders early in the process',
      'Use discovery to position your solution\'s technical advantages'
    ],
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-02-16')
  },
  {
    title: 'This is Marketing: You Can\'t Be Seen Until You Learn to See',
    description: 'Seth Godin\'s masterclass on modern marketing principles that every sales professional should understand.',
    contentType: 'book',
    url: 'https://www.amazon.com/This-Marketing-Cant-Until-Learn/dp/0525540830',
    author: 'Seth Godin',
    smeId: 'seth_godin_id',
    publishedAt: new Date('2018-11-13'),
    readingTime: 240,
    topics: ['marketing', 'customer psychology', 'positioning', 'storytelling'],
    salesRelevance: 'high',
    skillLevel: 'beginner',
    industry: ['all'],
    tags: ['marketing', 'psychology', 'positioning', 'storytelling', 'customer-centric'],
    summary: 'A fundamental shift in how to think about marketing and sales - focusing on serving customers rather than interrupting them.',
    keyTakeaways: [
      'Marketing is about serving people, not selling to them',
      'Find the smallest viable market and serve them remarkably well',
      'Tell stories that resonate with your audience\'s worldview',
      'Focus on creating change, not just making transactions'
    ],
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-01-20')
  },
  {
    title: 'Handling Workday Integration Objections: A Technical Sales Approach',
    description: 'Specific strategies for overcoming technical objections when selling unified API solutions for Workday integrations.',
    contentType: 'video',
    url: 'https://youtube.com/watch?v=workday-objections',
    author: 'Todd Janzen',
    smeId: 'todd_janzen_id',
    publishedAt: new Date('2024-03-01'),
    duration: 25,
    topics: ['objection handling', 'workday', 'integrations', 'technical sales', 'unified api'],
    salesRelevance: 'high',
    skillLevel: 'advanced',
    industry: ['hr tech', 'enterprise software'],
    tags: ['workday', 'integrations', 'objections', 'technical', 'api'],
    summary: 'Learn how to address common technical objections when selling unified API solutions for Workday, including SOAP vs REST concerns and authentication complexity.',
    keyTakeaways: [
      'Address the 20+ step Workday authentication complexity head-on',
      'Position unified APIs as enabling AI agents, not just simplifying integrations',
      'Use concrete examples of maintenance overhead with direct integrations',
      'Demonstrate how unified APIs enable context-aware agents with proper permissions'
    ],
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-03-02')
  },
  {
    title: 'The Psychology of Selling to Developers',
    description: 'Understanding the unique mindset and decision-making process of technical buyers.',
    contentType: 'podcast',
    url: 'https://salesengineeringpodcast.com/developer-psychology',
    author: 'Todd Janzen',
    smeId: 'todd_janzen_id',
    publishedAt: new Date('2024-02-28'),
    duration: 45,
    topics: ['developer relations', 'technical buyers', 'psychology', 'enterprise sales'],
    salesRelevance: 'high',
    skillLevel: 'intermediate',
    industry: ['software', 'developer tools', 'api'],
    tags: ['developers', 'psychology', 'technical buyers', 'decision making'],
    summary: 'Deep dive into how developers think, evaluate solutions, and make purchasing decisions - essential knowledge for selling technical products.',
    keyTakeaways: [
      'Developers value technical accuracy over sales polish',
      'Provide hands-on trials and proof-of-concept opportunities',
      'Address scalability and maintenance concerns upfront',
      'Respect their time and technical expertise'
    ],
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-03-01')
  },
  {
    title: 'Permission Marketing in the Age of AI',
    description: 'How Seth Godin\'s permission marketing principles apply to modern AI-powered sales and marketing.',
    contentType: 'article',
    url: 'https://seths.blog/permission-marketing-ai',
    author: 'Seth Godin',
    smeId: 'seth_godin_id',
    publishedAt: new Date('2024-01-30'),
    readingTime: 8,
    topics: ['permission marketing', 'ai', 'customer relationships', 'trust'],
    salesRelevance: 'medium',
    skillLevel: 'beginner',
    industry: ['all'],
    tags: ['permission marketing', 'ai', 'relationships', 'trust', 'modern sales'],
    summary: 'Applying timeless permission marketing principles to AI-enhanced sales processes while maintaining human connection and trust.',
    keyTakeaways: [
      'AI should enhance permission-based relationships, not replace them',
      'Use AI to deliver more relevant, timely value to prospects',
      'Maintain human authenticity even with AI assistance',
      'Focus on earning attention rather than buying it'
    ],
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-02-01')
  },
  {
    title: 'Prospecting in the Digital Age',
    description: 'Modern prospecting strategies that cut through the noise and get responses from busy executives.',
    contentType: 'video',
    url: 'https://jillkonrath.com/digital-prospecting',
    author: 'Jill Konrath',
    smeId: 'jill_konrath_id',
    publishedAt: new Date('2024-02-20'),
    duration: 35,
    topics: ['prospecting', 'outreach', 'digital sales', 'executive engagement'],
    salesRelevance: 'high',
    skillLevel: 'intermediate',
    industry: ['b2b', 'enterprise'],
    tags: ['prospecting', 'outreach', 'digital', 'executives', 'response rates'],
    summary: 'Learn how to craft prospecting messages that get opened, read, and responded to by busy executives in today\'s digital-first world.',
    keyTakeaways: [
      'Research prospects thoroughly before reaching out',
      'Lead with insights, not product features',
      'Use multiple touchpoints with varied value propositions',
      'Personalize at scale with relevant business triggers'
    ],
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-02-21')
  },
  {
    title: 'The Challenger Sale: Taking Control of the Customer Conversation',
    description: 'The groundbreaking methodology that changed how top performers approach complex B2B sales.',
    contentType: 'book',
    url: 'https://www.amazon.com/Challenger-Sale-Control-Customer-Conversation/dp/1591844355',
    author: 'Matthew Dixon',
    smeId: 'matthew_dixon_id',
    publishedAt: new Date('2011-11-10'),
    readingTime: 300,
    topics: ['challenger sale', 'sales methodology', 'customer insights', 'complex sales'],
    salesRelevance: 'high',
    skillLevel: 'intermediate',
    industry: ['b2b', 'enterprise', 'complex sales'],
    tags: ['challenger', 'methodology', 'insights', 'control', 'conversation'],
    summary: 'The definitive guide to the Challenger Sale methodology - teaching customers something new about their business and taking control of the sales conversation.',
    keyTakeaways: [
      'Teach customers something new about their business',
      'Tailor your message to the customer\'s specific situation',
      'Take control of the sales conversation',
      'Challenge customer assumptions constructively'
    ],
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-01-25')
  },
  {
    title: 'Building a Sales Culture That Wins',
    description: 'How to create and maintain a high-performance sales culture that drives consistent results.',
    contentType: 'podcast',
    url: 'https://asalesguy.com/sales-culture-podcast',
    author: 'Keenan',
    smeId: 'keenan_id',
    publishedAt: new Date('2024-02-10'),
    duration: 50,
    topics: ['sales culture', 'leadership', 'team performance', 'sales management'],
    salesRelevance: 'high',
    skillLevel: 'advanced',
    industry: ['all'],
    tags: ['culture', 'leadership', 'management', 'performance', 'team'],
    summary: 'Deep dive into the elements that make up a winning sales culture and how sales leaders can build and sustain it.',
    keyTakeaways: [
      'Culture starts with leadership behavior and expectations',
      'Create psychological safety for learning and risk-taking',
      'Celebrate both wins and intelligent failures',
      'Align individual goals with team and company objectives'
    ],
    verificationStatus: 'verified',
    verifiedBy: 'admin',
    verifiedAt: new Date('2024-02-11')
  }
];