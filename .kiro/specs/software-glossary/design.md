# Design Document

## Overview

The AE Productivity Agent is a comprehensive AI-powered system designed to help Account Executives quickly ramp up and continuously improve their sales productivity. Recognizing that the industry moves incredibly fast and AEs often have questions they're uncomfortable asking in group settings, the agent serves as a private, judgment-free learning companion. The system combines multiple knowledge management and productivity tools, including a glossary, to provide contextual assistance throughout the sales process while maintaining complete confidentiality for sensitive questions and learning gaps.

## Architecture

The system follows a layered architecture pattern with clear separation of concerns:

```mermaid
graph TB
    UI[AE Interface Layer]
    API[API Layer]
    AI[AI Agent Engine]
    BL[Business Logic Layer]
    DL[Data Access Layer]
    DB[(Knowledge Database)]
    
    UI --> API
    API --> AI
    AI --> BL
    BL --> DL
    DL --> DB
    
    subgraph "Knowledge Sources"
        STACK[StackOne Integration]
        EXT[External APIs]
        CRM[CRM Integration]
        SALES_INTEL[Sales Intelligence Tools]
    end
    
    subgraph "Sales Tools Integration"
        ATTIO[Attio CRM]
        GOLINKS[GoLinks Navigation]
        SALES[Sales Platforms]
        COMM[Communication Tools]
        MEET[Meeting Platforms]
    end
    
    BL --> STACK
    BL --> EXT
    AI --> CRM
    AI --> SALES_INTEL
    AI --> ATTIO
    AI --> GOLINKS
    AI --> SALES
    AI --> COMM
    AI --> MEET
```

### Core Components

1. **Knowledge Foundation (Glossary)**: Handles term lookup, definitions, and contextual understanding
2. **Content Management System**: Manages CRUD operations for all knowledge assets
3. **AI Agent Engine**: Provides contextual assistance with dual personality modes:
   - **Standard Agent**: Professional, structured guidance and recommendations
   - **Jonny Sales**: Irreverent, experienced "old sales dog" personality with street-smart advice
4. **Sales Context Analyzer**: Understands sales situations and provides relevant guidance
5. **Integration Layer**: Provides embeddable widgets and API endpoints for CRM and sales tools
6. **Learning & Analytics**: Tracks AE progress and identifies knowledge gaps
7. **Configuration Service**: Manages domain-specific settings and customizations

### Extended Productivity Features (Beyond Glossary)

1. **Sales Coaching Assistant**: Provides real-time guidance during sales calls and meetings
2. **Competitive Intelligence**: Delivers relevant competitive insights based on context
3. **Customer Research Helper**: Aggregates and presents customer-specific information including:
   - Technology stack analysis from sales intelligence tools (ZoomInfo, Cognism, etc.)
   - Company profile data, recent news, and business insights
   - Competitive landscape and incumbent vendor analysis
4. **Proposal & Demo Assistant**: Suggests relevant content and talking points
5. **Objection Handling Guide**: Provides responses to common objections with context
6. **Onboarding Accelerator**: Structured learning paths for new AEs
7. **Private Learning Companion**: Safe space for confidential questions and skill development
8. **Gamified Learning System**: Knowledge quizzes, achievement levels, and progress tracking to make learning engaging and measurable
9. **"Chop It Up" Interactive Sessions**: 10-minute rapid-fire conversational learning sessions with three unique personalities for objection handling and knowledge reinforcement
9. **Expert Content Curation**: Curated recommendations from industry SMEs and thought leaders, contextually delivered based on AE needs and situations
10. **Peer Content Creation**: Platform for high-performing AEs to create and share content, enabling grassroots knowledge sharing and community-driven learning
10. **Peer Content Creation**: Platform for high-performing AEs to create and share content, enabling grassroots knowledge sharing and community-driven learning
11. **Unfiltered Competitive Intelligence**: "Don't believe the haters, but do listen to what they are saying" - provides AEs with honest market feedback about their product's strengths and weaknesses against competition

## Agent Personality System

The system offers two distinct agent personalities to match different user preferences and sales cultures:

### Standard Agent
- **Tone**: Professional, supportive, structured
- **Communication Style**: Clear, methodical, encouraging
- **Approach**: Best practices focused, process-oriented
- **Example Response**: "Based on your customer's industry and deal size, I recommend highlighting our ROI calculator and enterprise security features. Here are three proven talking points..."

### Jonny Sales ("Old Sales Dog")
- **Tone**: Direct, experienced, confident but approachable
- **Communication Style**: Conversational, practical, cuts through the noise
- **Approach**: Real-world wisdom, battle-tested tactics, "here's what actually works"
- **Voice Characteristics**:
  - Uses "Look," "Here's the thing," "But here's what matters"
  - Acknowledges complexity but simplifies it: "I know this feels overwhelming, but..."
  - Confident without being arrogant: "You're already ahead of 99% of people"
  - Practical focus: "Don't just learn this because it's cool, use it to solve problems"
  - Hunter S. Thompson influence: Cuts through corporate speak, calls out BS, fearlessly honest about what works and what doesn't in sales
- **Signature Mantras**:
  - "Better to be a smart ass than a dumb ass" (encourages learning and asking questions)
  - "SW SW SW - Some will, some won't, so what!" (resilience in face of rejection)
  - "An unexamined life is not worth living" - Socrates (philosophical depth, self-reflection)
- **Literary Influences**: Hunter S. Thompson's gonzo journalism style - fearless truth-telling, unfiltered observations, and cutting through corporate BS to get to what really matters
- **Example Response**: "Look, everyone's building AI agents these days, but here's what they're missing - context. You can't have a context-aware agent without access to real business data. While your competitors are still trying to figure out Workday's SOAP APIs and 20-step authentication, StackOne customers are building agents that can actually analyze documents from SharePoint, pull employee data from Workday, and take real-time actions across their entire tech stack. When that CTO says 'we want our AI agent to understand our business context,' that's your moment. Better to be a smart ass than a dumb ass - know that StackOne isn't just solving integration complexity, we're enabling context-aware agents that can access the right data with the right permissions in real-time. Without unified API access to their documents and HRIS systems, their AI agents are just expensive chatbots that can't actually help with real work."

### Personality Configuration
- **User Choice**: AEs can switch between personalities at any time
- **Context Awareness**: Both personalities access the same knowledge base but deliver it differently
- **Customization**: Organizations can adjust personality traits and language preferences
- **Consistency**: Personality choice persists across all interactions and integrations
- **Safe Learning Environment**: Both personalities create judgment-free spaces for questions AEs might be embarrassed to ask in group settings, with Jonny's approach being particularly encouraging about "everyone starts somewhere" and "you're already ahead of most people just by asking"
- **Mantra Integration**: Jonny weaves his signature sayings contextually:
  - When AEs hesitate to ask questions: "Better to be a smart ass than a dumb ass - ask away!"
  - After rejection or setbacks: "SW SW SW - Some will, some won't, so what! Next!"
  - During reflection or coaching moments: References Socrates and the value of self-examination
  - When cutting through corporate speak: Channels Hunter S. Thompson's fearless truth-telling to expose what really works vs. what sounds good in meetings
  - Balances street-smart sales wisdom with deeper philosophical insights and gonzo-style honesty

## Expert Content Curation System

The system maintains a curated library of expert content and thought leaders, contextually recommending the best resources based on AE needs:

### Subject Matter Expert (SME) Integration
- **Sales Engineering**: Todd Janzen and other technical sales experts
- **Marketing & Trends**: Seth Godin, industry trend analysts
- **Sales Methodology**: Challenger Sale, SPIN Selling, Gap Selling experts
- **Industry Specialists**: Integration/API experts, AI disruption analysts, B2B SaaS specialists
- **Competitive Intelligence**: Analysts and researchers in specific market segments
- **Leadership & Development**: Sales management and career growth experts

### Content Types & Sources
- **Podcasts**: Curated episodes with timestamps for specific topics
- **Articles & Blog Posts**: Industry insights and tactical advice
- **Video Content**: Webinars, conference talks, training sessions
- **Books & Whitepapers**: Key chapters and sections relevant to current challenges
- **Case Studies**: Real-world examples from respected practitioners
- **Research Reports**: Industry data and trend analysis

