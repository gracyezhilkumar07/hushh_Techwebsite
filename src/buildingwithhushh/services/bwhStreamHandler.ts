/**
 * BuildingWithHushh SSE Stream Handler
 * Handles Server-Sent Events from the backend for real-time generation updates
 */

import { GeneticVariant } from './bwhApiClient';

// ============================================================================
// Types
// ============================================================================

export interface StreamEvent {
  event: 'update' | 'complete' | 'error';
  data: {
    status: string;
    phase: string;
    progress: number;
    population: GeneticVariant[];
    best_variant: GeneticVariant | null;
    message: string;
    error_message?: string;
  };
}

export interface StreamCallbacks {
  onUpdate?: (data: StreamEvent['data']) => void;
  onComplete?: (data: StreamEvent['data']) => void;
  onError?: (error: Error | StreamEvent['data']) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

// ============================================================================
// Stream Handler Class
// ============================================================================

export class BWHStreamHandler {
  private eventSource: EventSource | null = null;
  private url: string;
  private callbacks: StreamCallbacks;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectDelay = 1000;

  constructor(url: string, callbacks: StreamCallbacks) {
    this.url = url;
    this.callbacks = callbacks;
  }

  /**
   * Connect to the SSE stream
   */
  connect(): void {
    if (this.eventSource) {
      this.disconnect();
    }

    try {
      this.eventSource = new EventSource(this.url);

      this.eventSource.onopen = () => {
        this.reconnectAttempts = 0;
        this.callbacks.onConnect?.();
      };

      this.eventSource.onmessage = (event) => {
        this.handleMessage(event);
      };

      // Handle specific event types
      this.eventSource.addEventListener('update', (event) => {
        this.handleUpdate(event as MessageEvent);
      });

      this.eventSource.addEventListener('complete', (event) => {
        this.handleComplete(event as MessageEvent);
      });

      this.eventSource.addEventListener('error', (event) => {
        this.handleErrorEvent(event as MessageEvent);
      });

      this.eventSource.onerror = (error) => {
        this.handleConnectionError(error);
      };
    } catch (error) {
      this.callbacks.onError?.(error instanceof Error ? error : new Error('Failed to connect'));
    }
  }

  /**
   * Disconnect from the SSE stream
   */
  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
      this.callbacks.onDisconnect?.();
    }
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.eventSource?.readyState === EventSource.OPEN;
  }

  /**
   * Handle generic messages
   */
  private handleMessage(event: MessageEvent): void {
    try {
      const data = JSON.parse(event.data);
      this.callbacks.onUpdate?.(data);
    } catch (error) {
      console.error('[BWH Stream] Failed to parse message:', error);
    }
  }

  /**
   * Handle update events
   */
  private handleUpdate(event: MessageEvent): void {
    try {
      const data = JSON.parse(event.data);
      this.callbacks.onUpdate?.(data);
    } catch (error) {
      console.error('[BWH Stream] Failed to parse update:', error);
    }
  }

  /**
   * Handle complete events
   */
  private handleComplete(event: MessageEvent): void {
    try {
      const data = JSON.parse(event.data);
      this.callbacks.onComplete?.(data);
      this.disconnect(); // Automatically disconnect on completion
    } catch (error) {
      console.error('[BWH Stream] Failed to parse complete:', error);
    }
  }

  /**
   * Handle error events from the server
   */
  private handleErrorEvent(event: MessageEvent): void {
    try {
      const data = JSON.parse(event.data);
      this.callbacks.onError?.(data);
      this.disconnect();
    } catch (error) {
      console.error('[BWH Stream] Failed to parse error:', error);
    }
  }

  /**
   * Handle connection errors with retry logic
   */
  private handleConnectionError(error: Event): void {
    console.error('[BWH Stream] Connection error:', error);

    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`[BWH Stream] Reconnecting... (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      this.callbacks.onError?.(new Error('Max reconnection attempts reached'));
      this.disconnect();
    }
  }
}

// ============================================================================
// Factory Function
// ============================================================================

/**
 * Create a stream handler for a specific generation
 */
export const createStreamHandler = (
  streamUrl: string,
  callbacks: StreamCallbacks
): BWHStreamHandler => {
  return new BWHStreamHandler(streamUrl, callbacks);
};

// ============================================================================
// Hook-friendly async generator
// ============================================================================

/**
 * Async generator for consuming SSE events in a for-await loop
 */
export async function* streamGeneration(
  streamUrl: string
): AsyncGenerator<StreamEvent['data'], void, unknown> {
  const eventSource = new EventSource(streamUrl);
  const queue: StreamEvent['data'][] = [];
  let resolve: ((value: IteratorResult<StreamEvent['data'], void>) => void) | null = null;
  let reject: ((error: Error) => void) | null = null;
  let done = false;

  const handleEvent = (event: MessageEvent) => {
    try {
      const data = JSON.parse(event.data);
      if (resolve) {
        resolve({ value: data, done: false });
        resolve = null;
      } else {
        queue.push(data);
      }
    } catch (error) {
      console.error('[BWH Stream Generator] Parse error:', error);
    }
  };

  const handleComplete = (event: MessageEvent) => {
    try {
      const data = JSON.parse(event.data);
      if (resolve) {
        resolve({ value: data, done: false });
      } else {
        queue.push(data);
      }
      done = true;
      eventSource.close();
      if (resolve) {
        resolve({ value: undefined, done: true });
      }
    } catch (error) {
      console.error('[BWH Stream Generator] Complete parse error:', error);
    }
  };

  const handleError = (error: Event) => {
    done = true;
    eventSource.close();
    if (reject) {
      reject(new Error('Stream connection error'));
    }
  };

  eventSource.addEventListener('update', handleEvent);
  eventSource.addEventListener('complete', handleComplete);
  eventSource.addEventListener('error', handleError as EventListener);
  eventSource.onerror = handleError;

  try {
    while (!done) {
      if (queue.length > 0) {
        yield queue.shift()!;
      } else {
        const result = await new Promise<IteratorResult<StreamEvent['data'], void>>(
          (res, rej) => {
            resolve = res;
            reject = rej;
          }
        );
        if (result.done) break;
        yield result.value;
      }
    }
  } finally {
    eventSource.close();
  }
}

export default BWHStreamHandler;
