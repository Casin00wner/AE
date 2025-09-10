/**
 * Sample data for StackOne Competitive Intelligence System
 * Used for testing and demonstration purposes
 */

import {
  CompetitiveIntelligence,
  MarketFeedback,
  CompetitorProfile,
  StackOneIntelligence
} from './types';

export const sampleCompetitiveIntelligence: CompetitiveIntelligence[] = [
  {
    id: 'intel-001',
    title: 'Workday Authentication Complexity Concerns',
    content: 'Multiple developers on G2 mention that while StackOne handles Workday\'s complex SOAP authentication well, the initial setup still requires significant technical expertise. The 20+ step authentication process is well-documented but intimidating for smaller teams.',
    source: {
      type: 'g2',
      name: 'G2 Reviews',
      url: 'https://g2.com/products/stackone/reviews',
      credibility: 'high',
      lastScraped: new Date('2024-01-15')
    },
    category: 'integration_complexity',
    sentiment: 'negative',
    severity: 'medium',
    competitors: ['zapier', 'mulesoft'],
    tags: ['workday', 'authentication', 'soap', 'complexity'],
    dateCollected: new Date('2024-01-15'),
    lastUpdated: new Date('2024-01-15'),
    isVerified: true,
    verificationSource: 'Customer Success Team',
    mitigationStrategy: 'Create step-by-step Workday setup wizard with video tutorials and offer white-glove onboarding for enterprise customers',
    relatedTerms: ['workday integration', 'soap authentication', 'unified api'],
    stackOneSpecific: true
  },
  {
    id: 'intel-002',
    title: 'AI Agent Context Advantage Recognition',
    content: 'Enterprise architect on TrustRadius: "Game-changer for our AI agent development. Without StackOne, our agents couldn\'t access real Workday data. Now they can pull employee info, documents, and take actions across our entire HR stack with proper permissions."',
    source: {
      type: 'trustradius',
      name: 'TrustRadius',
      url: 'https://trustradius.com/products/stackone/reviews',
      credibility: 'high',
      lastScraped: new Date('2024-01-14')
    },
    category: 'competitive_advantages',
    sentiment: 'positive',
    severity: 'low',
    competitors: ['zapier', 'direct integrations'],
    tags: ['ai agents', 'context-aware', 'workday', 'permissions'],
    dateCollected: new Date('2024-01-14'),
    lastUpdated: new Date('2024-01-14'),
    isVerified: true,
    relatedTerms: ['ai agents', 'context-aware agents', 'unified api'],
    stackOneSpecific: true
  },
  {
    id: 'intel-003',
    title: 'Pricing Concerns vs Simple Integrations',
    content: 'Capterra review: "StackOne is more expensive than Zapier for simple integrations, but the enterprise features and Workday support justify the cost for complex B2B scenarios. ROI becomes clear when you factor in developer time saved."',
    source: {
      type: 'capterra',
      name: 'Capterra',
      url: 'https://capterra.com/p/stackone/reviews',
      credibility: 'medium',
      lastScraped: new Date('2024-01-13')
    },
    category: 'pricing_concerns',
    sentiment: 'neutral',
    severity: 'medium',
    competitors: ['zapier'],
    tags: ['pricing', 'enterprise', 'roi', 'developer time'],
    dateCollected: new Date('2024-01-13'),
    lastUpdated: new Date('2024-01-13'),
    isVerified: true,
    mitigationStrategy: 'Develop ROI calculator showing developer time savings and create pricing tier for simpler use cases',
    relatedTerms: ['pricing', 'enterprise features', 'developer productivity'],
    stackOneSpecific: true
  },
  {
    id: 'intel-004',
    title: 'Direct API Control Preference',
    content: 'LinkedIn discussion: "Some clients don\'t appreciate our abstractions and want direct API control for Workday. The unified API approach is great for speed but can feel limiting when you need custom field mappings or advanced Workday features."',
    source: {
      type: 'linkedin',
      name: 'LinkedIn Professional Discussion',
      url: 'https://linkedin.com/posts/workday-integration-discussion',
      credibility: 'medium',
      lastScraped: new Date('2024-01-12')
    },
    category: 'product_limitations',
    sentiment: 'negative',
    severity: 'high',
    competitors: ['direct integrations', 'mulesoft'],
    tags: ['abstraction', 'customization', 'field mapping', 'advanced features'],
    dateCollected: new Date('2024-01-12'),
    lastUpdated: new Date('2024-01-12'),
    isVerified: true,
    mitigationStrategy: 'Develop advanced customization options and direct API passthrough for power users while maintaining simplified interface for standard use cases',
    relatedTerms: ['api abstraction', 'customization', 'field mapping'],
    stackOneSpecific: true
  },
  {
    id: 'intel-005',
    title: 'Implementation Time Expectations',
    content: 'G2 review from IT Director: "Setup took longer than expected, especially for Workday integration. However, once configured, the unified API approach saves significant development time. Would recommend for teams with dedicated integration resources."',
    source: {
      type: 'g2',
      name: 'G2 Reviews',
      url: 'https://g2.com/products/stackone/reviews',
      credibility: 'high',
      lastScraped: new Date('2024-01-11')
    },
    category: 'implementation_challenges',
    sentiment: 'neutral',
    severity: 'medium',
    competitors: ['build in-house'],
    tags: ['implementation', 'setup time', 'workday', 'expectations'],
    dateCollected: new Date('2024-01-11'),
    lastUpdated: new Date('2024-01-11'),
    isVerified: true,
    mitigationStrategy: 'Set realistic timeline expectations upfront and offer implementation acceleration services for complex Workday setups',
    relatedTerms: ['implementation', 'setup time', 'workday integration'],
    stackOneSpecific: true
  }
];