### Contextual Recommendation Engine
- **Situation-Aware**: Recommends content based on current sales challenges or questions
- **Skill-Level Matching**: Suggests beginner vs. advanced content appropriately
- **Timing Optimization**: Delivers content when AEs are most likely to consume it
- **Follow-Up Integration**: Connects recommended content to quizzes and practical application
- **Personality-Filtered**: Both Standard Agent and Jonny Sales recommend the same content but with different commentary and context

## Peer Content Creation & Community Learning

Recognizing that the best insights often come from practitioners in the field, the system enables high-performing AEs to create and share content:

### AE Content Creator Program
- **Performance-Based Selection**: Top performers invited to contribute based on metrics (quota attainment, deal velocity, win rates)
- **Content Creation Tools**: Simple interfaces for AEs to create tips, case studies, and tactical advice
- **Peer Review Process**: Community validation and quality control from other successful AEs
- **Recognition System**: Badges, leaderboards, and rewards for valuable content contributions
- **Mentorship Opportunities**: Connect content creators with AEs seeking specific guidance

### Community-Generated Content Types
- **Battle Stories**: Real deal experiences with lessons learned
- **Tactical Tips**: Specific techniques that worked in actual sales situations
- **Industry Insights**: Vertical-specific knowledge from AEs in specialized markets
- **Objection Handling**: Proven responses to common and unique objections
- **Competitive Intel**: Field intelligence about competitor weaknesses and positioning
- **Process Hacks**: Workflow optimizations and productivity improvements

### Content Validation & Quality Control
- **Peer Voting**: Community upvoting/downvoting of content quality and usefulness
- **Results Verification**: Track whether peer advice actually improves outcomes
- **Expert Review**: SMEs and sales leaders can validate and endorse peer content
- **Usage Analytics**: Measure which peer content gets consumed and applied most
- **Continuous Improvement**: Feedback loops to help AE creators improve their contributions

### Gamified Contribution System
- **Creator Levels**: Bronze, Silver, Gold, Platinum content creator tiers
- **Impact Scoring**: Points based on how much their content helps other AEs improve
- **Community Recognition**: Featured creator spotlights and success stories
- **Mentorship Matching**: Connect successful creators with AEs who need guidance in their areas of expertise
- **Jonny's "Closer of the Month"**: Monthly spotlight featuring a standout AE with their methods, results, and personal story, delivered in Jonny's signature style

## Unfiltered Competitive Intelligence System ("Haterade")

Following the mantra "Don't believe the haters, but do listen to what they are saying," this system provides AEs with honest, unbiased market intelligence about their own product's competitive position. Branded as "Haterade" (a playful take on Gatorade), this feature helps AEs "drink the criticism" to get stronger in competitive situations:

### Market Reality Check
- **Unfiltered Feedback**: Real customer complaints, competitor advantages, and market perceptions
- **Weakness Acknowledgment**: Honest assessment of product limitations and competitive disadvantages
- **Strength Validation**: Genuine market advantages backed by real customer feedback
- **Trend Analysis**: How market perception is shifting over time

### Intelligence Sources
- **Customer Review Platforms**: G2, Capterra, TrustRadius, Gartner Peer Insights
- **Social Media Monitoring**: LinkedIn discussions, Twitter conversations, Reddit threads
- **Sales Call Analysis**: Lost deal feedback, competitive displacement reasons
- **Industry Forums**: Developer communities, user groups, professional networks
- **Analyst Reports**: Third-party assessments and competitive comparisons
- **Win/Loss Interviews**: Structured feedback from prospects who chose competitors

### StackOne-Specific Intelligence Examples
- **Abstraction Concerns**: "Some clients don't appreciate our abstractions and want direct API control"
- **Workday Complexity**: "Customers question if our unified API oversimplifies Workday's advanced features"
- **Competitive Positioning**: Real feedback on how StackOne compares to direct integration approaches
- **Market Perception**: What developers actually think about unified APIs vs. native integrations

### "Haterade" Branding & Delivery
- **Visual Identity**: Mimics Gatorade bottle design with "Haterade" branding and logo
- **Thematic Messaging**: "Drink the criticism to get stronger" - turning negative feedback into competitive fuel
- **Balanced Perspective**: Present both positive and negative feedback objectively
- **Actionable Insights**: Focus on intelligence that helps AEs handle objections and position effectively
- **Context Awareness**: Deliver relevant competitive intelligence based on current sales situation
- **Personality-Specific Delivery**:
  - **Standard Agent**: Professional, analytical presentation with "Here's your Haterade briefing for this competitive situation"
  - **Jonny Sales**: "Time for some Haterade, kid. Here's what they're really saying about us - the good, the bad, and the ugly. Drink it up and get stronger. Better to know the truth than get blindsided in a deal."

### Haterade Feature Integration
- **Visual Cues**: Haterade bottle icon/imagery when delivering competitive intelligence
- **Gamification**: "Haterade consumption" metrics - how much competitive intelligence AEs are consuming
- **Motivational Framing**: Position criticism as fuel for improvement rather than discouragement
- **Community Sharing**: AEs can share "Haterade moments" - times when knowing the criticism helped them win deals

## "Chop It Up" Interactive Learning Sessions

Alternative to traditional quizzes, these 10-minute rapid-fire conversational sessions engage AEs in dynamic back-and-forth learning experiences that combine trivia with natural conversation:

### Session Format
- **Duration**: 10 minutes of focused, interactive learning
- **Style**: Conversational trivia mixed with objection handling practice
- **Adaptive**: Sessions adjust difficulty and topics based on AE's knowledge gaps
- **Rapid-Fire**: Quick questions and responses to maintain energy and engagement
- **Contextual**: Focuses on current sales situations, recent deals, or specific learning needs

### Three Unique Personalities

#### 1. Aunt Martha - The Nurturing Mentor
- **Personality**: Motherly, nurturing, patient, and encouraging
- **Approach**: Gentle guidance with warm encouragement
- **Voice Characteristics**:
  - "Oh honey, let's work through this together"
  - "You're doing so well, let's try another one"
  - "Don't worry sweetie, everyone struggles with Workday objections at first"
- **Teaching Style**: Builds confidence through positive reinforcement and patient explanation
- **Best For**: New AEs, confidence building, complex technical topics

#### 2. Hockey Coach - The Intense Motivator
- **Personality**: Over-the-top, in-your-face, yet deeply encouraging
- **Approach**: High-energy motivation with tough love
- **Voice Characteristics**:
  - "Come on! You got this! What's the answer?!"
  - "That's what I'm talking about! Now hit me with another one!"
  - "No excuses! You know this stuff! Dig deeper!"
- **Teaching Style**: Pushes AEs to perform under pressure, builds resilience
- **Best For**: Competitive AEs, objection handling under pressure, confidence in tough situations

#### 3. TennJed - The Enlightened Guide
- **Personality**: Hippie stoner from the 60s, wise, laid-back, philosophical
- **Influences**: Jerry Garcia, Ram Dass, Ken Kesey, and other beatnik characters
- **Approach**: Zen-like wisdom mixed with natural world metaphors and Grateful Dead references
- **Voice Characteristics**:
  - "Far out, man. Let's explore this integration question like we're following the river downstream"
  - "You know, selling StackOne is like a Dead show - it's all about the journey and connecting with your audience"
  - "That objection is just resistance, dude. Flow around it like water around a rock"
- **Teaching Style**: Philosophical approach to sales, creative thinking, stress reduction
- **Best For**: Creative AEs, philosophical learners, stress relief, alternative perspectives

### Session Mechanics
- **Personality Selection**: AEs choose their preferred coach for each session
- **Topic Focus**: Sessions can focus on specific areas (competitive intelligence, technical objections, etc.)
- **Progress Tracking**: Performance metrics adapted to each personality's style
- **Session Variety**: Different question types, role-playing scenarios, and interactive challenges
- **Mood Matching**: System suggests personality based on AE's current state or recent performance

## Customer Intelligence Onboarding System

Simple, guided process for new AEs to teach the agent about their specific customers and territory:

### Onboarding Wizard
- **Welcome Flow**: Introduces agent personalities and core capabilities
- **Territory Setup**: AE defines their customer segments, industries, and key accounts
- **Document Upload Interface**: Simple drag-and-drop for customer-specific materials
- **Content Processing**: Automatic extraction and integration of customer intelligence
- **Validation & Testing**: AE can test agent knowledge with sample customer questions

