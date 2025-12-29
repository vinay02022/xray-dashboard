/**
 * X-Ray Session Store
 * In-memory storage for X-Ray sessions
 * Note: Data is lost on server restart - suitable for demo purposes
 */

import { XRaySessionData } from './types';

/**
 * In-memory store for X-Ray sessions
 * Uses a Map for O(1) lookups by ID
 */
class XRayStore {
  private sessions: Map<string, XRaySessionData> = new Map();

  /**
   * Get all sessions, sorted by creation time (newest first)
   */
  getSessions(): XRaySessionData[] {
    return Array.from(this.sessions.values())
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  /**
   * Get a single session by ID
   */
  getSession(id: string): XRaySessionData | null {
    return this.sessions.get(id) || null;
  }

  /**
   * Save or update a session
   */
  saveSession(session: XRaySessionData): void {
    this.sessions.set(session.id, session);
  }

  /**
   * Delete a session by ID
   */
  deleteSession(id: string): boolean {
    return this.sessions.delete(id);
  }

  /**
   * Clear all sessions
   */
  clearSessions(): void {
    this.sessions.clear();
  }

  /**
   * Get the count of sessions
   */
  getSessionCount(): number {
    return this.sessions.size;
  }
}

// Singleton instance
// In Next.js, we need to handle hot reloading properly
const globalForStore = globalThis as unknown as {
  xrayStore: XRayStore | undefined;
};

export const xrayStore = globalForStore.xrayStore ?? new XRayStore();

if (process.env.NODE_ENV !== 'production') {
  globalForStore.xrayStore = xrayStore;
}

export default xrayStore;
