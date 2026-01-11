/**
 * BuildingWithHushh Core Constants
 * Branding, colors, and product-specific configuration
 */

export const BWH_CONSTANTS = {
  // Product Info
  PRODUCT_NAME: 'BuildingWithHushh',
  PRODUCT_TAGLINE: 'Build websites with AI in seconds',
  PRODUCT_DESCRIPTION: 'Describe what you want, and we\'ll create it for you',
  
  // Routes
  ROUTES: {
    LANDING: '/buildingwithhushh',
    LOGIN: '/buildingwithhushh/login',
    SIGNUP: '/buildingwithhushh/signup',
    DASHBOARD: '/buildingwithhushh/dashboard',
    EDITOR: '/buildingwithhushh/editor',
    PREVIEW: '/buildingwithhushh/preview',
    AUTH_CALLBACK: '/auth/callback',
  },
  
  // Branding Colors (different from main hushh.ai)
  COLORS: {
    PRIMARY: '#8B5CF6',       // Purple
    PRIMARY_DARK: '#7C3AED',
    SECONDARY: '#06B6D4',     // Cyan
    BACKGROUND: '#0F0F23',    // Dark blue-black
    SURFACE: '#1A1A2E',
    TEXT_PRIMARY: '#FFFFFF',
    TEXT_SECONDARY: '#A0A0B0',
    ACCENT: '#F472B6',        // Pink accent
  },
  
  // Gradients
  GRADIENTS: {
    HERO: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 50%, #F472B6 100%)',
    BUTTON: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
    CARD: 'linear-gradient(180deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.05) 100%)',
  },
  
  // API/Database
  DB_PREFIX: 'bwh_',          // Table prefix for isolation
  PRODUCT_ID: 'buildingwithhushh',
  
  // Backend API (Cloud Run)
  API_URL: 'https://bwh-genetic-agent-53407187172.us-central1.run.app',
  API_ENDPOINTS: {
    HEALTH: '/health',
    GENERATE: '/api/v1/generate',
    GENERATE_STREAM: '/api/v1/generate/{id}/stream',
    GENERATE_STATUS: '/api/v1/generate/{id}',
    PROJECT: '/api/v1/projects/{id}',
    PROJECT_ITERATE: '/api/v1/projects/{id}/iterate',
  },
  
  // Event Types for Analytics
  EVENTS: {
    USER_SIGNED_UP: 'user_signed_up',
    USER_SIGNED_IN: 'user_signed_in',
    USER_SIGNED_OUT: 'user_signed_out',
    PAGE_VIEWED: 'page_viewed',
    PROJECT_CREATED: 'project_created',
    GENERATION_STARTED: 'generation_started',
    GENERATION_COMPLETED: 'generation_completed',
    PROJECT_PUBLISHED: 'project_published',
  },
} as const;

export type BWHEventType = typeof BWH_CONSTANTS.EVENTS[keyof typeof BWH_CONSTANTS.EVENTS];

export default BWH_CONSTANTS;