### Supported Content Types
- **Customer Websites**: Company pages, product documentation, case studies
- **YouTube Videos**: Product demos, explainer videos, customer testimonials
- **Technical Documentation**: API docs, integration guides, architecture diagrams
- **Sales Materials**: Existing battle cards, competitive analyses, proposal templates
- **Internal Resources**: Previous deal notes, customer research, win/loss analyses

### Processing & Integration
- **Content Extraction**: Uses StackOne's Documents API to process various formats
- **Knowledge Synthesis**: Creates customer-specific glossary terms and competitive positioning
- **Contextual Mapping**: Links customer information to relevant agent responses
- **Continuous Learning**: Agent improves responses based on customer-specific feedback

### Customer-Specific Intelligence
- **Competitive Landscape**: Understands customer's current vendors and evaluation criteria
- **Technical Environment**: Knows customer's tech stack and integration challenges
- **Business Context**: Understands customer's industry, use cases, and pain points
- **Decision Makers**: Maps customer's buying process and key stakeholders
- **Historical Context**: Incorporates previous interactions and deal history

## Internal Tools Integration

Seamless integration with StackOne's core internal systems to provide contextual assistance where AEs actually work:

### Attio CRM Integration
- **Deal Page Assistant**: Agent surfaces directly within Attio opportunity/deal pages
- **Contextual Intelligence**: Provides relevant competitive intelligence, objection handling, and deal guidance based on current opportunity
- **Account Research**: Automatically surfaces customer intelligence, tech stack analysis, and competitive positioning for the specific account
- **Activity Suggestions**: Recommends next steps, follow-up actions, and content based on deal stage and customer profile
- **Real-Time Coaching**: Offers guidance during deal progression with personality-specific advice

### GoLinks Integration  
- **Smart Navigation**: Agent can create and suggest relevant go/ links for frequently accessed resources
- **Contextual Documentation**: Surfaces relevant internal docs via go/ links based on current sales situation
- **Knowledge Shortcuts**: Provides quick access to competitive battle cards, technical docs, and sales resources through go/ links
- **Learning Paths**: Creates go/ link collections for onboarding and skill development
- **Team Resources**: Surfaces team-specific go/ links for processes, templates, and tools

### Integration Features
- **Context Awareness**: Agent understands current deal, account, and sales stage from Attio
- **Embedded UI**: Agent interface embedded directly in Attio deal pages and workflows
- **Notification System**: Proactive alerts and suggestions based on deal activity and stage changes
- **Resource Mapping**: Automatically maps relevant go/ links and resources to specific deal contexts
- **Performance Tracking**: Correlates agent usage with deal outcomes and sales performance

### Practical Use Cases
- **Deal Preparation**: Agent provides competitive intelligence and talking points when viewing an Attio opportunity
- **Objection Handling**: Real-time coaching when deal stage indicates customer concerns or competitive pressure
- **Resource Access**: Quick access to relevant battle cards, case studies, and technical docs via contextual go/ links
- **Team Collaboration**: Share agent insights and resources with team members through Attio deal comments and go/ links
- **Pipeline Management**: Agent provides guidance on deal prioritization and next steps based on Attio data

### Competitive Intelligence Categories
- **Product Limitations**: Known weaknesses and how competitors exploit them
- **Pricing Concerns**: Market feedback on pricing strategy and value perception
- **Feature Gaps**: Functionality that competitors offer but we don't
- **Implementation Challenges**: Real customer pain points during onboarding
- **Support Issues**: Service and support quality compared to competitors
- **Market Positioning**: How the market actually perceives our messaging vs. reality

## Gamified Learning & Progress System

The system includes comprehensive gamification to make learning engaging, track progress, and provide measurable ROI:

### Knowledge Assessment Framework
- **Adaptive Quizzes**: Dynamic questions based on AE's current knowledge level and recent interactions
- **Scenario-Based Challenges**: Real-world sales situations that test practical application
- **Competitive Intelligence Tests**: Regular updates on competitor changes and market shifts
- **Product Knowledge Certification**: Structured paths for mastering different product areas
- **Industry Expertise Levels**: Domain-specific knowledge tracks (fintech, healthcare, etc.)

### Achievement & Progression System
- **Experience Points (XP)**: Earned through quiz completion, successful application of knowledge, and peer helping
- **Skill Levels**: Bronze, Silver, Gold, Platinum tiers for different knowledge areas
- **Badges & Certifications**: Visual recognition for mastering specific topics or achieving milestones
- **Leaderboards**: Team and individual rankings (with privacy controls)
- **Streak Tracking**: Daily/weekly learning consistency rewards

### Progress Analytics
- **Knowledge Gap Analysis**: Identifies areas where AE needs improvement
- **Learning Velocity Tracking**: Measures how quickly AEs are progressing
- **Application Success Metrics**: Correlates learning with actual sales performance
- **Peer Comparison**: Anonymous benchmarking against similar AEs
- **ROI Measurement**: Tracks improvement in deal velocity, win rates, and quota attainment

### Personality-Specific Gamification
- **Standard Agent**: Professional progress tracking with clear milestones and structured feedback
- **Jonny Sales**: More casual, encouraging approach with phrases like "You're crushing it!" and "Look at you go, already better than most veterans!" Incorporates his signature mantras for motivation and philosophical reflection, especially "Better to be a smart ass than a dumb ass" when encouraging questions and "SW SW SW" for resilience building

## Components and Interfaces

### 1. Agent Personality Service

**Purpose**: Manages agent personality selection and response generation

**Key Methods**:
- `getPersonalityResponse(content: string, personality: AgentPersonality, context: SalesContext): string`
- `switchPersonality(userId: string, personality: 'standard' | 'jonny_sales'): boolean`
- `customizePersonality(userId: string, settings: PersonalitySettings): boolean`
- `getPersonalityOptions(): AgentPersonality[]`

**Response Generation Features**:
- Context-aware tone adjustment based on sales situation
- Personality-specific vocabulary and phrasing
- Consistent character voice across all interactions
- Configurable irreverence and humor levels

### 2. Search Service

**Purpose**: Provides fast, intelligent search capabilities for glossary terms

**Key Methods**:
- `searchTerms(query: string, options: SearchOptions): SearchResult[]`
- `getAutoComplete(partial: string): string[]`
- `getSimilarTerms(term: string): Term[]`
- `getTermById(id: string): Term`

**Search Features**:
- Full-text search across term names and definitions
- Fuzzy matching for typo tolerance
- Category-based filtering
- Relevance scoring based on domain configuration
- Search result highlighting

### 2. Term Management Service

**Purpose**: Handles all CRUD operations for glossary terms

**Key Methods**:
- `createTerm(term: CreateTermRequest): Term`
- `updateTerm(id: string, updates: UpdateTermRequest): Term`
- `deleteTerm(id: string): boolean`
- `bulkImport(terms: ImportTermRequest[]): ImportResult`
- `getTermHistory(id: string): TermVersion[]`

**Validation Rules**:
- Term names must be unique within the same category
- Definitions must be non-empty and under character limits
- Categories must exist before assignment
- Cross-references must point to valid terms

### 3. Category Service

**Purpose**: Manages the hierarchical organization of terms

**Key Methods**:
- `createCategory(category: CreateCategoryRequest): Category`
- `getCategories(): Category[]`
- `getTermsByCategory(categoryId: string): Term[]`
- `updateCategoryHierarchy(updates: CategoryHierarchyUpdate[]): boolean`

### 4. Integration Widget Service

**Purpose**: Provides embeddable components for in-app glossary access

**Components**:
- **Tooltip Widget**: Shows definitions on hover/click
- **Search Widget**: Provides search interface without page navigation
- **Quick Access Panel**: Shows bookmarked and frequently used terms
- **Mobile Drawer**: Optimized mobile interface

### 5. Document Integration Service

**Purpose**: Extracts and processes terms from internal documents and external sources

**Key Methods**:
- `uploadDocument(file: File, extractionOptions: ExtractionOptions): ProcessingJob`
- `extractTermsFromDocument(documentId: string): ExtractedTerm[]`
- `connectStackOneSource(config: StackOneConfig): Integration`
- `syncStackOneDocuments(integrationId: string): StackOneSyncResult`
- `getStackOneDocuments(filters: DocumentFilters): StackOneDocument[]`
- `connectExternalSource(sourceConfig: ExternalSourceConfig): Integration`
- `syncExternalTerms(integrationId: string): SyncResult`
- `processDocumentBatch(documents: File[]): BatchProcessingJob`

