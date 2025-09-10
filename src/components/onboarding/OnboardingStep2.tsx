'use client'

import { useState, useRef } from 'react'

interface OnboardingStep2Props {
  data: {
    websites: string[]
    documents: File[]
    videos: string[]
  }
  onComplete: (data: any) => void
  onBack: () => void
}

export function OnboardingStep2({ data, onComplete, onBack }: OnboardingStep2Props) {
  const [websites, setWebsites] = useState<string[]>(data.websites || [])
  const [documents, setDocuments] = useState<File[]>(data.documents || [])
  const [videos, setVideos] = useState<string[]>(data.videos || [])
  const [newWebsite, setNewWebsite] = useState('')
  const [newVideo, setNewVideo] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleAddWebsite = () => {
    if (newWebsite.trim() && !websites.includes(newWebsite.trim())) {
      setWebsites(prev => [...prev, newWebsite.trim()])
      setNewWebsite('')
    }
  }

  const handleAddVideo = () => {
    if (newVideo.trim() && !videos.includes(newVideo.trim())) {
      setVideos(prev => [...prev, newVideo.trim()])
      setNewVideo('')
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const validFiles = files.filter(file => {
      const allowedTypes = ['pdf', 'doc', 'docx', 'txt', 'md']
      const extension = file.name.split('.').pop()?.toLowerCase()
      return extension && allowedTypes.includes(extension)
    })
    
    setDocuments(prev => [...prev, ...validFiles])
  }

  const removeWebsite = (index: number) => {
    setWebsites(prev => prev.filter((_, i) => i !== index))
  }

  const removeDocument = (index: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== index))
  }

  const removeVideo = (index: number) => {
    setVideos(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = () => {
    onComplete({
      websites,
      documents,
      videos,
    })
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Upload Customer Materials
      </h2>
      <p className="text-gray-600 mb-8">
        Help your AI agent understand your customer by uploading their materials. 
        The more context you provide, the better your agent can assist you.
      </p>

      <div className="space-y-8">
        {/* Websites Section */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Customer Websites & Resources
          </h3>
          <div className="flex gap-2 mb-4">
            <input
              type="url"
              value={newWebsite}
              onChange={(e) => setNewWebsite(e.target.value)}
              placeholder="https://customer-website.com"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              onKeyPress={(e) => e.key === 'Enter' && handleAddWebsite()}
            />
            <button
              onClick={handleAddWebsite}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md"
            >
              Add
            </button>
          </div>
          {websites.length > 0 && (
            <div className="space-y-2">
              {websites.map((website, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
                  <span className="text-sm text-gray-700">{website}</span>
                  <button
                    onClick={() => removeWebsite(index)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Documents Section */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Documents & Materials
          </h3>
          <div
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="mt-4">
              <p className="text-lg font-medium text-gray-900">Drop files here or click to upload</p>
              <p className="text-sm text-gray-500">PDF, DOC, DOCX, TXT, MD files up to 10MB</p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.txt,.md"
            onChange={handleFileUpload}
            className="hidden"
          />
          {documents.length > 0 && (
            <div className="mt-4 space-y-2">
              {documents.map((file, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
                  <div>
                    <span className="text-sm font-medium text-gray-900">{file.name}</span>
                    <span className="text-sm text-gray-500 ml-2">({formatFileSize(file.size)})</span>
                  </div>
                  <button
                    onClick={() => removeDocument(index)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Videos Section */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            YouTube Videos & Demos
          </h3>
          <div className="flex gap-2 mb-4">
            <input
              type="url"
              value={newVideo}
              onChange={(e) => setNewVideo(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              onKeyPress={(e) => e.key === 'Enter' && handleAddVideo()}
            />
            <button
              onClick={handleAddVideo}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md"
            >
              Add
            </button>
          </div>
          {videos.length > 0 && (
            <div className="space-y-2">
              {videos.map((video, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
                  <span className="text-sm text-gray-700">{video}</span>
                  <button
                    onClick={() => removeVideo(index)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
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
          onClick={handleSubmit}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md font-medium"
        >
          Continue
        </button>
      </div>
    </div>
  )
}