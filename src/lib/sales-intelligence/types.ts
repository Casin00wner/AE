// Sales Intelligence Types

export interface CompanyProfile {
  id: string;
  name: string;
  domain: string;
  industry: string;
  size: string;
  revenue?: string;
  location: {
    city: string;
    state: string;
    country: string;
  };
  description?: string;
  founded?: number;
  website?: string;
  socialProfiles?: {
    linkedin?: string;
    twitter?: string;
  };
}

export interface TechStackProfile {
  companyId: string;
  companyName: string;
  technologies: Technology[];
  categories: TechCategory[];
  lastUpdated: Date;
}

export interface Technology {
  name: string;
  category: string;
  vendor: string;
  confidence: number; // 0-1 confidence score
  firstSeen?: Date;
  lastSeen?: Date;
  usage: 'active' | 'inactive' | 'unknown';
  integrationOpportunity?: {
    priority: 'high' | 'medium' | 'low';
    reason: string;
    stackoneRelevance: number; // 0-1 score for StackOne relevance
  };
}

export interface TechCategory {
  name: string;
  technologies: string[];
  stackoneOpportunity: boolean;
  competitiveThreats: string[];
}

export interface ContactProfile {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  title: string;
  department: string;
  seniority: 'entry' | 'mid' | 'senior' | 'executive' | 'c-level';
  decisionMaker: boolean;
  influencer: boolean;
  companyId: string;
  socialProfiles?: {
    linkedin?: string;
    twitter?: string;
  };
  recentActivity?: ContactActivity[];
}

export interface ContactActivity {
  type: 'job_change' | 'promotion' | 'post' | 'article' | 'event';
  description: string;
  date: Date;
  source: string;
  relevanceScore: number; // 0-1 score for sales relevance
}

export interface BusinessTrigger {
  id: string;
  companyId: string;
  type: TriggerType;
  title: string;
  description: string;
  date: Date;
  source: string;
  priority: 'high' | 'medium' | 'low';
  relevanceScore: number; // 0-1 score for StackOne relevance
  suggestedActions: string[];
  relatedContacts?: string[]; // Contact IDs
}

export type TriggerType = 
  | 'funding_round'
  | 'acquisition'
  | 'leadership_change'
  | 'expansion'
  | 'technology_adoption'
  | 'integration_project'
  | 'digital_transformation'
  | 'compliance_requirement'
  | 'system_migration'
  | 'api_modernization';

export interface CompetitiveInsights {
  companyId: string;
  currentVendors: CompetitorInfo[];
  vulnerabilities: CompetitiveVulnerability[];
  opportunities: CompetitiveOpportunity[];
  threatLevel: 'low' | 'medium' | 'high';
  winProbability: number; // 0-1 probability of winning
  recommendedStrategy: string;
}

export interface CompetitorInfo {
  name: string;
  category: string;
  contractValue?: string;
  renewalDate?: Date;
  satisfaction: 'high' | 'medium' | 'low' | 'unknown';
  vulnerabilities: string[];
  strengths: string[];
}

export interface CompetitiveVulnerability {
  competitor: string;
  weakness: string;
  impact: 'high' | 'medium' | 'low';
  evidence: string;
  exploitationStrategy: string;
}

export interface CompetitiveOpportunity {
  type: 'replacement' | 'expansion' | 'consolidation' | 'modernization';
  description: string;
  value: string;
  timeline: string;
  requirements: string[];
  stackoneAdvantage: string;
}

// API Response Types
export interface ZoomInfoCompanyResponse {
  id: string;
  companyName: string;
  website: string;
  industry: string;
  subIndustry: string;
  revenue: string;
  employees: string;
  city: string;
  state: string;
  country: string;
  technologies: ZoomInfoTechnology[];
}

export interface ZoomInfoTechnology {
  name: string;
  category: string;
  vendor: string;
  installDate?: string;
  confidence: number;
}

export interface CognismCompanyResponse {
  company_id: string;
  company_name: string;
  domain: string;
  industry: string;
  employee_count: number;
  revenue: string;
  location: {
    city: string;
    country: string;
  };
  technologies: CognismTechnology[];
}

export interface CognismTechnology {
  technology_name: string;
  category: string;
  confidence_score: number;
  first_seen: string;
  last_seen: string;
}

export interface ApolloCompanyResponse {
  id: string;
  name: string;
  domain: string;
  industry: string;
  annual_revenue: number;
  estimated_num_employees: number;
  city: string;
  state: string;
  country: string;
  technologies: ApolloTechnology[];
}

export interface ApolloTechnology {
  name: string;
  category: string;
  uid: string;
}

// Service Configuration
export interface SalesIntelligenceConfig {
  zoominfo?: {
    apiKey: string;
    baseUrl?: string;
  };
  cognism?: {
    apiKey: string;
    baseUrl?: string;
  };
  apollo?: {
    apiKey: string;
    baseUrl?: string;
  };
  enabledProviders: ('zoominfo' | 'cognism' | 'apollo')[];
  cacheTimeout: number; // minutes
  rateLimits: {
    zoominfo: number; // requests per minute
    cognism: number;
    apollo: number;
  };
}

export interface SalesIntelligenceError {
  provider: string;
  error: string;
  code?: string;
  retryable: boolean;
}

// Search and Filter Types
export interface CompanySearchFilters {
  industry?: string[];
  size?: string[];
  revenue?: string[];
  location?: string[];
  technologies?: string[];
}

export interface ContactSearchFilters {
  title?: string[];
  department?: string[];
  seniority?: string[];
  decisionMaker?: boolean;
}

export interface TriggerFilters {
  types?: TriggerType[];
  priority?: ('high' | 'medium' | 'low')[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  relevanceThreshold?: number;
}