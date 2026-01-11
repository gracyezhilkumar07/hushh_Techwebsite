/**
 * BuildingWithHushh Event Tracking Service
 * Logs all user actions to Supabase for analytics
 */

import { v5 as uuidv5 } from 'uuid';
import config from '../../resources/config/config';
import { BWH_CONSTANTS } from '../core/constants';
import { BWHEvent, BWHEventMetadata } from '../core/types';

// Namespace for generating deterministic UUIDs for anonymous users
const ANONYMOUS_NAMESPACE = '6ba7b810-9dad-11d1-80b4-00c04fd430c8'; // DNS namespace

/**
 * Convert user ID to valid UUID format
 * - If already a valid UUID, returns as-is
 * - If "anonymous" or empty, generates a deterministic UUID
 */
const normalizeUserId = (userId: string | undefined | null): string => {
  // UUID v4 regex pattern
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  
  if (!userId || userId === 'anonymous' || userId.trim() === '') {
    // Generate deterministic UUID for anonymous users
    // Uses same namespace as backend: "anonymous.buildingwithhushh.ai"
    return uuidv5('anonymous.buildingwithhushh.ai', ANONYMOUS_NAMESPACE);
  }
  
  // If already a valid UUID, return as-is
  if (uuidPattern.test(userId)) {
    return userId;
  }
  
  // For any other string (like email), generate deterministic UUID from it
  return uuidv5(userId, ANONYMOUS_NAMESPACE);
};

/**
 * Generate a session ID for tracking user sessions
 */
const getSessionId = (): string => {
  const key = 'bwh_session_id';
  let sessionId = sessionStorage.getItem(key);
  
  if (!sessionId) {
    sessionId = `bwh_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    sessionStorage.setItem(key, sessionId);
  }
  
  return sessionId;
};

/**
 * Get device type from user agent
 */
const getDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
  const ua = navigator.userAgent;
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return 'tablet';
  }
  if (/Mobile|iP(hone|od)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
};

/**
 * Track an event for BuildingWithHushh
 * Stores in bwh_events table
 */
export const trackBWHEvent = async (
  event: Omit<BWHEvent, 'id' | 'createdAt'>,
  metadata?: BWHEventMetadata
): Promise<void> => {
  try {
    const supabase = config.supabaseClient;
    if (!supabase) {
      console.warn('[BWH] Supabase not initialized, skipping event tracking');
      return;
    }

    // Normalize user_id to valid UUID (handles "anonymous" case)
    const normalizedUserId = normalizeUserId(event.userId);
    
    const eventData = {
      user_id: normalizedUserId,
      event_type: event.eventType,
      event_data: {
        ...event.eventData,
        ...metadata,
      },
      page_url: event.pageUrl || window.location.href,
      user_agent: event.userAgent || navigator.userAgent,
      session_id: event.sessionId || getSessionId(),
      metadata: {
        device: getDeviceType(),
        platform: 'web',
        referrer: document.referrer || null,
        timestamp: new Date().toISOString(),
        productId: BWH_CONSTANTS.PRODUCT_ID,
        ...metadata,
      },
    };

    const { error } = await supabase
      .from('bwh_events')
      .insert(eventData);

    if (error) {
      console.error('[BWH] Event tracking error:', error);
    } else {
      console.log('[BWH] Event tracked:', event.eventType);
    }
  } catch (err) {
    console.error('[BWH] Failed to track event:', err);
  }
};

/**
 * Track page view
 */
export const trackPageView = async (
  userId: string,
  pageName: string,
  additionalData?: Record<string, unknown>
): Promise<void> => {
  await trackBWHEvent({
    userId,
    eventType: BWH_CONSTANTS.EVENTS.PAGE_VIEWED,
    eventData: {
      pageName,
      ...additionalData,
    },
  });
};

/**
 * Track user sign-up (first time)
 */
export const trackUserSignUp = async (
  userId: string,
  provider: string,
  email?: string
): Promise<void> => {
  await trackBWHEvent({
    userId,
    eventType: BWH_CONSTANTS.EVENTS.USER_SIGNED_UP,
    eventData: {
      provider,
      email,
      isNewUser: true,
    },
  });

  // Also track in user_product_usage for cross-product analytics
  try {
    const supabase = config.supabaseClient;
    if (supabase) {
      await supabase.rpc('track_product_usage', {
        p_user_id: userId,
        p_product_name: BWH_CONSTANTS.PRODUCT_ID,
        p_metadata: { first_signup: true, provider },
      });
    }
  } catch (err) {
    console.error('[BWH] Failed to track product usage:', err);
  }
};

/**
 * Track project creation (future use)
 */
export const trackProjectCreated = async (
  userId: string,
  projectId: string,
  projectName: string
): Promise<void> => {
  await trackBWHEvent({
    userId,
    eventType: BWH_CONSTANTS.EVENTS.PROJECT_CREATED,
    eventData: {
      projectId,
      projectName,
    },
  });
};

/**
 * Track generation started (future use)
 */
export const trackGenerationStarted = async (
  userId: string,
  projectId: string,
  prompt: string
): Promise<void> => {
  await trackBWHEvent({
    userId,
    eventType: BWH_CONSTANTS.EVENTS.GENERATION_STARTED,
    eventData: {
      projectId,
      promptLength: prompt.length,
      promptPreview: prompt.substring(0, 100),
    },
  });
};

/**
 * Track generation completed (future use)
 */
export const trackGenerationCompleted = async (
  userId: string,
  projectId: string,
  generationId: string,
  durationMs: number,
  success: boolean
): Promise<void> => {
  await trackBWHEvent({
    userId,
    eventType: BWH_CONSTANTS.EVENTS.GENERATION_COMPLETED,
    eventData: {
      projectId,
      generationId,
      durationMs,
      success,
    },
  });
};

export default {
  trackBWHEvent,
  trackPageView,
  trackUserSignUp,
  trackProjectCreated,
  trackGenerationStarted,
  trackGenerationCompleted,
};
