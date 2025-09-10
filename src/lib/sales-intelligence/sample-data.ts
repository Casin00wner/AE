import {
  CompanyProfile,
  TechStackProfile,
  ContactProfile,
  BusinessTrigger,
  CompetitiveInsights,
  Technology,
  TechCategory,
  CompetitorInfo,
  CompetitiveVulnerability,
  CompetitiveOpportunity,
} from './types';

export const sampleCompanyProfile: CompanyProfile = {
  id: 'demo-company-123',
  name: 'TechCorp Solutions',
  domain: 'techcorp.com',
  industry: 'Software',
  size: '201-500',
  revenue: '$10M-50M',
  location: {
    city: 'San Francisco',
    state: 'CA',
    country: 'USA',
  },
  description: 'A mid-size software company specializing in enterprise solutions',
  website: 'https://techcorp.com',
  socialProfiles: {
    linkedin: 'https://linkedin.com/company/techcorp',
    twitter: 'https://twitter.com/techcorp',
  },
};

export const sampleTechnologies: Technology[] = [
  {
    name: 'Workday HCM',
    category: 'HRIS',
    vendor: 'Workday Inc.',
    confidence: 0.95,
    firstSeen: new Date('2023-01-15'),
    lastSeen: new Date('2024-01-15'),
    usage: 'active',
    integrationOpportunity: {
      priority: 'high',
      reason: 'Prime StackOne target - Workday integration complexity is our specialty',
      stackoneRelevance: 0.95,
    },
  },
  {
    name: 'Salesforce CRM',
    category: 'CRM',
    vendor: 'Salesforce',
    confidence: 0.9,
    firstSeen: new Date('2022-06-01'),
    lastSeen: new Date('2024-01-10'),
    usage: 'active',
    integrationOpportunity: {
      priority: 'high',
      reason: 'Major CRM integration opportunity',
      stackoneRelevance: 0.85,
    },
  },
  {
    name: 'SharePoint',
    category: 'document-management',
    vendor: 'Microsoft',
    confidence: 0.85,
    firstSeen: new Date('2022-03-01'),
    lastSeen: new Date('2024-01-12'),
    usage: 'active',
    integrationOpportunity: {
      priority: 'high',
      reason: 'Document API integration opportunity',
      stackoneRelevance: 0.8,
    },
  },
  {
    name: 'Zapier',
    category: 'integration',
    vendor: 'Zapier',
    confidence: 0.7,
    firstSeen: new Date('2023-03-01'),
    lastSeen: new Date('2023-12-15'),
    usage: 'active',
    integrationOpportunity: {
      priority: 'medium',
      reason: 'Competitive replacement opportunity',
      stackoneRelevance: 0.6,
    },
  },
  {
    name: 'Google Workspace',
    category: 'productivity',
    vendor: 'Google',
    confidence: 0.9,
    firstSeen: new Date('2021-01-01'),
    lastSeen: new Date('2024-01-14'),
    usage: 'active',
    integrationOpportunity: {
      priority: 'medium',
      reason: 'Moderate integration opportunity',
      stackoneRelevance: 0.5,
    },
  },
];

export const sampleTechCategories: TechCategory[] = [
  {
    name: 'HRIS',
    technologies: ['Workday HCM'],
    stackoneOpportunity: true,
    competitiveThreats: [],
  },
  {
    name: 'CRM',
    technologies: ['Salesforce CRM'],
    stackoneOpportunity: true,
    competitiveThreats: [],
  },
  {
    name: 'Document Management',
    technologies: ['SharePoint'],
    stackoneOpportunity: true,
    competitiveThreats: [],
  },
  {
    name: 'Integration',
    technologies: ['Zapier'],
    stackoneOpportunity: true,
    competitiveThreats: ['Low-code integration platforms'],
  },
  {
    name: 'Productivity',
    technologies: ['Google Workspace'],
    stackoneOpportunity: false,
    competitiveThreats: [],
  },
];

export const sampleTechStackProfile: TechStackProfile = {
  companyId: sampleCompanyProfile.id,
  companyName: sampleCompanyProfile.name,
  technologies: sampleTechnologies,
  categories: sampleTechCategories,
  lastUpdated: new Date(),
};

export const sampleCompetitors: CompetitorInfo[] = [
  {
    name: 'Zapier',
    category: 'Low-code Integration',
    satisfaction: 'medium',
    vulnerabilities: [
      'Limited enterprise security features',
      'No complex workflow support',
      'Rate limiting issues',
      'Limited API customization',
    ],
    strengths: [
      'Easy to use',
      'Large app ecosystem',
      'Quick setup',
    ],
  },
];

export const sampleVulnerabilities: CompetitiveVulnerability[] = [
  {
    competitor: 'Zapier',
    weakness: 'Limited enterprise security features',
    impact: 'high',
    evidence: 'G2 reviews consistently mention lack of SOC2 compliance and advanced security controls',
    exploitationStrategy: 'Emphasize StackOne\'s SOC2 compliance, enterprise-grade security, and audit trails',
  },
  {
    competitor: 'Zapier',
    weakness: 'No complex workflow support',
    impact: 'high',
    evidence: 'Cannot handle multi-step Workday authentication flows',
    exploitationStrategy: 'Show live demo of Workday\'s 20-step authentication handled seamlessly',
  },
];