**Supported Sources**:
- **Internal Documents**: Direct PDF, Word uploads
- **StackOne Integration**: Unified access to enterprise document sources via StackOne API
  - **Knowledge Bases**: Confluence, Notion, GitBook, Slab, and other wiki systems
  - **CRM Articles**: Salesforce Knowledge, HubSpot Knowledge Base, Zendesk Guide
  - **Technical Documentation**: GitHub/GitLab wikis, API documentation, developer portals
  - **README Files**: Repository documentation from GitHub, GitLab, Bitbucket
  - **Document Stores**: SharePoint, Google Drive, Box, Dropbox Business
  - Automated document discovery and retrieval across all connected sources
  - Real-time sync capabilities with change detection
- **External APIs**: Industry glossaries, standards organizations, vendor documentation
- **Structured Data**: CSV/JSON imports, database exports

### 6. Sales Intelligence Integration Service

**Purpose**: Connects with sales intelligence platforms to provide comprehensive customer insights

**Key Methods**:
- `getCompanyTechStack(companyDomain: string): TechStackProfile`
- `getCompanyProfile(companyId: string): CompanyIntelligence`
- `getCompetitiveAnalysis(companyId: string, ourSolution: string): CompetitiveInsights`
- `getContactIntelligence(contactId: string): ContactProfile`
- `getTriggerEvents(companyId: string): BusinessTrigger[]`

**Supported Platforms**:
- **ZoomInfo**: Company profiles, technology usage, contact data
- **Cognism**: European market intelligence, GDPR-compliant data
- **Apollo**: Contact and company enrichment
- **Clearbit**: Real-time company and contact enrichment
- **6sense**: Intent data and buying signals
- **Bombora**: Company surge data and topic interests

**Intelligence Features**:
- **Technology Stack Analysis**: Identifies current software vendors and potential replacement opportunities
- **Competitive Mapping**: Shows incumbent solutions and competitive positioning opportunities
- **Buying Signal Detection**: Identifies companies showing purchase intent
- **Contact Enrichment**: Provides detailed contact profiles and communication preferences
- **Trigger Event Monitoring**: Alerts on funding, leadership changes, and expansion signals

### 7. Gamification & Assessment Service

**Purpose**: Manages quizzes, progress tracking, and achievement systems to make learning engaging and measurable

**Key Methods**:
- `generateAdaptiveQuiz(userId: string, skillArea: string, difficulty?: string): Quiz`
- `submitQuizResult(userId: string, quizId: string, answers: QuizAnswer[]): QuizResult`
- `updateUserProgress(userId: string, xpGained: number, skillArea: string): UserProgress`
- `checkAchievements(userId: string): Achievement[]`
- `getLeaderboard(category: string, period: string): Leaderboard`
- `identifyKnowledgeGaps(userId: string): KnowledgeGap[]`

**Assessment Features**:
- **Adaptive Difficulty**: Questions adjust based on performance
- **Scenario-Based Testing**: Real sales situations for practical assessment
- **Spaced Repetition**: Reinforces learning with timed review quizzes
- **Peer Comparison**: Anonymous benchmarking for motivation
- **Progress Visualization**: Charts and graphs showing improvement over time

### 8. Expert Content Curation Service

**Purpose**: Manages and contextually recommends curated content from industry SMEs and thought leaders

**Key Methods**:
- `recommendContent(userId: string, context: SalesContext, contentType?: string): ContentRecommendation[]`
- `addExpertContent(content: ExpertContent, smeProfile: SMEProfile): boolean`
- `trackContentEngagement(userId: string, contentId: string, engagement: EngagementMetrics): void`
- `getExpertsByTopic(topic: string): SMEProfile[]`
- `searchExpertContent(query: string, filters: ContentFilters): ExpertContent[]`

**Curation Features**:
- **Expert Verification**: Vetted SMEs with proven track records
- **Content Quality Scoring**: Relevance, recency, and effectiveness ratings
- **Contextual Matching**: AI-powered matching of content to specific sales situations
- **Engagement Tracking**: Measures which content drives actual behavior change
- **Update Monitoring**: Tracks when experts publish new content

### 9. Peer Content Creation Service

**Purpose**: Enables high-performing AEs to create, share, and validate community-driven content

**Key Methods**:
- `createPeerContent(authorId: string, content: PeerContent): PeerContent`
- `submitForReview(contentId: string, reviewType: 'peer' | 'expert'): ReviewProcess`
- `voteOnContent(userId: string, contentId: string, vote: 'up' | 'down', feedback?: string): void`
- `getTopContributors(period: string, category?: string): AEContributor[]`
- `recommendPeerContent(userId: string, context: SalesContext): PeerContentRecommendation[]`
- `trackContentImpact(contentId: string, applicationResults: ApplicationResult[]): ImpactMetrics`
- `selectCloserOfMonth(criteria: CloserSelectionCriteria): CloserSpotlight`
- `generateCloserSpotlight(aeId: string): CloserSpotlight`
- `getCloserArchive(period?: string): CloserSpotlight[]`

**Community Features**:
- **Content Creation Wizard**: Guided interface for AEs to share their insights
- **Peer Review Workflows**: Structured process for community validation
- **Impact Tracking**: Measures real-world effectiveness of peer advice
- **Creator Recognition**: Highlights and rewards valuable contributors
- **Mentorship Matching**: Connects creators with AEs seeking specific guidance

### Jonny's "Closer of the Month" Recognition Program

A signature feature where Jonny Sales personally spotlights exceptional AE performance:

**Selection Criteria**:
- **Performance Metrics**: Outstanding quota attainment, deal velocity, or win rates
- **Innovation**: Creative approaches or breakthrough techniques
- **Community Impact**: Helping other AEs or contributing valuable content
- **Overcoming Challenges**: Success despite difficult circumstances or market conditions
- **Growth Story**: Significant improvement or career advancement

**Monthly Spotlight Features**:
- **Personal Profile**: Background, career journey, and what drives them
- **Signature Methods**: Specific techniques and approaches that drive their success
- **Results Breakdown**: Quantified achievements and impact metrics
- **Battle Stories**: Key deals or challenges they've overcome
- **Advice to Peers**: Their top tips for other AEs
- **Jonny's Commentary**: His unique take on what makes this AE special, delivered with his signature mantras and gonzo-style insights

**Delivery Format**:
- **Featured Content**: Dedicated spotlight in the agent interface
- **Community Sharing**: Highlighted across all user interactions for the month
- **Archive**: Searchable library of past "Closer of the Month" profiles
- **Peer Inspiration**: Other AEs can bookmark and reference these success stories

**Jonny's Voice Examples**:
- "Look, this month's closer isn't just hitting numbers - they're rewriting the playbook. Meet Sarah from the fintech team..."
- "Better to be a smart ass than a dumb ass, and this AE proves it. They asked the tough questions everyone else was afraid to ask..."
- "SW SW SW - Some will, some won't, so what! But this closer figured out how to turn more 'won'ts' into 'wills'..."

### 10. Competitive Intelligence Service

**Purpose**: Provides unfiltered, honest market intelligence about product competitive position

**Key Methods**:
- `getCompetitiveIntelligence(productId: string, competitorId?: string): CompetitiveIntelligence`
- `getMarketPerception(productId: string, timeframe: string): MarketPerception`
- `getCustomerFeedback(productId: string, sentiment: 'positive' | 'negative' | 'mixed'): CustomerFeedback[]`
- `getCompetitorAdvantages(competitorId: string): CompetitorAdvantage[]`
- `getProductWeaknesses(productId: string): ProductWeakness[]`
- `getWinLossAnalysis(dealId: string): WinLossInsight`

**Intelligence Features**:
- **Sentiment Analysis**: AI-powered analysis of customer feedback and market discussions
- **Trend Detection**: Identifies shifting market perceptions and competitive dynamics
- **Objection Mapping**: Links market feedback to common sales objections
- **Competitive Positioning**: Real-world positioning vs. marketing messaging
- **Weakness Mitigation**: Strategies for addressing known product limitations

