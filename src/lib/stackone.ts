import { config } from './config'

export class StackOneService {
  private apiKey: string
  private baseUrl: string

  constructor() {
    this.apiKey = config.stackone.apiKey
    this.baseUrl = config.stackone.baseUrl
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`StackOne API error: ${response.status} ${response.statusText}`)
    }

    return response.json()
  }

  // Document processing methods
  async uploadDocument(file: File, metadata?: any) {
    const formData = new FormData()
    formData.append('file', file)
    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata))
    }

    return this.makeRequest('/documents/upload', {
      method: 'POST',
      body: formData,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        // Don't set Content-Type for FormData
      },
    })
  }

  async processDocument(documentId: string) {
    return this.makeRequest(`/documents/${documentId}/process`, {
      method: 'POST',
    })
  }

  async extractTerms(documentId: string) {
    return this.makeRequest(`/documents/${documentId}/extract-terms`)
  }

  async getDocumentContent(documentId: string) {
    return this.makeRequest(`/documents/${documentId}/content`)
  }

  // Website content extraction
  async extractWebsiteContent(url: string) {
    return this.makeRequest('/content/extract', {
      method: 'POST',
      body: JSON.stringify({ url }),
    })
  }

  // YouTube video processing
  async processYouTubeVideo(videoUrl: string) {
    return this.makeRequest('/content/youtube', {
      method: 'POST',
      body: JSON.stringify({ url: videoUrl }),
    })
  }

  // Customer intelligence synthesis
  async synthesizeCustomerIntelligence(data: {
    companyName: string
    domain: string
    industry: string
    documents: string[]
    websites: string[]
    videos: string[]
  }) {
    return this.makeRequest('/intelligence/synthesize', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // Search and retrieval
  async searchDocuments(query: string, filters?: any) {
    const params = new URLSearchParams({ query })
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        params.append(key, String(value))
      })
    }

    return this.makeRequest(`/documents/search?${params}`)
  }

  // Document integration methods

  // Connection management
  async validateConnection(connectionId: string) {
    return this.makeRequest(`/documents/connections/${connectionId}/validate`)
  }

  async getConnectionDocuments(connectionId: string) {
    return this.makeRequest(`/documents/connections/${connectionId}/documents`)
  }

  async extractTermsFromContent(content: string, title: string, context: string = 'sales_glossary') {
    return this.makeRequest('/documents/extract-terms', {
      method: 'POST',
      body: JSON.stringify({
        content,
        title,
        context
      })
    })
  }

  // Webhook management
  async createWebhook(connectionId: string, webhookUrl: string, events: string[]) {
    return this.makeRequest(`/documents/connections/${connectionId}/webhooks`, {
      method: 'POST',
      body: JSON.stringify({
        url: webhookUrl,
        events
      })
    })
  }

  async deleteWebhook(connectionId: string, webhookId: string) {
    return this.makeRequest(`/documents/connections/${connectionId}/webhooks/${webhookId}`, {
      method: 'DELETE'
    })
  }

  // File picker integration
  async getFilePicker(connectionId: string, sourceType: string) {
    return this.makeRequest(`/documents/connections/${connectionId}/picker`, {
      method: 'POST',
      body: JSON.stringify({
        sourceType,
        multiSelect: true,
        fileTypes: ['document', 'spreadsheet', 'presentation']
      })
    })
  }

  async getSelectedFiles(connectionId: string, selectionId: string) {
    return this.makeRequest(`/documents/connections/${connectionId}/picker/${selectionId}/files`)
  }
}

export const stackOneService = new StackOneService()