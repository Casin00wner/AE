export const config = {
  database: {
    url: process.env.DATABASE_URL!,
  },
  auth: {
    secret: process.env.NEXTAUTH_SECRET!,
    url: process.env.NEXTAUTH_URL!,
  },
  stackone: {
    apiKey: process.env.STACKONE_API_KEY!,
    baseUrl: process.env.STACKONE_BASE_URL || 'https://api.stackone.com',
  },
  salesIntelligence: {
    zoominfo: {
      apiKey: process.env.ZOOMINFO_API_KEY,
    },
    cognism: {
      apiKey: process.env.COGNISM_API_KEY,
    },
    apollo: {
      apiKey: process.env.APOLLO_API_KEY,
    },
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
  },
  upload: {
    maxSize: parseInt(process.env.UPLOAD_MAX_SIZE || '10485760'), // 10MB default
    allowedTypes: (process.env.ALLOWED_FILE_TYPES || 'pdf,doc,docx,txt,md').split(','),
  },
  analytics: {
    enabled: process.env.ANALYTICS_ENABLED === 'true',
    privacyMode: process.env.PRIVACY_MODE === 'true',
  },
  attio: {
    apiKey: process.env.ATTIO_API_KEY,
    baseUrl: process.env.ATTIO_BASE_URL || 'https://api.attio.com/v2',
    webhookSecret: process.env.ATTIO_WEBHOOK_SECRET,
    enabled: process.env.ATTIO_ENABLED === 'true',
  },
} as const