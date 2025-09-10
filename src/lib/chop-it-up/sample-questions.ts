/**
 * Sample questions for "Chop It Up" sessions
 * Covers StackOne-specific content and general sales knowledge
 */

import { SessionQuestion, QuestionType, Difficulty } from './types';

export const SAMPLE_QUESTIONS: SessionQuestion[] = [
  // StackOne Competitive Intelligence Questions
  {
    id: 'stackone-vs-zapier-1',
    type: 'competitive',
    question: 'What is StackOne\'s main advantage over Zapier for enterprise customers?',
    personalityDelivery: {
      aunt_martha: "Now sweetie, when a customer mentions Zapier, what would you say is our special strength for big companies?",
      hockey_coach: "Zapier comes up in the deal! What's our power play against them for enterprise customers?!",
      tennjed: "So like, when Zapier flows into the conversation, what's our cosmic advantage for the big corporate universe, man?"
    },
    expectedAnswer: 'StackOne handles complex enterprise systems like Workday with proper authentication and unified APIs, while Zapier focuses on simple app-to-app connections',
    acceptableAnswers: [
      'enterprise authentication',
      'workday integration',
      'unified api',
      'complex systems',
      'proper security',
      'enterprise-grade'
    ],
    difficulty: 'medium',
    category: 'competitive_intelligence'
  },

  {
    id: 'workday-objection-1',
    type: 'objection_handling',
    question: 'A prospect says "We can just build direct Workday integrations ourselves." How do you respond?',
    personalityDelivery: {
      aunt_martha: "Oh honey, when they say they'll build their own Workday connections, what would you gently explain about why that might be challenging?",
      hockey_coach: "They think they can build their own Workday integrations! Time to show them the reality! What's your comeback?!",
      tennjed: "Dude says they'll build their own Workday thing. What's the cosmic truth about that journey, man?"
    },
    expectedAnswer: 'Workday has 20+ authentication steps, complex SOAP APIs, and constant updates. StackOne handles all that complexity so you can focus on building your AI agents instead of maintaining integrations',
    acceptableAnswers: [
      '20 authentication steps',
      'soap complexity',
      'maintenance overhead',
      'focus on agents',
      'constant updates',
      'integration complexity'
    ],
    difficulty: 'hard',
    category: 'objection_handling'
  },

  // Rapid Fire Technical Questions
  {
    id: 'api-basics-1',
    type: 'rapid_fire',
    question: 'What does API stand for?',
    personalityDelivery: {
      aunt_martha: "Let's start with the basics, dear. What does API mean?",
      hockey_coach: "Quick! API - what's it stand for?!",
      tennjed: "Far out, let's get cosmic with the fundamentals. API means what, dude?"
    },
    expectedAnswer: 'Application Programming Interface',
    acceptableAnswers: [
      'application programming interface',
      'app programming interface'
    ],
    difficulty: 'easy',
    category: 'technical_basics'
  },

  {
    id: 'unified-api-concept-1',
    type: 'rapid_fire',
    question: 'What problem does a unified API solve?',
    personalityDelivery: {
      aunt_martha: "Now sweetie, can you explain what problem unified APIs help solve?",
      hockey_coach: "Unified APIs! What problem are we crushing here?!",
      tennjed: "So like, unified APIs, man - what cosmic problem are they solving in the universe?"
    },
    expectedAnswer: 'Instead of building separate integrations for each system, you get one API that connects to multiple systems',
    acceptableAnswers: [
      'multiple integrations',
      'one api many systems',
      'integration complexity',
      'single interface',
      'multiple systems'
    ],
    difficulty: 'medium',
    category: 'product_knowledge'
  },

  // Scenario-Based Questions
  {
    id: 'ai-agent-scenario-1',
    type: 'scenario',
    question: 'A customer wants to build an AI agent that can access employee data from Workday and documents from SharePoint. How does StackOne help?',
    personalityDelivery: {
      aunt_martha: "Here's a lovely scenario, honey. A customer wants their AI agent to work with both employee information and documents. How would we help them?",
      hockey_coach: "Game situation! Customer wants an AI agent hitting both Workday AND SharePoint! What's our play?!",
      tennjed: "Picture this cosmic scenario, dude - they want their AI agent to flow between employee data and documents. How do we make that magic happen?"
    },
    expectedAnswer: 'StackOne provides unified API access to both Workday HRIS data and SharePoint documents, so their AI agent can authenticate once and access both systems with proper permissions',
    acceptableAnswers: [
      'unified access',
      'single authentication',
      'both systems',
      'proper permissions',
      'one api',
      'workday and sharepoint'
    ],
    difficulty: 'hard',
    category: 'use_cases'
  },

  // Objection Handling
  {
    id: 'security-objection-1',
    type: 'objection_handling',
    question: 'A prospect is concerned about security when using a unified API. What do you say?',
    personalityDelivery: {
      aunt_martha: "Oh dear, they're worried about security with our unified approach. How would you reassure them?",
      hockey_coach: "Security concerns! They're playing defense! How do we score on this objection?!",
      tennjed: "They're feeling some security anxiety about the unified flow, man. How do we bring them peace?"
    },
    expectedAnswer: 'StackOne actually improves security by centralizing authentication and permissions, reducing the number of integration points that need to be secured',
    acceptableAnswers: [
      'centralized security',
      'fewer integration points',
      'improved security',
      'centralized auth',
      'reduced attack surface'
    ],
    difficulty: 'medium',
    category: 'objection_handling'
  },

  // Technical Deep Dive
  {
    id: 'soap-vs-rest-1',
    type: 'technical',
    question: 'Why is Workday\'s SOAP API challenging for developers?',
    personalityDelivery: {
      aunt_martha: "Now sweetie, can you explain why developers find Workday's SOAP approach so tricky?",
      hockey_coach: "SOAP APIs! Why do they make developers want to throw in the towel?!",
      tennjed: "So like, SOAP, man - why does it harsh the developer's mellow when they're trying to connect to Workday?"
    },
    expectedAnswer: 'SOAP is more complex than REST, requires XML parsing, has verbose messaging, and Workday\'s implementation has many authentication steps',
    acceptableAnswers: [
      'complex xml',
      'verbose messaging',
      'authentication complexity',
      'harder than rest',
      'xml parsing'
    ],
    difficulty: 'hard',
    category: 'technical_knowledge'
  },

  // Quick Competitive Questions
  {
    id: 'mulesoft-comparison-1',
    type: 'competitive',
    question: 'How is StackOne different from MuleSoft?',
    personalityDelivery: {
      aunt_martha: "When MuleSoft comes up in conversation, honey, how would you explain our difference?",
      hockey_coach: "MuleSoft on the ice! What makes us different from those guys?!",
      tennjed: "MuleSoft's in the cosmic conversation, dude. How do we differentiate our vibe?"
    },
    expectedAnswer: 'MuleSoft is a heavy enterprise integration platform, while StackOne is a lightweight unified API specifically designed for modern AI agents and applications',
    acceptableAnswers: [
      'lightweight vs heavy',
      'ai agent focused',
      'modern applications',
      'unified api vs platform',
      'developer friendly'
    ],
    difficulty: 'medium',
    category: 'competitive_intelligence'
  },

  // Context-Aware Agent Questions
  {
    id: 'context-aware-agents-1',
    type: 'scenario',
    question: 'Why can\'t AI agents be truly context-aware without proper integrations?',
    personalityDelivery: {
      aunt_martha: "This is important, sweetie. Why do AI agents need good integrations to really understand context?",
      hockey_coach: "Context-aware agents! Why do they NEED solid integrations to be champions?!",
      tennjed: "Far out question, man - why do AI agents need those integration connections to truly understand the cosmic context?"
    },
    expectedAnswer: 'Without access to real business data from systems like Workday, CRM, and documents, AI agents can only work with limited information and can\'t make informed decisions',
    acceptableAnswers: [
      'need real data',
      'business context',
      'informed decisions',
      'limited information',
      'workday crm documents'
    ],
    difficulty: 'medium',
    category: 'product_knowledge'
  }
];

export function getQuestionsByType(type: QuestionType): SessionQuestion[] {
  return SAMPLE_QUESTIONS.filter(q => q.type === type);
}

export function getQuestionsByDifficulty(difficulty: Difficulty): SessionQuestion[] {
  return SAMPLE_QUESTIONS.filter(q => q.difficulty === difficulty);
}

export function getQuestionsByCategory(category: string): SessionQuestion[] {
  return SAMPLE_QUESTIONS.filter(q => q.category === category);
}

export function getRandomQuestion(filters?: {
  type?: QuestionType;
  difficulty?: Difficulty;
  category?: string;
}): SessionQuestion | null {
  let filteredQuestions = [...SAMPLE_QUESTIONS];

  if (filters?.type) {
    filteredQuestions = filteredQuestions.filter(q => q.type === filters.type);
  }
  if (filters?.difficulty) {
    filteredQuestions = filteredQuestions.filter(q => q.difficulty === filters.difficulty);
  }
  if (filters?.category) {
    filteredQuestions = filteredQuestions.filter(q => q.category === filters.category);
  }

  if (filteredQuestions.length === 0) {
    return null;
  }

  return filteredQuestions[Math.floor(Math.random() * filteredQuestions.length)];
}