export const sampleOpportunities: CompetitiveOpportunity[] = [
  {
    type: 'replacement',
    description: 'Replace Zapier with enterprise-grade StackOne solution',
    value: 'Reduce integration maintenance costs by 60-80%',
    timeline: '2-4 weeks implementation',
    requirements: ['API access', 'Authentication setup', 'Data mapping'],
    stackoneAdvantage: 'StackOne handles complex authentication and data transformation automatically',
  },
  {
    type: 'modernization',
    description: 'Modernize legacy point-to-point integrations',
    value: 'Unified API approach reduces complexity',
    timeline: '4-6 weeks migration',
    requirements: ['Current integration audit', 'Migration planning', 'Testing'],
    stackoneAdvantage: 'Single platform for all enterprise integrations with consistent security and monitoring',
  },
];

export const sampleCompetitiveInsights: CompetitiveInsights = {
  companyId: sampleCompanyProfile.id,
  currentVendors: sampleCompetitors,
  vulnerabilities: sampleVulnerabilities,
  opportunities: sampleOpportunities,
  threatLevel: 'medium',
  winProbability: 0.75,
  recommendedStrategy: 'Lead with enterprise security advantages over Zapier. Position StackOne as the modern alternative to legacy integration approaches. Highlight rapid deployment and ease of use vs complexity.',
};

export const sampleTriggerEvents: BusinessTrigger[] = [
  {
    id: 'trigger-1',
    companyId: sampleCompanyProfile.id,
    type: 'integration_project',
    title: 'TechCorp announces Workday integration initiative',
    description: 'Company planning to integrate Workday HCM with multiple downstream systems including Salesforce and custom applications',
    date: new Date('2024-01-10'),
    source: 'ZoomInfo',
    priority: 'high',
    relevanceScore: 0.9,
    suggestedActions: [
      'Reach out immediately - they have active integration needs',
      'Offer StackOne as alternative to custom integration development',
      'Prepare Workday integration demo for their specific use case',
    ],
  },
  {
    id: 'trigger-2',
    companyId: sampleCompanyProfile.id,
    type: 'funding_round',
    title: 'TechCorp raises $25M Series B funding',
    description: 'Company completed Series B funding round to accelerate product development and expand engineering team',
    date: new Date('2024-01-05'),
    source: 'Apollo',
    priority: 'medium',
    relevanceScore: 0.6,
    suggestedActions: [
      'Expect increased technology spending and growth initiatives',
      'Position StackOne for scaling their integration needs',
      'Monitor for new hiring and system expansion',
    ],
  },
  {
    id: 'trigger-3',
    companyId: sampleCompanyProfile.id,
    type: 'leadership_change',
    title: 'New CTO joins TechCorp',
    description: 'Former Google engineering director joins as CTO, bringing experience with large-scale system integrations',
    date: new Date('2023-12-20'),
    source: 'Cognism',
    priority: 'high',
    relevanceScore: 0.8,
    suggestedActions: [
      'Research new CTO\'s background and integration experience',
      'Prepare technical deep-dive presentation',
      'Highlight StackOne\'s enterprise-grade capabilities',
    ],
  },
];

export const sampleContactProfiles: ContactProfile[] = [
  {
    id: 'contact-1',
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah.johnson@techcorp.com',
    phone: '+1-555-0123',
    title: 'CTO',
    department: 'Engineering',
    seniority: 'c-level',
    decisionMaker: true,
    influencer: true,
    companyId: sampleCompanyProfile.id,
    socialProfiles: {
      linkedin: 'https://linkedin.com/in/sarahjohnson',
      twitter: 'https://twitter.com/sarahj_tech',
    },
    recentActivity: [
      {
        type: 'post',
        description: 'Posted about challenges with Workday API integrations',
        date: new Date('2024-01-08'),
        source: 'LinkedIn',
        relevanceScore: 0.9,
      },
      {
        type: 'article',
        description: 'Published article on enterprise integration best practices',
        date: new Date('2024-01-03'),
        source: 'Medium',
        relevanceScore: 0.8,
      },
    ],
  },
  {
    id: 'contact-2',
    firstName: 'Mike',
    lastName: 'Chen',
    email: 'mike.chen@techcorp.com',
    title: 'VP of Engineering',
    department: 'Engineering',
    seniority: 'executive',
    decisionMaker: true,
    influencer: true,
    companyId: sampleCompanyProfile.id,
    socialProfiles: {
      linkedin: 'https://linkedin.com/in/mikechen',
    },
    recentActivity: [
      {
        type: 'job_change',
        description: 'Promoted to VP of Engineering',
        date: new Date('2023-12-15'),
        source: 'LinkedIn',
        relevanceScore: 0.7,
      },
    ],
  },
  {
    id: 'contact-3',
    firstName: 'Lisa',
    lastName: 'Rodriguez',
    email: 'lisa.rodriguez@techcorp.com',
    title: 'Senior Integration Engineer',
    department: 'Engineering',
    seniority: 'senior',
    decisionMaker: false,
    influencer: true,
    companyId: sampleCompanyProfile.id,
    socialProfiles: {
      linkedin: 'https://linkedin.com/in/lisarodriguez',
    },
    recentActivity: [
      {
        type: 'post',
        description: 'Shared frustrations with current integration tools',
        date: new Date('2024-01-12'),
        source: 'LinkedIn',
        relevanceScore: 0.85,
      },
    ],
  },
];