export const sampleMarketFeedback: MarketFeedback[] = [
  {
    id: 'feedback-001',
    competitiveIntelligenceId: 'intel-001',
    feedback: 'Customer chose MuleSoft due to concerns about StackOne\'s learning curve for Workday integration',
    customerSegment: 'Enterprise',
    dealSize: '$50K+',
    industry: 'Financial Services',
    useCase: 'HR Data Integration',
    outcome: 'lost',
    competitorMentioned: 'mulesoft',
    objectionType: 'complexity',
    responseStrategy: 'Offered extended onboarding support',
    effectiveness: 'low',
    dateRecorded: new Date('2024-01-10')
  },
  {
    id: 'feedback-002',
    competitiveIntelligenceId: 'intel-002',
    feedback: 'Won deal specifically because of AI agent context capabilities that Zapier couldn\'t provide',
    customerSegment: 'Mid-Market',
    dealSize: '$25K',
    industry: 'Technology',
    useCase: 'AI Agent Development',
    outcome: 'won',
    competitorMentioned: 'zapier',
    objectionType: 'feature_gap',
    responseStrategy: 'Demonstrated AI agent accessing real Workday data',
    effectiveness: 'high',
    dateRecorded: new Date('2024-01-09')
  }
];

export const sampleCompetitorProfiles: CompetitorProfile[] = [
  {
    id: 'comp-zapier',
    name: 'Zapier',
    description: 'Popular automation platform with simple workflow builder',
    strengths: [
      'Easy to use interface',
      'Large app ecosystem',
      'Affordable pricing for simple workflows',
      'Strong brand recognition'
    ],
    weaknesses: [
      'Limited enterprise features',
      'No native Workday support',
      'Cannot handle complex authentication',
      'No AI agent context capabilities'
    ],
    marketPosition: 'SMB automation leader',
    targetCustomers: ['Small businesses', 'Individual users', 'Simple workflows'],
    pricingModel: 'Freemium with usage-based tiers',
    keyDifferentiators: [
      'User-friendly interface',
      'Extensive app directory',
      'No-code approach'
    ],
    commonObjections: [
      'Why not just use Zapier?',
      'Zapier is much cheaper',
      'Our team already knows Zapier'
    ],
    counterStrategies: [
      'Demonstrate Workday integration complexity',
      'Show AI agent context capabilities',
      'Calculate total cost including developer time',
      'Highlight enterprise security and compliance features'
    ],
    lastUpdated: new Date('2024-01-15')
  },
  {
    id: 'comp-mulesoft',
    name: 'MuleSoft',
    description: 'Enterprise integration platform with extensive customization',
    strengths: [
      'Highly customizable',
      'Strong enterprise features',
      'Salesforce ecosystem integration',
      'Mature platform'
    ],
    weaknesses: [
      'Complex setup and maintenance',
      'Expensive licensing',
      'Steep learning curve',
      'Overkill for many use cases'
    ],
    marketPosition: 'Enterprise integration leader',
    targetCustomers: ['Large enterprises', 'Complex integration needs', 'Salesforce customers'],
    pricingModel: 'Enterprise licensing with professional services',
    keyDifferentiators: [
      'Enterprise-grade platform',
      'Extensive customization',
      'Salesforce integration'
    ],
    commonObjections: [
      'MuleSoft is the industry standard',
      'We need maximum customization',
      'Our enterprise architecture requires MuleSoft'
    ],
    counterStrategies: [
      'Show faster time to value',
      'Demonstrate AI agent readiness',
      'Compare total cost of ownership',
      'Highlight simplified maintenance'
    ],
    lastUpdated: new Date('2024-01-15')
  }
];

