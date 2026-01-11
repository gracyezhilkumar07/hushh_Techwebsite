/**
 * BuildingWithHushh API Client
 * Typed service to communicate with the BWH Genetic Agent backend (Cloud Run)
 */

import { BWH_CONSTANTS } from '../core/constants';

// ============================================================================
// Types
// ============================================================================

export interface GenerateRequest {
  prompt: string;
  project_id?: string;
  user_id: string;
  style_preferences?: Record<string, unknown>;
  tech_stack?: 'react-tailwind' | 'react-chakra' | 'vanilla-css';
}

export interface GeneticVariant {
  id: string;
  files: Record<string, string>;
  fitness: number;
  screenshot_url?: string;
  console_errors: string[];
  execution_result?: Record<string, unknown>;
}

export interface GenerationStatus {
  generation_id: string;
  status: 'pending' | 'spawning' | 'evaluating' | 'evolving' | 'complete' | 'error';
  current_phase: 'initializing' | 'routing' | 'architecting' | 'spawning' | 'executing' | 'evaluating' | 'selecting' | 'fixing' | 'finalized' | 'failed';
  progress: number;
  population: GeneticVariant[];
  best_variant: GeneticVariant | null;
  message: string;
  created_at: string;
  updated_at: string;
  error_message?: string;
}

export interface ProjectResponse {
  project_id: string;
  name: string;
  files: Record<string, string>;
  preview_url?: string;
  generation_history: string[];
}

export interface HealthResponse {
  status: string;
  service: string;
  gcp_project: string;
  models: {
    coder: string;
    vision_judge: string;
  };
}

// ============================================================================
// API Client
// ============================================================================

const API_URL = BWH_CONSTANTS.API_URL;

/**
 * Check if the backend is healthy
 */
export const checkHealth = async (): Promise<HealthResponse> => {
  const response = await fetch(`${API_URL}${BWH_CONSTANTS.API_ENDPOINTS.HEALTH}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Health check failed: ${response.statusText}`);
  }

  return response.json();
};

/**
 * Start a new genetic code generation
 * Returns immediately with generation_id, runs evolution in background
 */
export const startGeneration = async (request: GenerateRequest): Promise<GenerationStatus> => {
  const response = await fetch(`${API_URL}${BWH_CONSTANTS.API_ENDPOINTS.GENERATE}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Generation failed: ${response.statusText}`);
  }

  return response.json();
};

/**
 * Get current status of a generation
 */
export const getGenerationStatus = async (generationId: string): Promise<GenerationStatus> => {
  const endpoint = BWH_CONSTANTS.API_ENDPOINTS.GENERATE_STATUS.replace('{id}', generationId);
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Generation not found');
    }
    throw new Error(`Failed to get status: ${response.statusText}`);
  }

  return response.json();
};

/**
 * Get project details including files
 */
export const getProject = async (projectId: string): Promise<ProjectResponse> => {
  const endpoint = BWH_CONSTANTS.API_ENDPOINTS.PROJECT.replace('{id}', projectId);
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Project not found');
    }
    throw new Error(`Failed to get project: ${response.statusText}`);
  }

  return response.json();
};

/**
 * Iterate on an existing project with a new prompt
 */
export const iterateProject = async (
  projectId: string, 
  request: GenerateRequest
): Promise<GenerationStatus> => {
  const endpoint = BWH_CONSTANTS.API_ENDPOINTS.PROJECT_ITERATE.replace('{id}', projectId);
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Iteration failed: ${response.statusText}`);
  }

  return response.json();
};

/**
 * Get the SSE stream URL for a generation
 */
export const getStreamUrl = (generationId: string): string => {
  const endpoint = BWH_CONSTANTS.API_ENDPOINTS.GENERATE_STREAM.replace('{id}', generationId);
  return `${API_URL}${endpoint}`;
};

// ============================================================================
// Export default client object
// ============================================================================

export const bwhApiClient = {
  checkHealth,
  startGeneration,
  getGenerationStatus,
  getProject,
  iterateProject,
  getStreamUrl,
};

export default bwhApiClient;
