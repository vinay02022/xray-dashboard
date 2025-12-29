/**
 * XRaySession - Core class for recording decision steps
 *
 * Usage:
 * ```typescript
 * const session = new XRaySession({ name: "competitor_selection" });
 *
 * session.logStep({
 *   name: "keyword_generation",
 *   input: { product_title: "..." },
 *   output: { keywords: ["..."] },
 *   reasoning: "Extracted key product attributes"
 * });
 *
 * session.finish();
 * ```
 */

import { v4 as uuidv4 } from 'uuid';
import {
  XRaySessionData,
  XRaySessionOptions,
  XRayStep,
  XRayStepInput
} from './types';
import { xrayStore } from './store';

export class XRaySession {
  private data: XRaySessionData;
  private stepStartTimes: Map<string, number> = new Map();

  constructor(options: XRaySessionOptions) {
    this.data = {
      id: options.id || uuidv4(),
      name: options.name,
      steps: [],
      status: 'running',
      createdAt: Date.now(),
    };
  }

  /**
   * Get the session ID
   */
  getId(): string {
    return this.data.id;
  }

  /**
   * Get the current session data
   */
  getData(): XRaySessionData {
    return { ...this.data, steps: [...this.data.steps] };
  }

  /**
   * Log a step in the decision process
   * @param step - The step data to log
   * @returns The step ID for future reference
   */
  logStep(step: XRayStepInput): string {
    const stepId = uuidv4();
    const timestamp = Date.now();

    const xrayStep: XRayStep = {
      id: stepId,
      name: step.name,
      input: step.input,
      output: step.output,
      reasoning: step.reasoning,
      metadata: step.metadata,
      timestamp,
    };

    this.data.steps.push(xrayStep);
    this.stepStartTimes.set(stepId, timestamp);

    return stepId;
  }

  /**
   * Start a step (for measuring duration)
   * Use with endStep() to automatically calculate duration
   */
  startStep(name: string, input: Record<string, unknown>): string {
    const stepId = uuidv4();
    const timestamp = Date.now();

    const xrayStep: XRayStep = {
      id: stepId,
      name,
      input,
      timestamp,
    };

    this.data.steps.push(xrayStep);
    this.stepStartTimes.set(stepId, timestamp);

    return stepId;
  }

  /**
   * End a step and record its output
   */
  endStep(
    stepId: string,
    output: Record<string, unknown>,
    reasoning?: string,
    metadata?: Record<string, unknown>
  ): void {
    const step = this.data.steps.find(s => s.id === stepId);
    if (!step) {
      console.warn(`Step ${stepId} not found`);
      return;
    }

    const startTime = this.stepStartTimes.get(stepId);
    if (startTime) {
      step.duration = Date.now() - startTime;
    }

    step.output = output;
    if (reasoning) step.reasoning = reasoning;
    if (metadata) step.metadata = metadata;
  }

  /**
   * Update an existing step with new data
   */
  updateStep(stepId: string, updates: Partial<XRayStepInput>): void {
    const step = this.data.steps.find(s => s.id === stepId);
    if (!step) {
      console.warn(`Step ${stepId} not found`);
      return;
    }

    if (updates.output !== undefined) step.output = updates.output;
    if (updates.reasoning !== undefined) step.reasoning = updates.reasoning;
    if (updates.metadata !== undefined) step.metadata = updates.metadata;
    if (updates.input !== undefined) step.input = updates.input;
    if (updates.name !== undefined) step.name = updates.name;
  }

  /**
   * Mark the session as completed and save to store
   */
  finish(): XRaySessionData {
    this.data.status = 'completed';
    this.data.completedAt = Date.now();
    xrayStore.saveSession(this.data);
    return this.getData();
  }

  /**
   * Mark the session as failed with an error message
   */
  fail(error: string): XRaySessionData {
    this.data.status = 'failed';
    this.data.error = error;
    this.data.completedAt = Date.now();
    xrayStore.saveSession(this.data);
    return this.getData();
  }

  /**
   * Save the current session state without marking it complete
   * Useful for long-running sessions or checkpointing
   */
  save(): void {
    xrayStore.saveSession(this.data);
  }

  /**
   * Get the duration of the session in milliseconds
   */
  getDuration(): number | null {
    if (this.data.completedAt) {
      return this.data.completedAt - this.data.createdAt;
    }
    return null;
  }

  /**
   * Get the number of steps in the session
   */
  getStepCount(): number {
    return this.data.steps.length;
  }
}

export default XRaySession;
