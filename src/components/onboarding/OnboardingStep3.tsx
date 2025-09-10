'use client'

import { useState, useEffect } from 'react'

interface OnboardingStep3Props {
  data: any
  onComplete: (data: any) => void
  onBack: () => void
}

export function OnboardingStep3({ data, onComplete, onBack }: OnboardingStep3Props) {
  const [processing, setProcessing] = useState(true)
  const [progress, setProgress] = useState(0)
  const [currentTask, setCurrentTask] = useState('Initializing...')
  const [extractedIntelligence, setExtractedIntelligence] = useState<any>(null)
  const [validationQuestions, setValidationQuestions] = useState<any[]>([])
  const [validationAnswers, setValidationAnswers] = useState<Record<string, string>>({})

  useEffect(() => {
    simulateProcessing()
  }, [])

  const simulateProcessing = async () => {
    const tasks = [
      'Analyzing website content...',
      'Processing uploaded documents...',
      'Extracting key information...',
      'Identifying competitive landscape...',
      'Generating customer intelligence...',
      'Creating validation questions...'
    ]

    for (let i = 0; i < tasks.length; i++) {
      setCurrentTask(tasks[i])
      setProgress((i + 1) / tasks.length * 100)
      await new Promise(resolve => setTimeout(resolve, 1500))
    }

    // Simulate extracted intelligence
    const mockIntelligence = {
      techStack: ['Workday', 'Salesforce', 'Microsoft 365', 'AWS'],
      competitors: ['Zapier', 'MuleSoft', 'Workato'],
      keyPersonnel: [
        { name: 'John Smith', role: 'CTO', linkedin: 'linkedin.com/in/johnsmith' },
        { name: 'Sarah Johnson', role: 'VP Engineering', linkedin: 'linkedin.com/in/sarahjohnson' }
      ],
      businessContext: `${data.companyName} is a ${data.industry} company that appears to be using multiple enterprise systems including Workday for HR and Salesforce for CRM. They likely face integration challenges between these systems and could benefit from unified API solutions.`,
      painPoints: [
        'Complex Workday integrations requiring SOAP expertise',
        'Multiple point-to-point integrations to maintain',
        'Difficulty accessing real-time employee data for AI applications'
      ]
    }

    const mockQuestions = [
      {
        id: 1,
        question: `Does ${data.companyName} currently use Workday for their HR system?`,
        options: ['Yes', 'No', 'Not sure']
      },
      {
        id: 2,
        question: 'What is their biggest integration challenge?',
        options: ['API complexity', 'Data synchronization', 'Security compliance', 'Cost of maintenance']
      },
      {
        id: 3,
        question: 'Are they building AI agents or planning to?',
        options: ['Yes, actively building', 'Planning to build', 'Considering it', 'No plans']
      }
    ]

    setExtractedIntelligence(mockIntelligence)
    setValidationQuestions(mockQuestions)
    setProcessing(false)
  }

  const handleValidationAnswer = (questionId: number, answer: string) => {
    setValidationAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }))
  }

  const handleComplete = () => {
    onComplete({
      extractedIntelligence,
      validationAnswers
    })
  }

  if (processing) {
    return (
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Processing Your Customer Materials
        </h2>
        
        <div className="space-y-6">
          <div>
            <div className="flex justify-between text-sm font-medium text-gray-700 mb-2">
              <span>{currentTask}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-400 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  Processing customer intelligence
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  <p>We're analyzing your uploaded materials using StackOne's Documents API to extract key insights about your customer's technology stack, competitive landscape, and business context.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Validate Customer Intelligence
      </h2>
      <p className="text-gray-600 mb-8">
        We've extracted key insights about your customer. Please validate this information to ensure your AI agent has accurate context.
      </p>

      <div className="space-y-8">
        {/* Extracted Intelligence Summary */}
        <div className="bg-green-50 border border-green-200 rounded-md p-6">
          <h3 className="text-lg font-medium text-green-800 mb-4">
            Extracted Customer Intelligence
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Technology Stack</h4>
              <div className="flex flex-wrap gap-2">
                {extractedIntelligence?.techStack.map((tech: string, index: number) => (
                  <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-md text-sm">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Key Competitors</h4>
              <div className="flex flex-wrap gap-2">
                {extractedIntelligence?.competitors.map((competitor: string, index: number) => (
                  <span key={index} className="bg-red-100 text-red-800 px-2 py-1 rounded-md text-sm">
                    {competitor}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <h4 className="font-medium text-gray-900 mb-2">Business Context</h4>
            <p className="text-sm text-gray-700">{extractedIntelligence?.businessContext}</p>
          </div>

          <div className="mt-4">
            <h4 className="font-medium text-gray-900 mb-2">Identified Pain Points</h4>
            <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
              {extractedIntelligence?.painPoints.map((pain: string, index: number) => (
                <li key={index}>{pain}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Validation Questions */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Validation Questions
          </h3>
          <div className="space-y-6">
            {validationQuestions.map((question) => (
              <div key={question.id} className="bg-white border border-gray-200 rounded-md p-4">
                <h4 className="font-medium text-gray-900 mb-3">{question.question}</h4>
                <div className="space-y-2">
                  {question.options.map((option: string, index: number) => (
                    <label key={index} className="flex items-center">
                      <input
                        type="radio"
                        name={`question_${question.id}`}
                        value={option}
                        checked={validationAnswers[question.id] === option}
                        onChange={(e) => handleValidationAnswer(question.id, e.target.value)}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button
          onClick={onBack}
          className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 py-2 rounded-md font-medium"
        >
          Back
        </button>
        <button
          onClick={handleComplete}
          disabled={Object.keys(validationAnswers).length < validationQuestions.length}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </div>
    </div>
  )
}