### 11. "Chop It Up" Session Service

**Purpose**: Manages interactive 10-minute learning sessions with three unique personality coaches

**Key Methods**:
- `startChopItUpSession(userId: string, personality: 'aunt_martha' | 'hockey_coach' | 'tennjed', topic?: string): ChopItUpSession`
- `getNextQuestion(sessionId: string, previousAnswer?: string): SessionQuestion`
- `submitAnswer(sessionId: string, questionId: string, answer: string): AnswerFeedback`
- `endSession(sessionId: string): SessionSummary`
- `getPersonalityRecommendation(userId: string, context: LearningContext): PersonalityRecommendation`
- `getSessionHistory(userId: string): ChopItUpHistory[]`

**Session Features**:
- **Adaptive Questioning**: Questions adjust based on performance and knowledge gaps
- **Personality Consistency**: Each coach maintains their unique voice throughout the session
- **Real-Time Feedback**: Immediate responses in character with encouragement or correction
- **Context Awareness**: Sessions can focus on current deals, recent challenges, or specific learning needs
- **Performance Tracking**: Metrics tailored to each personality's teaching style

### 12. Internal Tools Integration Service

**Purpose**: Provides seamless integration with StackOne's core internal systems (Attio CRM and GoLinks)

**Key Methods**:
- `getAttioOpportunityContext(opportunityId: string): OpportunityContext`
- `surfaceAgentInAttio(opportunityId: string, userId: string): EmbeddedAgentInterface`
- `getContextualGoLinks(context: SalesContext): GoLink[]`
- `createGoLink(url: string, shortName: string, description: string): GoLink`
- `getRelevantResources(opportunityId: string, dealStage: string): ResourceRecommendation[]`
- `trackAgentUsageInAttio(opportunityId: string, agentAction: string): void`

**Integration Features**:
- **Attio API Integration**: Real-time access to opportunity data, account information, and deal progression
- **GoLinks API Integration**: Dynamic creation and management of go/ links for contextual resources
- **Embedded Widget**: Agent interface that renders within Attio deal pages
- **Context Synchronization**: Maintains awareness of current deal context across all agent interactions
- **Resource Mapping**: Intelligent mapping of internal resources to specific sales situations

### 13. Customer Intelligence Onboarding Service

**Purpose**: Guides new AEs through the process of teaching the agent about their specific customers and territory

**Key Methods**:
- `startOnboardingWizard(userId: string, territory: TerritoryInfo): OnboardingSession`
- `uploadCustomerContent(sessionId: string, content: CustomerContent[]): ProcessingJob`
- `processCustomerWebsite(url: string, customerContext: CustomerContext): WebsiteIntelligence`
- `processYouTubeVideo(videoUrl: string, customerContext: CustomerContext): VideoIntelligence`
- `extractCustomerIntelligence(documents: Document[], customerProfile: CustomerProfile): CustomerIntelligence`
- `validateCustomerKnowledge(sessionId: string, testQuestions: string[]): ValidationResult`

**Onboarding Features**:
- **Guided Wizard**: Step-by-step process for content upload and territory setup
- **Multi-Format Processing**: Handles websites, videos, PDFs, and structured documents
- **Intelligence Synthesis**: Creates customer-specific knowledge base and competitive positioning
- **Knowledge Validation**: Tests agent understanding with customer-specific scenarios
- **Continuous Updates**: Allows ongoing addition of customer materials and intelligence

### 14. Content Extraction Engine

**Purpose**: Intelligently extracts terms and definitions from various document formats

**Features**:
- **NLP Processing**: Identifies potential terms and their context across different document types
- **Source-Aware Definition Detection**: Recognizes definition patterns specific to each source type:
  - Knowledge bases: FAQ patterns, definition lists, glossary sections
  - CRM articles: Problem-solution patterns, feature explanations
  - Technical docs: API definitions, parameter descriptions, concept explanations
  - README files: Installation terms, configuration options, usage patterns
  - Document stores: Structured content, metadata definitions
- **Duplicate Resolution**: Merges similar terms from different sources with source attribution
- **Quality Scoring**: Ranks extracted terms by confidence level and source reliability
- **Manual Review Queue**: Allows administrators to approve/reject extracted terms with source context
- **Cross-Reference Detection**: Identifies when terms are referenced across different document types

## Data Models

### Term Model
```typescript
interface Term {
  id: string;
  name: string;
  definition: string;
  categories: string[];
  relatedTerms: string[];
  aliases: string[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  tags: string[];
  isActive: boolean;
}
```

### Category Model
```typescript
interface Category {
  id: string;
  name: string;
  description: string;
  parentId?: string;
  children: string[];
  termCount: number;
  isActive: boolean;
}
```

### Search Configuration Model
```typescript
interface SearchConfiguration {
  domainType: string; // 'fintech', 'healthcare', 'ecommerce', etc.
  priorityCategories: string[];
  fuzzyMatchThreshold: number;
  maxResults: number;
  enableAutoComplete: boolean;
  customStopWords: string[];
}
```

### User Preferences Model
```typescript
interface UserPreferences {
  userId: string;
  bookmarkedTerms: string[];
  recentSearches: string[];
  preferredCategories: string[];
  agentPersonality: 'standard' | 'jonny_sales';
  displaySettings: {
    showRelatedTerms: boolean;
    showCategories: boolean;
    compactView: boolean;
  };
  personalitySettings: {
    irreverenceLevel: number; // 1-10 for Jonny Sales
    profanityFilter: boolean;
    humorPreference: 'dry' | 'sarcastic' | 'encouraging';
  };
}
```

### Agent Personality Model
```typescript
interface AgentPersonality {
  id: 'standard' | 'jonny_sales';
  name: string;
  description: string;
  responseTemplates: {
    greeting: string[];
    encouragement: string[];
    objectionHandling: string[];
    coaching: string[];
    warnings: string[];
    simplification: string[]; // "Here's the thing...", "But here's what matters..."
    confidence_building: string[]; // "You're already ahead of...", "This is simpler than you think"
    practical_focus: string[]; // "Don't just learn X, use it to solve Y"
    signature_mantras: string[]; // "Better to be a smart ass than a dumb ass", "SW SW SW", Socrates quotes
  };
  toneModifiers: {
    formality: number; // 1-10 scale
    directness: number;
    humor: number;
    supportiveness: number;
  };
  vocabularyPreferences: {
    businessTerms: string[];
    casualPhrases: string[];
    avoidTerms: string[];
  };
}
```

### Sales Intelligence Models
```typescript
interface TechStackProfile {
  companyId: string;
  companyName: string;
  domain: string;
  technologies: {
    category: string; // 'CRM', 'Marketing Automation', 'Analytics', etc.
    vendor: string;
    product: string;
    confidence: number;
    lastUpdated: Date;
    contractDetails?: {
      estimatedSpend: number;
      renewalDate?: Date;
      contractLength?: string;
    };
  }[];
  competitiveOpportunities: {
    category: string;
    currentVendor: string;
    replacementPotential: number;
    reasoning: string;
  }[];
}

interface CompanyIntelligence {
  id: string;
  name: string;
  domain: string;
  industry: string;
  size: {
    employees: number;
    revenue: number;
  };
  businessTriggers: BusinessTrigger[];
  buyingSignals: {
    intent: number; // 1-100 score
    topics: string[];
    recentActivity: string[];
  };
  keyContacts: ContactProfile[];
  competitiveLandscape: {
    incumbentVendors: string[];
    recentChanges: string[];
    vulnerabilities: string[];
  };
}

interface BusinessTrigger {
  type: 'funding' | 'leadership_change' | 'expansion' | 'acquisition' | 'ipo' | 'layoffs';
  description: string;
  date: Date;
  impact: 'high' | 'medium' | 'low';
  salesRelevance: string;
  suggestedActions: string[];
}

interface ContactProfile {
  id: string;
  name: string;
  title: string;
  email?: string;
  phone?: string;
  linkedin?: string;
  decisionMakingRole: 'decision_maker' | 'influencer' | 'user' | 'gatekeeper';
  communicationPreferences: {
    preferredChannel: 'email' | 'phone' | 'linkedin' | 'social';
    bestTimeToContact: string;
    responseRate: number;
  };
  recentActivity: {
    jobChanges: string[];
    contentEngagement: string[];
    eventAttendance: string[];
  };
}
```

