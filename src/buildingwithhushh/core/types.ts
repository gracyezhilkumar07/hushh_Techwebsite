/**
 * BuildingWithHushh Core Types
 * All TypeScript interfaces and types for the product
 */

// User related types
export interface BWHUser {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  createdAt: Date;
  lastSignInAt?: Date;
}

// Event tracking types
export interface BWHEvent {
  id?: string;
  userId: string;
  eventType: string;
  eventData?: Record<string, unknown>;
  pageUrl?: string;
  userAgent?: string;
  ipAddress?: string;
  sessionId?: string;
  createdAt?: Date;
}

// User credits/subscription
export interface BWHUserCredits {
  id: string;
  userId: string;
  creditsRemaining: number;
  creditsUsed: number;
  plan: 'free' | 'pro' | 'enterprise';
  planExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Project related types (for future use)
export interface BWHProject {
  id: string;
  userId: string;
  name: string;
  description?: string;
  originalPrompt: string;
  status: 'draft' | 'generating' | 'ready' | 'published';
  templateId?: string;
  publishedUrl?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

// Generation related types (for future use)
export interface BWHGeneration {
  id: string;
  projectId: string;
  userId: string;
  prompt: string;
  generatedHtml?: string;
  generatedCss?: string;
  generatedJs?: string;
  generatedReact?: string;
  aiModel: string;
  generationTimeMs?: number;
  tokenUsage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  status: 'pending' | 'generating' | 'completed' | 'failed';
  errorMessage?: string;
  createdAt: Date;
}

// Auth state
export interface BWHAuthState {
  user: BWHUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

// Page props
export interface BWHPageProps {
  title?: string;
  description?: string;
}

// Analytics metadata
export interface BWHEventMetadata {
  device?: 'mobile' | 'tablet' | 'desktop';
  platform?: 'web' | 'ios' | 'android';
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  [key: string]: unknown;
}
