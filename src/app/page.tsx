'use client';

import { useState, useEffect, useCallback } from 'react';
import { SessionCard } from '@/components/SessionCard';
import { XRaySessionData } from '@/lib/xray';

export default function Home() {
  const [sessions, setSessions] = useState<XRaySessionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      const response = await fetch('/api/sessions');
      if (!response.ok) throw new Error('Failed to fetch sessions');
      const data = await response.json();
      setSessions(data.sessions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const runDemoPipeline = async () => {
    setRunning(true);
    setError(null);

    try {
      const response = await fetch('/api/demo/run', { method: 'POST' });
      if (!response.ok) throw new Error('Failed to run demo pipeline');

      // Refresh sessions list
      await fetchSessions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run demo');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">X</span>
            </div>
            <div>
              <h1 className="font-semibold text-white">X-Ray Dashboard</h1>
              <p className="text-xs text-gray-400">Decision Debugging System</p>
            </div>
          </div>
          <button
            onClick={runDemoPipeline}
            disabled={running}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
              running
                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-500 text-white'
            }`}
          >
            {running ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                Running...
              </span>
            ) : (
              'Run Demo Pipeline'
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
            {error}
          </div>
        )}

        {/* Sessions List */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-medium text-white">Sessions</h2>
          <span className="text-sm text-gray-400">
            {sessions.length} session{sessions.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-lg border border-dashed border-gray-700 bg-gray-900/50">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-800 flex items-center justify-center">
              <span className="text-2xl">🔍</span>
            </div>
            <h3 className="text-lg font-medium text-white mb-2">No sessions yet</h3>
            <p className="text-gray-400 mb-4 max-w-md mx-auto">
              Run the demo pipeline to create your first X-Ray session and see how decision debugging works.
            </p>
            <button
              onClick={runDemoPipeline}
              disabled={running}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm transition-colors"
            >
              Run Demo Pipeline
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-auto">
        <div className="max-w-5xl mx-auto px-4 py-4 text-center text-xs text-gray-500">
          X-Ray Decision Debugging System
        </div>
      </footer>
    </div>
  );
}
