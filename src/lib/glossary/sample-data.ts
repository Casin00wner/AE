// Sample glossary terms for StackOne AE Productivity Agent

import { CreateTermRequest } from './types';

export const sampleGlossaryTerms: CreateTermRequest[] = [
  // Core StackOne Value Proposition
  {
    term: 'Unified API',
    definition: 'A single API that provides access to multiple underlying systems or services, abstracting away the complexity of individual integrations.',
    category: 'Integration',
    tags: ['api', 'integration', 'unified', 'abstraction', 'stackone-core'],
    salesContext: 'Key differentiator - customers get one API instead of managing dozens of individual integrations. Emphasize reduced complexity and faster time-to-market. Position as the foundation that enables context-aware AI agents.',
    usageExamples: [
      'Instead of building 20 different integrations, use our unified API to access all HRIS systems',
      'Our unified API handles authentication, rate limiting, and data normalization across all providers',
      'Enable AI agents to access Workday data through one consistent interface instead of managing complex SOAP integrations'
    ],
    relatedTerms: ['API', 'Integration', 'Abstraction', 'HRIS', 'Context-Aware Agent'],
    competitiveInfo: 'Major advantage over point-to-point solutions like Zapier or custom integrations. Unlike MuleSoft\'s complex ESB approach, we provide enterprise capabilities with startup agility.'
  },

  // Workday Integration Terminology
  {
    term: 'RaaS',
    definition: 'Report-as-a-Service - Workday\'s web service that allows external systems to retrieve report data through SOAP or REST endpoints.',
    category: 'Workday',
    tags: ['workday', 'raas', 'reports', 'web-service', 'data-extraction'],
    salesContext: 'Critical for customers who need to extract Workday data for analytics, AI agents, or external systems. Emphasize our expertise in handling RaaS complexity.',
    usageExamples: [
      'Pull employee headcount reports from Workday RaaS for executive dashboards',
      'Extract organizational structure data via RaaS for AI agent context',
      'Automate payroll data extraction through Workday RaaS endpoints'
    ],
    relatedTerms: ['Workday', 'SOAP API', 'REST API', 'Data Extraction'],
    competitiveInfo: 'RaaS integration requires deep Workday expertise - most competitors struggle with authentication and report configuration'
  },
  {
    term: 'Workday Authentication',
    definition: 'Complex multi-step authentication process required to access Workday APIs, involving ISU (Integration System User), certificates, and tenant-specific configurations.',
    category: 'Workday',
    tags: ['workday', 'authentication', 'isu', 'certificates', 'security'],
    salesContext: 'Major pain point for customers - Workday authentication can take weeks to configure correctly. Emphasize that we handle this complexity.',
    usageExamples: [
      'StackOne manages the 20+ step Workday authentication process automatically',
      'No need to configure ISU accounts or manage certificate renewals',
      'Seamless authentication handling across different Workday tenants'
    ],
    relatedTerms: ['Workday', 'ISU', 'Security', 'Integration Complexity'],
    competitiveInfo: 'Most competitors underestimate Workday auth complexity - we\'ve solved it so customers don\'t have to'
  },

  {
    term: 'HRIS',
    definition: 'Human Resources Information System - software that manages employee data, payroll, benefits, and HR processes.',
    category: 'HR Technology',
    tags: ['hr', 'system', 'employee-data', 'payroll'],
    salesContext: 'Primary use case for StackOne - customers need to integrate with HRIS systems like Workday, BambooHR, ADP for employee data access. Position as the data foundation for AI agents.',
    usageExamples: [
      'Pull employee directory from your HRIS to populate user accounts',
      'Sync organizational structure from HRIS to maintain accurate reporting hierarchies',
      'Enable AI agents to access real employee data for context-aware responses'
    ],
    relatedTerms: ['Workday', 'BambooHR', 'ADP', 'Employee Data', 'Context-Aware Agent'],
    competitiveInfo: 'HRIS integrations are notoriously complex - highlight our pre-built connectors and deep domain expertise'
  },

  {
    term: 'Integration System User (ISU)',
    definition: 'Special Workday user account designed specifically for system integrations, with restricted permissions and API access capabilities.',
    category: 'Workday',
    tags: ['workday', 'isu', 'system-user', 'integration', 'permissions'],
    salesContext: 'Technical detail that shows Workday expertise. ISU setup is complex and often a blocker for customers trying to build direct integrations.',
    usageExamples: [
      'ISU account configured with minimal permissions for secure API access',
      'Separate ISU for each integration to maintain security boundaries',
      'ISU management handled automatically by StackOne platform'
    ],
    relatedTerms: ['Workday', 'Authentication', 'Security', 'API Access'],
    competitiveInfo: 'ISU configuration complexity is a major barrier for direct integrations - we eliminate this friction'
  },
  {
    term: 'Workday',
    definition: 'Enterprise cloud-based HRIS platform that manages human capital management, payroll, and financial management. Known for complex integration requirements and SOAP-based APIs.',
    category: 'HR Technology',
    tags: ['workday', 'enterprise', 'hris', 'cloud', 'complex-integration'],
    salesContext: 'Complex integration target - emphasize our expertise with Workday\'s SOAP APIs, authentication complexity, and data model nuances. Position as the reason customers need StackOne.',
    usageExamples: [
      'Access Workday employee data without dealing with 20+ step authentication process',
      'Pull organizational charts and reporting structures from Workday in real-time',
      'Enable AI agents to query Workday data through simple REST calls instead of complex SOAP'
    ],
    relatedTerms: ['HRIS', 'SOAP API', 'Enterprise', 'Authentication', 'RaaS', 'ISU'],
    competitiveInfo: 'Workday integration is extremely complex - most competitors struggle with authentication and data mapping. Direct integrations can take 6+ months.'
  },

  {
    term: 'Workday Web Services',
    definition: 'Workday\'s collection of SOAP-based APIs that provide programmatic access to HCM, Financial, and other business data.',
    category: 'Workday',
    tags: ['workday', 'web-services', 'soap', 'api', 'hcm'],
    salesContext: 'Technical foundation for Workday integrations. Emphasize the complexity customers avoid by using our unified API instead of direct web services.',
    usageExamples: [
      'Human_Resources web service for employee data access',
      'Staffing web service for organizational structure queries',
      'Financial_Management web service for cost center information'
    ],
    relatedTerms: ['Workday', 'SOAP API', 'Web Services', 'HCM'],
    competitiveInfo: 'Direct Workday web services require deep SOAP expertise and complex error handling - we abstract this complexity'
  },
  {
    term: 'SOAP API',
    definition: 'Simple Object Access Protocol - a messaging protocol for exchanging structured information in web services, commonly used by enterprise systems.',
    category: 'Technical',
    tags: ['soap', 'api', 'protocol', 'enterprise', 'xml'],
    salesContext: 'Legacy but still widely used in enterprise systems like Workday. Highlight how we handle SOAP complexity so customers don\'t have to.',
    usageExamples: [
      'Workday uses SOAP APIs that require complex XML formatting and authentication',
      'Our unified API converts SOAP responses to clean JSON for modern applications'
    ],
    relatedTerms: ['API', 'XML', 'Workday', 'Enterprise'],
    competitiveInfo: 'Many modern integration platforms avoid SOAP - we embrace it for enterprise compatibility'
  },
  {
    term: 'REST API',
    definition: 'Representational State Transfer - an architectural style for designing networked applications using standard HTTP methods.',
    category: 'Technical',
    tags: ['rest', 'api', 'http', 'modern', 'json'],
    salesContext: 'Modern API standard that most developers prefer. Emphasize that our unified API provides REST interface even for legacy SOAP systems.',
    usageExamples: [
      'Our REST API uses standard HTTP methods (GET, POST, PUT, DELETE)',
      'Clean JSON responses that integrate easily with modern web applications'
    ],
    relatedTerms: ['API', 'HTTP', 'JSON', 'Modern'],
    competitiveInfo: 'Industry standard - customers expect REST APIs for new integrations'
  },

  // Competitive Intelligence & Positioning
  {
    term: 'Zapier',
    definition: 'Popular automation platform that connects apps and services through simple trigger-action workflows.',
    category: 'Competition',
    tags: ['zapier', 'automation', 'workflow', 'competitor', 'simple-integrations'],
    salesContext: 'Common competitor for simple integrations. Position StackOne for complex enterprise use cases where Zapier falls short. Emphasize real-time sync, complex authentication, and enterprise security.',
    usageExamples: [
      'While Zapier handles simple workflows, StackOne manages complex enterprise data synchronization',
      'Zapier requires separate "Zaps" for each integration - we provide unified access',
      'Zapier can\'t handle Workday\'s complex authentication - StackOne makes it seamless'
    ],
    relatedTerms: ['Automation', 'Workflow', 'Integration', 'Enterprise vs Simple'],
    competitiveInfo: 'Zapier is great for simple automations but lacks enterprise-grade features like complex authentication, data transformation, real-time sync, and proper error handling for mission-critical integrations'
  },

  {
    term: 'MuleSoft',
    definition: 'Enterprise integration platform (ESB) that provides connectivity between applications, data, and devices through complex configuration and specialized expertise.',
    category: 'Competition',
    tags: ['mulesoft', 'enterprise', 'integration', 'competitor', 'esb', 'complex'],
    salesContext: 'Enterprise competitor - position StackOne as more developer-friendly and faster to implement than MuleSoft\'s complex platform. Emphasize our API-first approach vs their ESB complexity.',
    usageExamples: [
      'MuleSoft requires extensive configuration and specialized expertise',
      'StackOne provides the same enterprise connectivity with simpler implementation',
      'MuleSoft projects take 6-12 months - StackOne integrations go live in weeks'
    ],
    relatedTerms: ['Enterprise Integration', 'ESB', 'Connectivity', 'API-First'],
    competitiveInfo: 'MuleSoft is powerful but complex and expensive - requires specialized developers, long implementation cycles, and ongoing maintenance. We offer enterprise capabilities with startup agility and modern API design.'
  },

  {
    term: 'Direct Integration',
    definition: 'Building point-to-point connections directly between systems without using a unified API or integration platform.',
    category: 'Competition',
    tags: ['direct-integration', 'point-to-point', 'custom', 'build-vs-buy'],
    salesContext: 'Common alternative customers consider. Emphasize hidden costs: authentication complexity, ongoing maintenance, error handling, rate limiting, and developer time.',
    usageExamples: [
      'Direct Workday integration requires 6+ months of development time',
      'Each direct integration needs separate authentication, error handling, and maintenance',
      'Direct integrations break when APIs change - StackOne handles version management'
    ],
    relatedTerms: ['Build vs Buy', 'Integration Complexity', 'Maintenance Overhead'],
    competitiveInfo: 'Direct integrations seem cheaper upfront but hidden costs include: authentication setup, error handling, rate limiting, API changes, security compliance, and ongoing maintenance. Total cost of ownership is 3-5x higher than unified API approach.'
  },

  {
    term: 'Workato',
    definition: 'Enterprise automation platform that combines integration and workflow automation capabilities.',
    category: 'Competition',
    tags: ['workato', 'automation', 'enterprise', 'competitor', 'workflow'],
    salesContext: 'Enterprise competitor focused on workflow automation. Position StackOne as more developer-centric with better API design and faster implementation for data access use cases.',
    usageExamples: [
      'Workato focuses on workflow automation - StackOne specializes in data access',
      'Workato requires business user training - StackOne is built for developers',
      'StackOne provides cleaner APIs for building custom applications'
    ],
    relatedTerms: ['Enterprise Automation', 'Workflow', 'Developer Experience'],
    competitiveInfo: 'Workato is strong for business process automation but more complex for developers building applications that need clean data access. Our API-first approach is better for AI agents and custom applications.'
  },

  {
    term: 'Build vs Buy Decision',
    definition: 'Strategic choice between building custom integrations in-house versus purchasing a unified API platform.',
    category: 'Sales Process',
    tags: ['build-vs-buy', 'decision', 'roi', 'total-cost-ownership'],
    salesContext: 'Critical decision point in enterprise sales. Emphasize total cost of ownership, time to market, and opportunity cost of engineering resources.',
    usageExamples: [
      'Building Workday integration in-house: 6 months + ongoing maintenance',
      'StackOne implementation: 2 weeks to production with ongoing support included',
      'Engineering team can focus on core product instead of integration maintenance'
    ],
    relatedTerms: ['ROI', 'Time to Market', 'Engineering Resources', 'Opportunity Cost'],
    competitiveInfo: 'Build approach seems cheaper but hidden costs include: developer time, authentication complexity, ongoing maintenance, security compliance, error handling, and opportunity cost of not building core features'
  },

  // AI & Context-Aware Agents
  {
    term: 'Context-Aware Agent',
    definition: 'AI agent that can access and understand real business data and context to provide relevant, actionable responses based on actual organizational information.',
    category: 'AI',
    tags: ['ai', 'agent', 'context', 'data-access', 'business-intelligence'],
    salesContext: 'Key value proposition - without unified API access to business systems, AI agents are just expensive chatbots that can\'t take real actions. StackOne enables the data foundation for truly intelligent agents.',
    usageExamples: [
      'AI agent that can analyze employee data from Workday to answer HR questions with real context',
      'Context-aware agent that understands your org chart and can route requests to the right people',
      'AI assistant that knows your actual business processes and can automate workflows with real data'
    ],
    relatedTerms: ['AI Agent', 'Business Data', 'Unified API', 'Data Foundation'],
    competitiveInfo: 'Most AI agents lack access to real business data - StackOne enables truly context-aware agents that can take meaningful actions based on actual organizational context'
  },

  {
    term: 'AI Agent',
    definition: 'Autonomous software program that uses artificial intelligence to perform tasks, make decisions, and interact with users or systems.',
    category: 'AI',
    tags: ['ai', 'agent', 'autonomous', 'automation', 'intelligent'],
    salesContext: 'Hot market trend - position StackOne as the foundation that enables AI agents to access real business data and take meaningful actions. Without data access, agents are just chatbots.',
    usageExamples: [
      'AI agent that can create employee accounts by accessing HRIS data',
      'Intelligent assistant that understands your business context through unified data access',
      'AI agent that can analyze documents from SharePoint and employee data from Workday simultaneously'
    ],
    relatedTerms: ['Context-Aware Agent', 'Automation', 'Business Data', 'Data Foundation'],
    competitiveInfo: 'AI agents are only as good as the data they can access - we provide that critical data access layer that makes agents truly useful'
  },

  {
    term: 'Data Foundation',
    definition: 'The underlying data access layer that enables AI agents and applications to retrieve and utilize real business information from multiple systems.',
    category: 'AI',
    tags: ['data-foundation', 'data-access', 'infrastructure', 'ai-enablement'],
    salesContext: 'Core positioning - StackOne provides the data foundation that makes AI agents actually useful. Without this foundation, AI agents can\'t access real business context.',
    usageExamples: [
      'StackOne provides the data foundation for AI agents to access Workday, SharePoint, and other systems',
      'Unified data foundation enables agents to correlate information across multiple business systems',
      'Strong data foundation is prerequisite for building context-aware AI applications'
    ],
    relatedTerms: ['Context-Aware Agent', 'Unified API', 'Business Data', 'AI Infrastructure'],
    competitiveInfo: 'Most companies focus on AI models but ignore the data foundation - we solve the harder problem of reliable, secure data access'
  },

  {
    term: 'AI Without Context',
    definition: 'AI agents or applications that lack access to real business data and can only provide generic responses without organizational context.',
    category: 'AI',
    tags: ['ai-limitations', 'context-gap', 'generic-responses', 'chatbot'],
    salesContext: 'Problem we solve - most AI implementations fail because they can\'t access real business data. Use this to highlight the importance of data foundation.',
    usageExamples: [
      'AI chatbot that can\'t answer "Who is my manager?" because it lacks HRIS access',
      'AI assistant that gives generic advice because it doesn\'t know your actual business processes',
      'AI agent that can\'t take actions because it has no access to business systems'
    ],
    relatedTerms: ['Context-Aware Agent', 'Data Foundation', 'Business Intelligence'],
    competitiveInfo: 'This is the problem most AI implementations face - they\'re impressive demos but can\'t provide real business value without data access'
  },

  // Sales Process Terms
  {
    term: 'Technical Evaluation',
    definition: 'Phase in enterprise sales where customer\'s technical team evaluates the solution\'s architecture, security, and integration capabilities.',
    category: 'Sales Process',
    tags: ['sales', 'technical', 'evaluation', 'enterprise'],
    salesContext: 'Critical phase where technical depth matters. Have technical resources ready and emphasize our API documentation and sandbox environment.',
    usageExamples: [
      'During technical evaluation, provide access to our sandbox environment',
      'Technical evaluation typically involves security review and integration testing'
    ],
    relatedTerms: ['POC', 'Security Review', 'Integration Testing'],
    competitiveInfo: 'Our technical documentation and sandbox environment often win technical evaluations'
  },
  {
    term: 'POC',
    definition: 'Proof of Concept - a demonstration or pilot project that shows how the solution works with customer\'s specific use case and data.',
    category: 'Sales Process',
    tags: ['poc', 'proof-of-concept', 'demo', 'pilot'],
    salesContext: 'Often requested during technical evaluation. Emphasize our quick setup time and pre-built connectors for faster POC delivery.',
    usageExamples: [
      'Set up POC with customer\'s Workday instance in under a week',
      'POC demonstrates real data flow from customer\'s HRIS to their application'
    ],
    relatedTerms: ['Technical Evaluation', 'Demo', 'Integration Testing'],
    competitiveInfo: 'Our pre-built connectors enable faster POC setup than custom integration approaches'
  },

  // Technical Objection Handling
  {
    term: 'Integration Complexity',
    definition: 'The technical challenges involved in connecting different systems, including authentication, data mapping, error handling, and ongoing maintenance.',
    category: 'Technical Objections',
    tags: ['integration-complexity', 'technical-challenges', 'objection-handling'],
    salesContext: 'Common objection: "We can build this ourselves." Emphasize hidden complexity: authentication, error handling, rate limiting, API changes, security compliance.',
    usageExamples: [
      'Workday integration alone involves 20+ authentication steps and complex XML parsing',
      'Each API change requires updates across all direct integrations',
      'Error handling and retry logic must be built for each integration separately'
    ],
    relatedTerms: ['Direct Integration', 'Build vs Buy', 'Hidden Costs'],
    competitiveInfo: 'Customers often underestimate integration complexity - we\'ve solved these problems so they don\'t have to'
  },

  {
    term: 'API Rate Limiting',
    definition: 'Restrictions imposed by APIs on the number of requests that can be made within a specific time period to prevent abuse and ensure system stability.',
    category: 'Technical Objections',
    tags: ['rate-limiting', 'api-management', 'performance', 'technical-complexity'],
    salesContext: 'Technical objection handling - customers building direct integrations must handle rate limiting themselves. We manage this automatically across all providers.',
    usageExamples: [
      'Workday limits API calls to prevent system overload',
      'StackOne automatically handles rate limiting and request queuing',
      'Direct integrations must implement complex retry logic for rate limit errors'
    ],
    relatedTerms: ['API Management', 'Integration Complexity', 'Error Handling'],
    competitiveInfo: 'Rate limiting is a major pain point for direct integrations - we handle this complexity automatically'
  },

  {
    term: 'Data Normalization',
    definition: 'The process of standardizing data formats, field names, and structures across different systems to ensure consistency.',
    category: 'Technical Objections',
    tags: ['data-normalization', 'data-mapping', 'standardization', 'technical-value'],
    salesContext: 'Technical value proposition - different HRIS systems use different field names and formats. We normalize everything to a consistent schema.',
    usageExamples: [
      'Workday uses "Worker_ID" while BambooHR uses "employee_id" - we normalize to "id"',
      'Date formats vary across systems - we standardize to ISO 8601',
      'Address structures differ between providers - we provide consistent format'
    ],
    relatedTerms: ['Data Mapping', 'Schema Standardization', 'Integration Complexity'],
    competitiveInfo: 'Data normalization is complex and time-consuming - we\'ve done this work once for all customers'
  },

  {
    term: 'Security Compliance',
    definition: 'Adherence to security standards and regulations (SOC 2, GDPR, HIPAA) required for handling sensitive business data.',
    category: 'Technical Objections',
    tags: ['security', 'compliance', 'soc2', 'gdpr', 'enterprise-requirements'],
    salesContext: 'Enterprise objection handling - customers worry about security when using third-party APIs. Emphasize our SOC 2 compliance and security expertise.',
    usageExamples: [
      'StackOne is SOC 2 Type II certified for handling sensitive employee data',
      'GDPR compliance built into all European data handling',
      'Enterprise-grade security without the complexity of managing it yourself'
    ],
    relatedTerms: ['Enterprise Security', 'Data Protection', 'Compliance'],
    competitiveInfo: 'Security compliance is expensive and complex to achieve - we provide enterprise-grade security out of the box'
  },

  // Business Value Terms
  {
    term: 'Time to Market',
    definition: 'The time it takes to develop and launch a product or feature from conception to market availability.',
    category: 'Business Value',
    tags: ['time-to-market', 'speed', 'development', 'competitive-advantage'],
    salesContext: 'Key value proposition - unified API reduces integration development time from months to weeks, accelerating customer\'s product launches and AI agent deployments.',
    usageExamples: [
      'Reduce integration development time from 6 months to 6 weeks',
      'Launch new features faster without waiting for individual integrations',
      'Deploy AI agents with real business data in weeks instead of months'
    ],
    relatedTerms: ['Development Speed', 'Competitive Advantage', 'ROI'],
    competitiveInfo: 'Faster time to market is often the primary business driver for choosing unified APIs over direct integrations'
  },

  {
    term: 'Developer Experience',
    definition: 'The overall experience developers have when using APIs, SDKs, documentation, and tools to build integrations.',
    category: 'Business Value',
    tags: ['developer', 'experience', 'dx', 'usability', 'api-design'],
    salesContext: 'Important differentiator - emphasize our clean API design, comprehensive documentation, and responsive developer support. Happy developers drive adoption.',
    usageExamples: [
      'Developers love our consistent API patterns across all integrations',
      'Comprehensive documentation and code examples reduce integration complexity',
      'Clean REST APIs instead of complex SOAP interfaces'
    ],
    relatedTerms: ['API Design', 'Documentation', 'Developer Tools'],
    competitiveInfo: 'Superior developer experience often drives technical team preference in evaluations - developers choose tools they enjoy using'
  },

  {
    term: 'Total Cost of Ownership (TCO)',
    definition: 'The complete cost of a solution including initial development, ongoing maintenance, security compliance, and opportunity costs.',
    category: 'Business Value',
    tags: ['tco', 'total-cost', 'roi', 'hidden-costs', 'business-case'],
    salesContext: 'Critical for build vs buy decisions. Direct integrations seem cheaper upfront but TCO is 3-5x higher when including maintenance, security, and opportunity costs.',
    usageExamples: [
      'Direct Workday integration: $200K development + $50K/year maintenance',
      'StackOne approach: $30K/year with no maintenance overhead',
      'Engineering team can focus on core product instead of integration maintenance'
    ],
    relatedTerms: ['Build vs Buy', 'ROI', 'Hidden Costs', 'Opportunity Cost'],
    competitiveInfo: 'TCO analysis almost always favors unified API approach when all costs are considered'
  },

  {
    term: 'Engineering Velocity',
    definition: 'The speed at which engineering teams can deliver features and improvements to their products.',
    category: 'Business Value',
    tags: ['engineering-velocity', 'productivity', 'focus', 'core-product'],
    salesContext: 'Value proposition - by handling integrations, we free up engineering teams to focus on core product development instead of integration maintenance.',
    usageExamples: [
      'Engineering team spends time on product features instead of Workday authentication',
      'Faster feature delivery when not blocked by integration development',
      'Reduced context switching between core product and integration work'
    ],
    relatedTerms: ['Developer Productivity', 'Focus', 'Core Product Development'],
    competitiveInfo: 'Engineering velocity is often the hidden benefit that drives long-term customer satisfaction'
  }
];

export const sampleCategories = [
  'Integration',
  'HR Technology',
  'Workday', 
  'Technical',
  'Competition',
  'AI',
  'Sales Process',
  'Technical Objections',
  'Business Value'
];