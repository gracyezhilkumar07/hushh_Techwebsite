import { useState, useEffect, useCallback, useRef } from 'react';
import { Variant } from '../presentation/components/GeneticSelector';
import { BWH_CONSTANTS } from '../core/constants';

const API_URL = BWH_CONSTANTS.API_URL;

export interface EvolutionMessage {
  timestamp: Date;
  text: string;
  type: 'info' | 'success' | 'error' | 'progress';
}

export interface EvolutionState {
  status: 'idle' | 'pending' | 'routing' | 'planning' | 'spawning' | 'building' | 'judging' | 'completed' | 'failed';
  phase: string;
  progress: number;
  population: Variant[];
  bestVariant: Variant | null;
}

interface UseEvolutionStreamReturn {
  // State
  messages: EvolutionMessage[];
  progress: number;
  variations: Variant[];
  isComplete: boolean;
  status: EvolutionState['status'];
  phase: string;
  bestVariant: Variant | null;
  error: string | null;
  
  // Actions
  startStream: (generationId: string) => void;
  stopStream: () => void;
  clearMessages: () => void;
}

/**
 * useEvolutionStream - SSE Hook for Genetic Evolution
 * 
 * Connects to the Cloud Run backend's SSE endpoint and
 * streams real-time updates as the AI generates variations.
 */
export function useEvolutionStream(): UseEvolutionStreamReturn {
  // State
  const [messages, setMessages] = useState<EvolutionMessage[]>([]);
  const [progress, setProgress] = useState(0);
  const [variations, setVariations] = useState<Variant[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [status, setStatus] = useState<EvolutionState['status']>('idle');
  const [phase, setPhase] = useState('');
  const [bestVariant, setBestVariant] = useState<Variant | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Refs
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Add a message to the log
  const addMessage = useCallback((text: string, type: EvolutionMessage['type'] = 'info') => {
    setMessages(prev => [...prev, { 
      timestamp: new Date(), 
      text, 
      type 
    }]);
  }, []);

  // Clear all messages
  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  // Stop the current stream
  const stopStream = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  }, []);

  // Start streaming from a generation
  const startStream = useCallback((generationId: string) => {
    // Reset state
    setProgress(0);
    setVariations([]);
    setIsComplete(false);
    setStatus('pending');
    setPhase('initializing');
    setBestVariant(null);
    setError(null);
    clearMessages();
    
    // Close any existing connection
    stopStream();
    
    // Add initial message
    addMessage('🧬 Connecting to genetic evolution stream...', 'info');
    
    // Create SSE connection
    const url = `${API_URL}/api/v1/generate/${generationId}/stream`;
    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;

    // Handle incoming messages
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        // Update status
        if (data.status) {
          setStatus(data.status);
        }
        
        // Update phase
        if (data.phase) {
          setPhase(data.phase);
          addMessage(`📍 Phase: ${data.phase}`, 'info');
        }
        
        // Update progress
        if (data.progress !== undefined) {
          setProgress(data.progress);
        }

        // Update message log
        if (data.message) {
          const messageType: EvolutionMessage['type'] = 
            data.status === 'failed' ? 'error' :
            data.status === 'completed' ? 'success' : 'progress';
          addMessage(data.message, messageType);
        }

        // Update genetic variations
        if (data.population && Array.isArray(data.population)) {
          const variants: Variant[] = data.population.map((p: any, i: number) => ({
            id: p.id || `variant-${i}`,
            name: p.name || `Variation ${String.fromCharCode(65 + i)}`,
            previewUrl: p.screenshot_url || p.previewUrl || '',
            score: p.fitness_score || p.score || 0,
            status: p.status === 'completed' ? 'completed' : 
                   p.status === 'error' ? 'error' : 'pending',
            code: p.code || p.files || {}
          }));
          setVariations(variants);
        }

        // Handle best variant
        if (data.best_variant) {
          setBestVariant({
            id: data.best_variant.id || 'winner',
            name: data.best_variant.name || 'Winner',
            previewUrl: data.best_variant.screenshot_url || '',
            score: data.best_variant.fitness_score || 0,
            status: 'completed',
            code: data.best_variant.code || data.best_variant.files || {}
          });
        }

        // Check if complete
        if (data.status === 'completed') {
          setIsComplete(true);
          addMessage('✅ Evolution complete! Winner selected.', 'success');
          eventSource.close();
        }
        
        // Check if failed
        if (data.status === 'failed') {
          setError(data.message || 'Generation failed');
          addMessage(`❌ ${data.message || 'Generation failed'}`, 'error');
          eventSource.close();
        }
      } catch (err) {
        console.error('Error parsing SSE message:', err);
      }
    };

    // Handle errors
    eventSource.onerror = (err) => {
      console.error('SSE Error:', err);
      
      // Only show error if we're not complete
      if (!isComplete && eventSourceRef.current) {
        addMessage('⚠️ Connection interrupted. Reconnecting...', 'error');
        
        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          if (!isComplete) {
            startStream(generationId);
          }
        }, 3000);
      }
      
      eventSource.close();
    };

    // Handle open
    eventSource.onopen = () => {
      addMessage('✅ Connected to evolution stream', 'success');
    };

  }, [addMessage, clearMessages, stopStream, isComplete]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  return {
    messages,
    progress,
    variations,
    isComplete,
    status,
    phase,
    bestVariant,
    error,
    startStream,
    stopStream,
    clearMessages
  };
}

export default useEvolutionStream;