export const sampleStackOneIntelligence: StackOneIntelligence[] = [
  {
    ...sampleCompetitiveIntelligence[0],
    workdayComplexity: {
      authenticationConcerns: [
        '20+ step authentication process',
        'SOAP vs REST confusion',
        'Certificate management complexity'
      ],
      soapVsRestIssues: [
        'Developers prefer REST but Workday requires SOAP for many operations',
        'SOAP envelope complexity',
        'Limited REST API coverage in Workday'
      ],
      featureOversimplification: [
        'Unified API may hide advanced Workday features',
        'Custom field mapping limitations',
        'Advanced reporting constraints'
      ],
      enterpriseFeatureConcerns: [
        'Multi-tenant security requirements',
        'Advanced workflow customization',
        'Compliance and audit trail needs'
      ]
    },
    apiAbstractionConcerns: {
      directControlPreference: [
        'Some developers want direct API access',
        'Custom error handling requirements',
        'Advanced retry logic needs'
      ],
      abstractionLimitations: [
        'Cannot access all native API features',
        'Standardization may limit flexibility',
        'Dependency on StackOne for updates'
      ],
      customizationConcerns: [
        'Limited ability to modify API responses',
        'Standardized data models may not fit all use cases',
        'Custom authentication flows not supported'
      ],
      performanceImpact: [
        'Additional layer may introduce latency',
        'Caching strategies not transparent',
        'Rate limiting abstraction concerns'
      ]
    },
    unifiedApiPerception: {
      developerFeedback: [
        'Speeds up initial development significantly',
        'Reduces integration maintenance overhead',
        'Learning curve for StackOne-specific patterns'
      ],
      businessValueUnderstanding: [
        'Clear ROI for multi-system integrations',
        'Enables AI agent development',
        'Reduces vendor lock-in concerns'
      ],
      competitiveComparisons: [
        'Faster than MuleSoft for standard use cases',
        'More enterprise-ready than Zapier',
        'Better for AI agents than direct integrations'
      ],
      adoptionBarriers: [
        'Initial setup complexity',
        'Team training requirements',
        'Migration from existing solutions'
      ]
    },
    integrationChallenges: [
      {
        system: 'Workday HCM',
        challenge: 'Complex SOAP authentication with certificate management',
        complexity: 'high',
        commonSolutions: [
          'StackOne handles certificate rotation automatically',
          'Pre-configured authentication templates',
          'Step-by-step setup wizard'
        ],
        stackOneAdvantage: 'Abstracts away SOAP complexity while maintaining full functionality'
      },
      {
        system: 'Workday Financial Management',
        challenge: 'Advanced reporting and custom field access',
        complexity: 'medium',
        commonSolutions: [
          'Custom field mapping configuration',
          'Report builder integration',
          'Advanced query support'
        ],
        stackOneAdvantage: 'Unified query interface across all Workday modules'
      }
    ]
  } as StackOneIntelligence
];