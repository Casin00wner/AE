'use client'

import { useState } from 'react'

interface OnboardingStep1Props {
  data: {
    companyName: string
    domain: string
    industry: string
  }
  onComplete: (data: any) => void
}

export function OnboardingStep1({ data, onComplete }: OnboardingStep1Props) {
  const [formData, setFormData] = useState({
    companyName: data.companyName || '',
    domain: data.domain || '',
    industry: data.industry || '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const industries = [
    'Technology/SaaS',
    'Financial Services',
    'Healthcare',
    'Manufacturing',
    'Retail/E-commerce',
    'Education',
    'Government',
    'Non-profit',
    'Other'
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const newErrors: Record<string, string> = {}
    
    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required'
    }
    
    if (!formData.domain.trim()) {
      newErrors.domain = 'Company domain is required'
    } else if (!formData.domain.includes('.')) {
      newErrors.domain = 'Please enter a valid domain (e.g., company.com)'
    }
    
    if (!formData.industry) {
      newErrors.industry = 'Please select an industry'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length === 0) {
      onComplete(formData)
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Tell us about your primary customer or territory
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-2">
            Company/Customer Name
          </label>
          <input
            type="text"
            id="companyName"
            value={formData.companyName}
            onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              errors.companyName ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="e.g., Acme Corporation"
          />
          {errors.companyName && (
            <p className="mt-1 text-sm text-red-600">{errors.companyName}</p>
          )}
        </div>

        <div>
          <label htmlFor="domain" className="block text-sm font-medium text-gray-700 mb-2">
            Company Domain
          </label>
          <input
            type="text"
            id="domain"
            value={formData.domain}
            onChange={(e) => setFormData(prev => ({ ...prev, domain: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              errors.domain ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="e.g., acme.com"
          />
          {errors.domain && (
            <p className="mt-1 text-sm text-red-600">{errors.domain}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">
            This helps us understand their tech stack and competitive landscape
          </p>
        </div>

        <div>
          <label htmlFor="industry" className="block text-sm font-medium text-gray-700 mb-2">
            Industry
          </label>
          <select
            id="industry"
            value={formData.industry}
            onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              errors.industry ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select an industry</option>
            {industries.map(industry => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
          </select>
          {errors.industry && (
            <p className="mt-1 text-sm text-red-600">{errors.industry}</p>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md font-medium"
          >
            Continue
          </button>
        </div>
      </form>
    </div>
  )
}