/**
 * BuildingWithHushh - useGeneration Hook
 * React hook for managing genetic code generation with real-time updates
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { 
  bwhApiClient, 
  GenerateRequest, 
  GenerationStatus, 
  GeneticVariant 
} from '../services/bwhApiClient';
import { 
  BWHStreamHandler, 
  StreamEvent,
  createStreamHandler 
} from '../services/bwhStreamHandler';
import { trackBWHEvent, trackGenerationStarted, trackGenerationCompleted } from '../services/trackEvent';

// ============================================================================
// Types
// ============================================================================

export interface GenerationState {
  isGenerating: boolean;
  isConnected: boolean;
  generationId: string | null;
  status: GenerationStatus['status'];
  phase: GenerationStatus['current_phase'];
  progress: number;
  population: GeneticVariant[];
  bestVariant: GeneticVariant | null;
  finalFiles: Record<string, string>;
  previewUrl: string | null;
  error: string | null;
  message: string;
}

export interface UseGenerationReturn extends GenerationState {
  startGeneration: (prompt: string, options?: GenerationOptions) => Promise<void>;
  cancelGeneration: () => void;
  selectVariant: (variantId: string) => void;
  iterateOnBest: (newPrompt: string) => Promise<void>;
  reset: () => void;
}

export interface GenerationOptions {
  techStack?: 'react-tailwind' | 'react-chakra' | 'vanilla-css';
  stylePreferences?: Record<string, unknown>;
  projectId?: string;
}

// ============================================================================
// Initial State
// ============================================================================

const initialState: GenerationState = {
  isGenerating: false,
  isConnected: false,
  generationId: null,
  status: 'pending',
  phase: 'initializing',
  progress: 0,
  population: [],
  bestVariant: null,
  finalFiles: {},
  previewUrl: null,
  error: null,
  message: '',
};

// ============================================================================
// Hook Implementation
// ============================================================================

export const useGeneration = (userId: string): UseGenerationReturn => {
  const [state, setState] = useState<GenerationState>(initialState);
  const streamHandlerRef = useRef<BWHStreamHandler | null>(null);
  const projectIdRef = useRef<string | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamHandlerRef.current) {
        streamHandlerRef.current.disconnect();
      }
    };
  }, []);

  /**
   * Update state with partial values
   */
  const updateState = useCallback((updates: Partial<GenerationState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  /**
   * Handle SSE stream updates
   */
  const handleStreamUpdate = useCallback((data: StreamEvent['data']) => {
    updateState({
      status: data.status as GenerationStatus['status'],
      phase: data.phase as GenerationStatus['current_phase'],
      progress: data.progress,
      population: data.population,
      bestVariant: data.best_variant,
      message: data.message,
    });
  }, [updateState]);

  /**
   * Handle SSE stream completion
   */
  const handleStreamComplete = useCallback((data: StreamEvent['data']) => {
    updateState({
      isGenerating: false,
      isConnected: false,
      status: 'complete',
      phase: 'finalized',
      progress: 1,
      population: data.population,
      bestVariant: data.best_variant,
      finalFiles: data.best_variant?.files || {},
      previewUrl: data.best_variant?.execution_result?.preview_url as string || null,
      message: 'Generation complete!',
    });

    // Track completion event
    trackGenerationCompleted(
      userId, 
      state.generationId || 'unknown',
      state.generationId || 'unknown',
      0,
      true
    );
  }, [updateState, userId, state.generationId]);

  /**
   * Handle SSE stream errors
   */
  const handleStreamError = useCallback((error: Error | StreamEvent['data']) => {
    const errorMessage = error instanceof Error 
      ? error.message 
      : (error as StreamEvent['data']).error_message || 'Unknown error';

    updateState({
      isGenerating: false,
      isConnected: false,
      status: 'error',
      error: errorMessage,
      message: `Error: ${errorMessage}`,
    });
  }, [updateState]);

  /**
   * Start a new generation
   */
  const startGeneration = useCallback(async (
    prompt: string,
    options: GenerationOptions = {}
  ): Promise<void> => {
    // Reset state
    updateState({
      ...initialState,
      isGenerating: true,
      message: 'Starting generation...',
    });

    try {
      // Build request
      const request: GenerateRequest = {
        prompt,
        user_id: userId,
        tech_stack: options.techStack || 'react-tailwind',
        style_preferences: options.stylePreferences || {},
        project_id: options.projectId,
      };

      // Track event
      await trackGenerationStarted(userId, options.projectId || 'new', prompt);

      // Start generation
      const response = await bwhApiClient.startGeneration(request);
      
      projectIdRef.current = response.generation_id;
      
      updateState({
        generationId: response.generation_id,
        status: response.status,
        phase: response.current_phase,
        progress: response.progress,
        message: response.message,
      });

      // Connect to SSE stream
      const streamUrl = bwhApiClient.getStreamUrl(response.generation_id);
      
      streamHandlerRef.current = createStreamHandler(streamUrl, {
        onConnect: () => {
          updateState({ isConnected: true });
        },
        onUpdate: handleStreamUpdate,
        onComplete: handleStreamComplete,
        onError: handleStreamError,
        onDisconnect: () => {
          updateState({ isConnected: false });
        },
      });

      streamHandlerRef.current.connect();

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to start generation';
      updateState({
        isGenerating: false,
        status: 'error',
        error: errorMessage,
        message: errorMessage,
      });
    }
  }, [userId, updateState, handleStreamUpdate, handleStreamComplete, handleStreamError]);

  /**
   * Cancel ongoing generation
   */
  const cancelGeneration = useCallback(() => {
    if (streamHandlerRef.current) {
      streamHandlerRef.current.disconnect();
      streamHandlerRef.current = null;
    }

    updateState({
      isGenerating: false,
      isConnected: false,
      message: 'Generation cancelled',
    });
  }, [updateState]);

  /**
   * Select a specific variant as the best
   */
  const selectVariant = useCallback((variantId: string) => {
    const variant = state.population.find(v => v.id === variantId);
    if (variant) {
      updateState({
        bestVariant: variant,
        finalFiles: variant.files,
      });
    }
  }, [state.population, updateState]);

  /**
   * Iterate on the best variant with a new prompt
   */
  const iterateOnBest = useCallback(async (newPrompt: string): Promise<void> => {
    if (!state.bestVariant || !state.generationId) {
      updateState({ error: 'No variant to iterate on' });
      return;
    }

    await startGeneration(newPrompt, {
      projectId: projectIdRef.current || undefined,
    });
  }, [state.bestVariant, state.generationId, startGeneration, updateState]);

  /**
   * Reset to initial state
   */
  const reset = useCallback(() => {
    if (streamHandlerRef.current) {
      streamHandlerRef.current.disconnect();
      streamHandlerRef.current = null;
    }
    projectIdRef.current = null;
    setState(initialState);
  }, []);

  return {
    ...state,
    startGeneration,
    cancelGeneration,
    selectVariant,
    iterateOnBest,
    reset,
  };
};

export default useGeneration;
