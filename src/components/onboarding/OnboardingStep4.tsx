'use client'

import { useState } from 'react'

interface OnboardingStep4Props {
  data: any
  onComplete: (data: any) => void
  onBack: () => void
}

export function OnboardingStep4({ data, onComplete, onBack }: OnboardingStep4Props) {
  const [selectedPersonality, setSelectedPersonality] = useState<'STANDARD' | 'JONNY_SALES'>('STANDARD')
  const [testQuestion, setTestQuestion] = useState('')
  const [testResponse, setTestResponse] = useState('')
  const [testing, setTesting] = useState(false)

  const personalities = [
    {
      id: 'STANDARD' as const,
      name: 'Standard Agent',
      description: 'Professional, supportive, and structured guidance',
      characteristics: [
        'Clear, methodical communication',
        'Best practices focused',
        'Process-oriented approach',
        'Encouraging and supportive tone'
      ],
      sampleResponse: `Based on your customer's use of Workday and their integration challenges, I recommend highlighting StackOne's unified API approach. Here are three key talking points: 1) Simplified Workday integration without SOAP complexity, 2) Real-time data access for AI applications, 3) Reduced maintenance overhead compared to point-to-point integrations.`
    },
    {
      id: 'JONNY_SALES' as const,
      name: 'Jonny Sales',
      description: 'Street-smart, experienced "old sales dog" with practical wisdom',
      characteristics: [
        'Direct, conversational style',
        'Real-world battle-tested tactics',
        'Cuts through corporate speak',
        'Confident but approachable'
      ],
      sampleResponse: `Look, here's the thing about this Workday situation - while your competitors are still trying to figure out SOAP APIs and 20-step authentication, your customer is probably pulling their hair out trying to get their AI agents to actually access real employee data. That's your moment. StackOne isn't just solving integration complexity, we're enabling context-aware agents that can access the right data with the right permissions in real-time. Better to be a smart ass than a dumb ass - know that without unified API access, their AI agents are just expensive chatbots.`
    }
  ]

  const handleTestAgent = async () => {
    if (!testQuestion.trim()) return
    
    setTesting(true)
    
    // Simulate API call to test agent with customer context
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const selectedPersonalityData = personalities.find(p => p.id === selectedPersonality)
    setTestResponse(selectedPersonalityData?.sampleResponse || '')
    setTesting(false)
  }

  const handleComplete = () => {
    onComplete({
      selectedPersonality,
      onboardingComplete: true
    })
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Choose Your AI Agent Personality
      </h2>
      <p className="text-gray-600 mb-8">
        Select the agent personality that matches your sales style and preferences. You can change this anytime.
      </p>

      <div className="space-y-6 mb-8">
        {personalities.map((personality) => (
          <div
            key={personality.id}
            className={`border-2 rounded-lg p-6 cursor-pointer transition-all ${
              selectedPersonality === personality.id
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSelectedPersonality(personality.id)}
          >
            <div className="flex items-start">
              <input
                type="radio"
                name="personality"
                value={personality.id}
                checked={selectedPersonality === personality.id}
                onChange={() => setSelectedPersonality(personality.id)}
                className="mt-1 mr-4"
              />
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {personality.name}
                </h3>
                <p className="text-gray-600 mb-4">{personality.description}</p>
                
                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 mb-2">Key Characteristics:</h4>
                  <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                    {personality.characteristics.map((char, index) => (
                      <li key={index}>{char}</li>
                    ))}
                  </ul>
                </div>

                {selectedPersonality === personality.id && (
                  <div className="bg-white border border-gray-200 rounded-md p-4">
                    <h4 className="font-medium text-gray-900 mb-2">Sample Response:</h4>
                    <p className="text-sm text-gray-700 italic">
                      "{personality.sampleResponse}"
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Test Agent Section */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Test Your Agent
        </h3>
        <p className="text-gray-600 mb-4">
          Ask a question about {data.companyName} to see how your agent responds with their specific context.
        </p>
        
        <div className="space-y-4">
          <div>
            <textarea
              value={testQuestion}
              onChange={(e) => setTestQuestion(e.target.value)}
              placeholder={`e.g., "How should I position StackOne against their current Workday integration approach?"`}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              rows={3}
            />
          </div>
          
          <button
            onClick={handleTestAgent}
            disabled={!testQuestion.trim() || testing}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {testing ? 'Testing Agent...' : 'Test Agent'}
          </button>
          
          {testResponse && (
            <div className="bg-white border border-gray-200 rounded-md p-4">
              <h4 className="font-medium text-gray-900 mb-2">Agent Response:</h4>
              <p className="text-sm text-gray-700">{testResponse}</p>
            </div>
          )}
        </div>
      </div>

      {/* Completion Summary */}
      <div className="bg-green-50 border border-green-200 rounded-md p-6 mb-8">
        <h3 className="text-lg font-medium text-green-800 mb-4">
          🎉 Setup Complete!
        </h3>
        <p className="text-green-700 mb-4">
          Your AI agent is now ready with knowledge about {data.companyName}. Here's what we've configured:
        </p>
        <ul className="list-disc list-inside text-sm text-green-700 space-y-1">
          <li>Customer intelligence for {data.companyName} in {data.industry}</li>
          <li>Processed {data.websites?.length || 0} websites and {data.documents?.length || 0} documents</li>
          <li>Identified key competitors and technology stack</li>
          <li>Configured {personalities.find(p => p.id === selectedPersonality)?.name} personality</li>
          <li>Ready to provide contextual sales guidance</li>
        </ul>
      </div>

      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 py-2 rounded-md font-medium"
        >
          Back
        </button>
        <button
          onClick={handleComplete}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-md font-medium"
        >
          Complete Setup
        </button>
      </div>
    </div>
  )
}