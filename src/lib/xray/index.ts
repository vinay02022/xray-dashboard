/**
 * X-Ray SDK
 * A lightweight library for debugging multi-step decision pipelines
 *
 * Usage:
 * ```typescript
 * import { XRaySession } from '@/lib/xray';
 *
 * const session = new XRaySession({ name: "my_pipeline" });
 *
 * session.logStep({
 *   name: "step_1",
 *   input: { ... },
 *   output: { ... },
 *   reasoning: "Why this decision was made"
 * });
 *
 * session.finish();
 * ```
 */

// Main session class
export { XRaySession, default } from './XRaySession';

// Types
export type {
  XRayStep,
  XRayStepInput,
  XRaySessionData,
  XRaySessionOptions,
  XRaySessionStatus,
} from './types';

// Store (for API routes)
export { xrayStore } from './store';