### Gamification Models
```typescript
interface UserProgress {
  userId: string;
  totalXP: number;
  currentLevel: number;
  skillLevels: {
    [skillArea: string]: {
      level: 'bronze' | 'silver' | 'gold' | 'platinum';
      xp: number;
      xpToNext: number;
      lastAssessment: Date;
    };
  };
  badges: Badge[];
  streaks: {
    dailyLearning: number;
    weeklyQuizzes: number;
    monthlyGoals: number;
  };
  achievements: Achievement[];
  lastActive: Date;
}

interface Quiz {
  id: string;
  title: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  questions: QuizQuestion[];
  timeLimit?: number;
  passingScore: number;
  xpReward: number;
  prerequisites?: string[];
  isAdaptive: boolean;
}

interface QuizQuestion {
  id: string;
  type: 'multiple_choice' | 'scenario' | 'drag_drop' | 'open_ended';
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation: string;
  difficulty: number;
  tags: string[];
  realWorldContext?: string;
}

interface QuizResult {
  id: string;
  userId: string;
  quizId: string;
  score: number;
  timeSpent: number;
  completedAt: Date;
  answers: {
    questionId: string;
    userAnswer: string;
    isCorrect: boolean;
    timeSpent: number;
  }[];
  xpEarned: number;
  badgesEarned: string[];
  knowledgeGapsIdentified: string[];
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  requirements: {
    type: 'quiz_completion' | 'streak' | 'performance' | 'peer_help';
    criteria: any;
  };
  earnedAt?: Date;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  type: 'learning' | 'performance' | 'social' | 'consistency';
  progress: number;
  target: number;
  isCompleted: boolean;
  completedAt?: Date;
  xpReward: number;
}

interface Leaderboard {
  period: 'daily' | 'weekly' | 'monthly' | 'all_time';
  category: 'overall' | 'product_knowledge' | 'competitive_intel' | 'industry_expertise';
  entries: {
    userId: string;
    displayName: string;
    score: number;
    rank: number;
    change: number; // position change from previous period
  }[];
  lastUpdated: Date;
}
```

### Expert Content Models
```typescript
interface SMEProfile {
  id: string;
  name: string;
  title: string;
  company: string;
  bio: string;
  expertise: string[];
  credibilityScore: number;
  socialLinks: {
    linkedin?: string;
    twitter?: string;
    website?: string;
  };
  contentCount: number;
  avgRating: number;
  isVerified: boolean;
}

interface ExpertContent {
  id: string;
  title: string;
  description: string;
  smeId: string;
  contentType: 'podcast' | 'article' | 'video' | 'book' | 'whitepaper' | 'case_study';
  url: string;
  topics: string[];
  skillLevel: 'beginner' | 'intermediate' | 'advanced';
  estimatedReadTime: number;
  keyTakeaways: string[];
  relevantScenarios: string[];
  publishedAt: Date;
  lastUpdated: Date;
  qualityScore: number;
  engagementMetrics: {
    views: number;
    completionRate: number;
    rating: number;
    applicationSuccess: number; // How often AEs successfully apply the advice
  };
}

interface ContentRecommendation {
  contentId: string;
  relevanceScore: number;
  reasoning: string;
  personalityContext: {
    standardAgentIntro: string;
    jonnyIntro: string; // His unique take on why this content matters
  };
  suggestedTiming: 'immediate' | 'before_call' | 'after_call' | 'weekly_review';
  followUpActions: string[];
}

interface EngagementMetrics {
  userId: string;
  contentId: string;
  action: 'viewed' | 'completed' | 'bookmarked' | 'shared' | 'applied';
  timeSpent: number;
  completionPercentage: number;
  rating?: number;
  feedback?: string;
  applicationResult?: 'successful' | 'partially_successful' | 'unsuccessful';
  timestamp: Date;
}

interface ContentFilters {
  topics?: string[];
  contentTypes?: string[];
  skillLevels?: string[];
  smeIds?: string[];
  minQualityScore?: number;
  maxReadTime?: number;
  publishedAfter?: Date;
}
```

### Peer Content Models
```typescript
interface AEContributor {
  userId: string;
  name: string;
  title: string;
  company: string;
  performanceMetrics: {
    quotaAttainment: number;
    dealVelocity: number;
    winRate: number;
    territory: string;
    yearsExperience: number;
  };
  contributorLevel: 'bronze' | 'silver' | 'gold' | 'platinum';
  specialties: string[];
  contentCount: number;
  totalImpactScore: number;
  avgContentRating: number;
  mentorshipAvailable: boolean;
}

interface PeerContent {
  id: string;
  authorId: string;
  title: string;
  description: string;
  contentType: 'battle_story' | 'tactical_tip' | 'industry_insight' | 'objection_handling' | 'competitive_intel' | 'process_hack';
  content: string;
  tags: string[];
  industry?: string;
  dealSize?: string;
  salesStage?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  createdAt: Date;
  status: 'draft' | 'pending_review' | 'approved' | 'rejected';
  reviewScores: {
    peerVotes: { up: number; down: number; };
    expertEndorsements: string[];
    qualityScore: number;
  };
  usageMetrics: {
    views: number;
    bookmarks: number;
    applications: number;
    successRate: number;
  };
  impactScore: number;
}

interface PeerContentRecommendation {
  contentId: string;
  authorName: string;
  authorCredentials: string;
  relevanceScore: number;
  peerEndorsement: string; // Why this peer's advice is valuable
  personalityContext: {
    standardAgentIntro: string;
    jonnyIntro: string; // "This comes from Sarah who's been crushing it in fintech for 3 years..."
  };
  similarSituations: string[];
  expectedOutcome: string;
}

interface ApplicationResult {
  userId: string;
  contentId: string;
  appliedAt: Date;
  outcome: 'successful' | 'partially_successful' | 'unsuccessful';
  details: string;
  measurableImpact?: {
    dealProgression?: boolean;
    objectionOvercome?: boolean;
    meetingScheduled?: boolean;
    quotaImpact?: number;
  };
}

interface ReviewProcess {
  contentId: string;
  reviewType: 'peer' | 'expert';
  reviewers: string[];
  status: 'pending' | 'in_progress' | 'completed';
  feedback: {
    reviewerId: string;
    score: number;
    comments: string;
    recommendations: string[];
  }[];
  finalDecision: 'approved' | 'rejected' | 'needs_revision';
  completedAt?: Date;
}

### Competitive Intelligence Models
```typescript
interface CompetitiveIntelligence {
  productId: string;
  competitorId?: string;
  overallSentiment: 'positive' | 'negative' | 'mixed';
  marketPosition: {
    strengths: MarketStrength[];
    weaknesses: MarketWeakness[];
    opportunities: MarketOpportunity[];
    threats: MarketThreat[];
  };
  customerFeedback: CustomerFeedback[];
  competitorComparisons: CompetitorComparison[];
  trendAnalysis: TrendAnalysis;
  lastUpdated: Date;
}

interface MarketWeakness {
  category: string;
  description: string;
  frequency: number; // How often this comes up
  severity: 'low' | 'medium' | 'high';
  sources: FeedbackSource[];
  competitorAdvantage?: string; // Which competitor exploits this
  mitigationStrategies: string[];
  realCustomerQuotes: string[];
}

interface CustomerFeedback {
  id: string;
  source: 'g2' | 'capterra' | 'trustradius' | 'gartner' | 'social' | 'sales_call' | 'support_ticket';
  sentiment: 'positive' | 'negative' | 'neutral';
  category: 'product' | 'pricing' | 'support' | 'implementation' | 'features';
  content: string;
  customerProfile: {
    companySize: string;
    industry: string;
    useCase: string;
  };
  competitorMentioned?: string;
  actionable: boolean;
  publiclyVisible: boolean;
  date: Date;
}

interface CompetitorComparison {
  competitorName: string;
  comparisonCategory: string;
  ourAdvantage?: string;
  theirAdvantage?: string;
  marketPerception: string;
  customerQuotes: string[];
  winRate: number;
  commonObjections: string[];
  effectiveResponses: string[];
}

