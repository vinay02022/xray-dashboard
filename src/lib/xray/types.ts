/**
 * X-Ray SDK Types
 * General-purpose types for decision debugging in multi-step pipelines
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Input for logging a step - what developers provide
 */
export interface XRayStepInput {
  /** Name of the step (e.g., "keyword_generation", "apply_filters") */
  name: string;
  /** Input data for this step */
  input: Record<string, any>;
  /** Output data from this step */
  output?: Record<string, any>;
  /** Human-readable explanation of why this decision was made */
  reasoning?: string;
  /** Additional metadata (e.g., filter results, scores, counts) */
  metadata?: Record<string, any>;
}

/**
 * A recorded step in the X-Ray session
 */
export interface XRayStep {
  /** Unique identifier for this step */
  id: string;
  /** Name of the step */
  name: string;
  /** Input data for this step */
  input: Record<string, any>;
  /** Output data from this step */
  output?: Record<string, any>;
  /** Human-readable explanation of the decision */
  reasoning?: string;
  /** Additional metadata */
  metadata?: Record<string, any>;
  /** Unix timestamp when this step was logged */
  timestamp: number;
  /** Duration of this step in milliseconds (if measured) */
  duration?: number;
}

/**
 * Status of an X-Ray session
 */
export type XRaySessionStatus = 'running' | 'completed' | 'failed';

/**
 * A complete X-Ray session containing all steps
 */
export interface XRaySessionData {
  /** Unique identifier for this session */
  id: string;
  /** Name of the pipeline/session (e.g., "competitor_selection") */
  name: string;
  /** Ordered list of steps in this session */
  steps: XRayStep[];
  /** Current status of the session */
  status: XRaySessionStatus;
  /** Unix timestamp when session was created */
  createdAt: number;
  /** Unix timestamp when session was completed */
  completedAt?: number;
  /** Error message if session failed */
  error?: string;
}

/**
 * Options for creating a new X-Ray session
 */
export interface XRaySessionOptions {
  /** Name of the pipeline/session */
  name: string;
  /** Optional custom ID (auto-generated if not provided) */
  id?: string;
}
