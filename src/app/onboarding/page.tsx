'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { OnboardingStep1 } from '@/components/onboarding/OnboardingStep1'
import { OnboardingStep2 } from '@/components/onboarding/OnboardingStep2'
import { OnboardingStep3 } from '@/components/onboarding/OnboardingStep3'
import { OnboardingStep4 } from '@/components/onboarding/OnboardingStep4'

export default function OnboardingPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [onboardingData, setOnboardingData] = useState({
    companyName: '',
    domain: '',
    industry: '',
    websites: [] as string[],
    documents: [] as File[],
    videos: [] as string[],
  })

  const handleStepComplete = (stepData: any) => {
    setOnboardingData(prev => ({ ...prev, ...stepData }))
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1)
    } else {
      // Complete onboarding
      handleOnboardingComplete()
    }
  }

  const handleOnboardingComplete = async () => {
    try {
      // Submit all onboarding data
      const formData = new FormData()
      formData.append('companyName', onboardingData.companyName)
      formData.append('domain', onboardingData.domain)
      formData.append('industry', onboardingData.industry)
      formData.append('websites', JSON.stringify(onboardingData.websites))
      formData.append('videos', JSON.stringify(onboardingData.videos))
      
      onboardingData.documents.forEach((file, index) => {
        formData.append(`document_${index}`, file)
      })

      const response = await fetch('/api/onboarding/complete', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        router.push('/dashboard?onboarding=complete')
      } else {
        console.error('Failed to complete onboarding')
      }
    } catch (error) {
      console.error('Error completing onboarding:', error)
    }
  }

  const steps = [
    { number: 1, title: 'Company Information', completed: currentStep > 1 },
    { number: 2, title: 'Upload Materials', completed: currentStep > 2 },
    { number: 3, title: 'Processing & Validation', completed: currentStep > 3 },
    { number: 4, title: 'Complete Setup', completed: currentStep > 4 },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Customer Intelligence Setup
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Help your AI agent understand your customers and territory
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                  step.completed || currentStep === step.number
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'border-gray-300 text-gray-500'
                }`}>
                  {step.completed ? (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    step.number
                  )}
                </div>
                <div className="ml-2 text-sm font-medium text-gray-900">
                  {step.title}
                </div>
                {index < steps.length - 1 && (
                  <div className={`ml-4 w-16 h-0.5 ${
                    step.completed ? 'bg-indigo-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-lg shadow p-6">
          {currentStep === 1 && (
            <OnboardingStep1
              data={onboardingData}
              onComplete={handleStepComplete}
            />
          )}
          {currentStep === 2 && (
            <OnboardingStep2
              data={onboardingData}
              onComplete={handleStepComplete}
              onBack={() => setCurrentStep(1)}
            />
          )}
          {currentStep === 3 && (
            <OnboardingStep3
              data={onboardingData}
              onComplete={handleStepComplete}
              onBack={() => setCurrentStep(2)}
            />
          )}
          {currentStep === 4 && (
            <OnboardingStep4
              data={onboardingData}
              onComplete={handleStepComplete}
              onBack={() => setCurrentStep(3)}
            />
          )}
        </div>
      </div>
    </div>
  )
}