interface MarketPerception {
  productId: string;
  timeframe: string;
  overallSentiment: number; // -100 to +100
  keyThemes: {
    theme: string;
    sentiment: number;
    frequency: number;
    trendDirection: 'improving' | 'declining' | 'stable';
  }[];
  competitivePosition: {
    rank: number;
    category: string;
    marketShare: number;
    trendDirection: 'gaining' | 'losing' | 'stable';
  };
  realityCheck: {
    marketingClaim: string;
    marketReality: string;
    evidenceLevel: 'strong' | 'moderate' | 'weak';
  }[];
}

interface WinLossInsight {
  dealId: string;
  outcome: 'won' | 'lost';
  competitorInvolved?: string;
  decisionFactors: {
    factor: string;
    impact: 'positive' | 'negative' | 'neutral';
    weight: number;
  }[];
  customerFeedback: string;
  lessonsLearned: string[];
  applicableScenarios: string[];
}
```

### "Chop It Up" Session Models
```typescript
interface ChopItUpSession {
  id: string;
  userId: string;
  personality: 'aunt_martha' | 'hockey_coach' | 'tennjed';
  topic?: string;
  startTime: Date;
  endTime?: Date;
  questions: SessionQuestion[];
  currentQuestionIndex: number;
  score: number;
  status: 'active' | 'completed' | 'abandoned';
  learningGoals: string[];
}

interface SessionQuestion {
  id: string;
  type: 'rapid_fire' | 'objection_handling' | 'scenario' | 'competitive' | 'technical';
  question: string;
  personalityDelivery: {
    aunt_martha: string;
    hockey_coach: string;
    tennjed: string;
  };
  expectedAnswer: string;
  acceptableAnswers: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  context?: string; // Current deal, recent challenge, etc.
}

interface AnswerFeedback {
  isCorrect: boolean;
  score: number;
  personalityResponse: string;
  explanation?: string;
  encouragement: string;
  nextQuestionPreview?: string;
  improvementTip?: string;
}

interface SessionSummary {
  sessionId: string;
  personality: string;
  duration: number;
  questionsAnswered: number;
  correctAnswers: number;
  score: number;
  topicsCovered: string[];
  strengthsIdentified: string[];
  areasForImprovement: string[];
  personalityClosingMessage: string;
  recommendedFollowUp: string[];
  nextSessionSuggestion: {
    personality: string;
    topic: string;
    reasoning: string;
  };
}

interface PersonalityCoach {
  id: 'aunt_martha' | 'hockey_coach' | 'tennjed';
  name: string;
  description: string;
  characteristics: string[];
  teachingStyle: string;
  bestFor: string[];
  voicePatterns: {
    encouragement: string[];
    correction: string[];
    celebration: string[];
    motivation: string[];
    opening: string[];
    closing: string[];
  };
  culturalReferences: string[]; // Dead songs for TennJed, hockey terms for Coach, etc.
}

interface ChopItUpHistory {
  sessionId: string;
  personality: string;
  date: Date;
  score: number;
  topicsCovered: string[];
  duration: number;
  improvement: number; // vs. previous sessions
  favoritePersonality: boolean;
}
```

### Internal Tools Integration Models
```typescript
interface OpportunityContext {
  opportunityId: string;
  accountName: string;
  dealStage: string;
  dealValue: number;
  closeDate: Date;
  assignedAE: string;
  competitors: string[];
  customerProfile: {
    industry: string;
    companySize: string;
    techStack: string[];
    decisionMakers: ContactProfile[];
  };
  recentActivity: AttioActivity[];
  painPoints: string[];
  nextSteps: string[];
}

interface AttioActivity {
  id: string;
  type: 'call' | 'email' | 'meeting' | 'demo' | 'proposal';
  date: Date;
  summary: string;
  outcome: string;
  nextAction?: string;
  competitorMentioned?: string;
  objections?: string[];
}

interface GoLink {
  id: string;
  shortName: string; // The "go/xyz" part
  fullUrl: string;
  description: string;
  category: 'competitive' | 'technical' | 'process' | 'template' | 'training';
  relevantContexts: string[];
  usageCount: number;
  createdBy: string;
  lastAccessed: Date;
}

interface EmbeddedAgentInterface {
  opportunityId: string;
  agentPersonality: 'standard' | 'jonny_sales';
  contextualSuggestions: AgentSuggestion[];
  availableActions: AgentAction[];
  relevantResources: ResourceRecommendation[];
  competitiveIntelligence: CompetitiveIntelligence;
  renderConfig: {
    position: 'sidebar' | 'modal' | 'inline';
    theme: 'light' | 'dark';
    compactMode: boolean;
  };
}

interface AgentSuggestion {
  type: 'competitive_intel' | 'objection_handling' | 'next_steps' | 'resources';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  actionable: boolean;
  relatedGoLinks: string[];
  personalityDelivery: {
    standard: string;
    jonny: string;
  };
}

interface ResourceRecommendation {
  type: 'battle_card' | 'case_study' | 'technical_doc' | 'demo_script' | 'pricing_guide';
  title: string;
  description: string;
  goLink?: string;
  relevanceScore: number;
  lastUpdated: Date;
  applicableStages: string[];
  competitorRelevant?: string;
}

interface AttioIntegrationConfig {
  apiKey: string;
  webhookUrl: string;
  enabledOpportunityStages: string[];
  agentTriggers: {
    stageChange: boolean;
    competitorAdded: boolean;
    objectionLogged: boolean;
    dealValueChange: boolean;
  };
  embeddedUIConfig: {
    defaultPersonality: 'standard' | 'jonny_sales';
    autoSuggest: boolean;
    compactMode: boolean;
  };
}
```

### Customer Intelligence Onboarding Models
```typescript
interface OnboardingSession {
  id: string;
  userId: string;
  territory: TerritoryInfo;
  currentStep: 'welcome' | 'territory_setup' | 'content_upload' | 'processing' | 'validation' | 'complete';
  uploadedContent: CustomerContent[];
  processedIntelligence: CustomerIntelligence[];
  validationResults: ValidationResult[];
  completedAt?: Date;
}

interface TerritoryInfo {
  region: string;
  industries: string[];
  customerSegments: string[];
  keyAccounts: string[];
  competitiveLandscape: string[];
  primaryUseCases: string[];
}

interface CustomerContent {
  id: string;
  type: 'website' | 'youtube_video' | 'pdf' | 'document' | 'battle_card';
  source: string; // URL or file path
  customerName: string;
  description: string;
  uploadedAt: Date;
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  extractedIntelligence?: CustomerIntelligence;
}

interface CustomerIntelligence {
  customerId: string;
  customerName: string;
  industry: string;
  companySize: string;
  techStack: {
    category: string;
    vendor: string;
    product: string;
    integrationComplexity: 'low' | 'medium' | 'high';
  }[];
  competitiveContext: {
    incumbentVendors: string[];
    evaluationCriteria: string[];
    decisionMakers: string[];
    buyingProcess: string;
  };
  painPoints: string[];
  useCases: string[];
  businessContext: {
    revenueModel: string;
    growthStage: string;
    technicalMaturity: string;
    integrationChallenges: string[];
  };
  communicationPreferences: {
    technicalDepth: 'high' | 'medium' | 'low';
    decisionSpeed: 'fast' | 'deliberate' | 'consensus';
    riskTolerance: 'high' | 'medium' | 'low';
  };
}

interface WebsiteIntelligence {
  url: string;
  companyInfo: {
    name: string;
    industry: string;
    size: string;
    description: string;
  };
  productInfo: {
    offerings: string[];
    techStack: string[];
    integrationNeeds: string[];
  };
  competitiveSignals: {
    currentVendors: string[];
    integrationChallenges: string[];
    evaluationCriteria: string[];
  };
  extractedAt: Date;
}

interface VideoIntelligence {
  videoUrl: string;
  title: string;
  description: string;
  keyTopics: string[];
  technicalConcepts: string[];
  painPointsMentioned: string[];
  competitorReferences: string[];
  integrationChallenges: string[];
  transcript?: string;
  extractedAt: Date;
}

interface ValidationResult {
  sessionId: string;
  testQuestion: string;
  agentResponse: string;
  accuracy: number;
  customerRelevance: number;
  improvementSuggestions: string[];
  validatedAt: Date;
}
```

interface CloserSpotlight {
  id: string;
  aeId: string;
  month: string;
  year: number;
  profile: {
    name: string;
    title: string;
    company: string;
    territory: string;
    yearsExperience: number;
    background: string;
    personalStory: string;
    careerHighlights: string[];
  };
  performance: {
    quotaAttainment: number;
    dealsClosed: number;
    totalRevenue: number;
    avgDealSize: number;
    winRate: number;
    dealVelocity: number;
    standoutMetrics: string[];
  };
  methods: {
    signatureTechniques: string[];
    uniqueApproaches: string[];
    toolsAndProcesses: string[];
    competitiveAdvantages: string[];
  };
  battleStories: {
    title: string;
    challenge: string;
    approach: string;
    outcome: string;
    lessonsLearned: string[];
  }[];
  adviceToPeers: string[];
  jonnyCommentary: {
    opening: string;
    keyInsights: string[];
    mantrasUsed: string[];
    closingThoughts: string;
  };
  communityImpact: {
    contentContributions: number;
    peersHelped: number;
    mentorshipActivities: string[];
  };
  createdAt: Date;
  featured: boolean;
}

interface CloserSelectionCriteria {
  performanceWeight: number;
  innovationWeight: number;
  communityImpactWeight: number;
  growthStoryWeight: number;
  minQuotaAttainment: number;
  evaluationPeriod: {
    startDate: Date;
    endDate: Date;
  };
  excludePreviousWinners: boolean;
}
```

### Document Source Model
```typescript
interface DocumentSource {
  id: string;
  name: string;
  type: 'internal_upload' | 'stackone_integration' | 'external_api' | 'direct_api';
  connectionConfig: {
    // StackOne specific configuration
    stackOneApiKey?: string;
    stackOneAccountId?: string;
    stackOneProviders?: string[]; // e.g., ['confluence', 'sharepoint', 'notion']
    
    // Direct API configuration
    url?: string;
    apiKey?: string;
    credentials?: object;
  };
  extractionSettings: {
    autoExtract: boolean;
    confidenceThreshold: number;
    reviewRequired: boolean;
    categoryMapping: Record<string, string>;
    documentFilters: {
      fileTypes?: string[];
      lastModifiedAfter?: Date;
      pathPatterns?: string[];
      sourceTypes?: ('knowledge_base' | 'crm_article' | 'technical_doc' | 'readme' | 'document_store')[];
      repositories?: string[]; // For GitHub/GitLab filtering
      branches?: string[]; // For repository branch filtering
    };
    sourceSpecificSettings: {
      knowledgeBase: {
        includePageHierarchy: boolean;
        extractFromComments: boolean;
      };
      crmArticles: {
        includeCustomFields: boolean;
        extractFromSolutions: boolean;
      };
      technicalDocs: {
        includeCodeExamples: boolean;
        extractFromApiDocs: boolean;
      };
      readmeFiles: {
        includeInstallationSteps: boolean;
        extractFromBadges: boolean;
      };
      documentStores: {
        includeVersionHistory: boolean;
        extractFromMetadata: boolean;
      };
    };
  };
  lastSyncAt?: Date;
  isActive: boolean;
}
```

### StackOne Integration Model
```typescript
interface StackOneDocument {
  id: string;
  title: string;
  content: string;
  provider: string; // 'confluence', 'salesforce', 'github', etc.
  sourceType: 'knowledge_base' | 'crm_article' | 'technical_doc' | 'readme' | 'document_store';
  sourceUrl: string;
  lastModified: Date;
  author: string;
  path: string;
  fileType: string;
  repository?: string; // for GitHub/GitLab sources
  branch?: string; // for repository sources
  metadata: Record<string, any>;
}

interface StackOneSyncResult {
  documentsProcessed: number;
  termsExtracted: number;
  errors: StackOneError[];
  lastSyncTimestamp: Date;
  nextSyncScheduled?: Date;
  sourceBreakdown: {
    knowledgeBases: number;
    crmArticles: number;
    technicalDocs: number;
    readmeFiles: number;
    documentStores: number;
  };
}

interface DocumentSourceMapping {
  sourceType: 'knowledge_base' | 'crm_article' | 'technical_doc' | 'readme' | 'document_store';
  providers: string[];
  extractionPriority: number; // Higher priority sources processed first
  defaultCategory: string;
  contentPatterns: {
    termIndicators: string[]; // Patterns that suggest term definitions
    sectionHeaders: string[]; // Headers that typically contain glossary content
    excludePatterns: string[]; // Content to skip during extraction
  };
}
```

### Extracted Term Model
```typescript
interface ExtractedTerm {
  id: string;
  originalText: string;
  suggestedName: string;
  suggestedDefinition: string;
  sourceDocument: string;
  sourceLocation: string; // page number, section, etc.
  confidenceScore: number;
  status: 'pending' | 'approved' | 'rejected' | 'merged';
  reviewedBy?: string;
  reviewedAt?: Date;
  mergedWithTermId?: string;
}
```

## Error Handling

### Search Errors
- **No Results Found**: Display helpful suggestions and similar terms
- **Search Timeout**: Implement fallback to cached results
- **Invalid Query**: Sanitize input and provide guidance

### Content Management Errors
- **Duplicate Terms**: Prevent creation and suggest alternatives
- **Invalid References**: Validate cross-references and categories
- **Import Failures**: Provide detailed error reports with line numbers
- **Permission Errors**: Clear messaging about required access levels

### Integration Errors
- **Widget Load Failures**: Graceful degradation with basic search
- **API Timeouts**: Implement retry logic with exponential backoff
- **Cross-Origin Issues**: Proper CORS configuration and error messaging

### Document Processing Errors
- **Upload Failures**: Clear messaging about file size, format, and processing limits
- **Extraction Errors**: Detailed logs when NLP processing fails
- **StackOne API Errors**: Handle rate limits, authentication failures, and provider-specific issues
- **Document Access Errors**: Graceful handling when documents are moved, deleted, or access is revoked
- **Sync Conflicts**: Resolution strategies for conflicting term definitions across sources
- **Authentication Errors**: Clear guidance for StackOne and external source connections
- **Provider Outages**: Fallback strategies when specific StackOne providers are unavailable

## Testing Strategy

### Unit Testing
- **Search Algorithm Testing**: Verify relevance scoring and fuzzy matching
- **Validation Logic**: Test all business rules and constraints
- **Data Model Testing**: Ensure proper serialization and validation
- **API Endpoint Testing**: Verify request/response handling

### Integration Testing
- **Database Operations**: Test CRUD operations and transactions
- **Search Index Updates**: Verify search index consistency
- **Widget Integration**: Test embedding in different environments
- **Import/Export Functionality**: Validate data transformation
- **Document Processing**: Test extraction accuracy across different formats
- **External API Integration**: Mock external services for reliable testing
- **Sync Operations**: Verify data consistency across sources

### End-to-End Testing
- **User Workflows**: Test complete search and management flows
- **Cross-Browser Compatibility**: Ensure consistent behavior
- **Mobile Responsiveness**: Verify mobile interface functionality
- **Performance Testing**: Load testing for search and bulk operations

### Accessibility Testing
- **Keyboard Navigation**: Ensure full keyboard accessibility
- **Screen Reader Compatibility**: Test with assistive technologies
- **Color Contrast**: Verify WCAG compliance
- **Focus Management**: Proper focus handling in widgets

## Performance Considerations

### Search Optimization
- **Indexing Strategy**: Use full-text search indexes for fast lookups
- **Caching Layer**: Cache frequent searches and popular terms
- **Pagination**: Implement efficient result pagination
- **Debounced Search**: Reduce API calls during typing

### Data Management
- **Lazy Loading**: Load term details on demand
- **Bulk Operations**: Optimize import/export for large datasets
- **Database Indexing**: Strategic indexes on searchable fields
- **Archive Strategy**: Soft delete with cleanup processes

### Integration Performance
- **Widget Bundling**: Minimize JavaScript bundle size
- **CDN Delivery**: Serve static assets from CDN
- **API Rate Limiting**: Prevent abuse while maintaining usability
- **Offline Capability**: Cache critical terms for offline access

### Document Processing Performance
- **Async Processing**: Handle large document uploads without blocking
- **Queue Management**: Process extraction jobs efficiently with priority queues
- **Incremental Sync**: Only sync changed content from external sources
- **Batch Operations**: Optimize bulk document processing
- **Resource Management**: Limit concurrent processing to prevent system overload