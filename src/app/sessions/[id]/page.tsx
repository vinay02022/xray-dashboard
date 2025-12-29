'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { StepCard } from '@/components/StepCard';
import { XRaySessionData } from '@/lib/xray';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function SessionDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const [session, setSession] = useState<XRaySessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch(`/api/sessions/${id}`);
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Session not found');
          }
          throw new Error('Failed to fetch session');
        }
        const data = await response.json();
        setSession(data.session);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, [id]);

  const formatDate = (timestamp: number): string => {
    return new Date(timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  const getDuration = (): string | null => {
    if (session?.completedAt) {
      const ms = session.completedAt - session.createdAt;
      if (ms < 1000) return `${ms}ms`;
      return `${(ms / 1000).toFixed(2)}s`;
    }
    return null;
  };

  const getStatusColor = (): string => {
    switch (session?.status) {
      case 'completed':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'failed':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'running':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen bg-gray-950">
        <header className="border-b border-gray-800 bg-gray-900/50">
          <div className="max-w-5xl mx-auto px-4 py-4">
            <Link
              href="/"
              className="text-gray-400 hover:text-white transition-colors flex items-center gap-2"
            >
              <span>←</span>
              <span>Back to sessions</span>
            </Link>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 py-12">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
              <span className="text-2xl">⚠</span>
            </div>
            <h2 className="text-xl font-medium text-white mb-2">
              {error || 'Session not found'}
            </h2>
            <p className="text-gray-400 mb-4">
              The session you&apos;re looking for doesn&apos;t exist or has been deleted.
            </p>
            <Link
              href="/"
              className="inline-block px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm transition-colors"
            >
              Go back home
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const duration = getDuration();

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <Link
            href="/"
            className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 mb-3"
          >
            <span>←</span>
            <span>Back to sessions</span>
          </Link>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-xl font-semibold text-white">
                  {session.name}
                </h1>
                <span
                  className={`px-2 py-0.5 text-xs font-medium rounded-full border ${getStatusColor()}`}
                >
                  {session.status}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-400">
                <span className="font-mono text-xs bg-gray-800 px-2 py-0.5 rounded">
                  {session.id}
                </span>
                <span>•</span>
                <span>{session.steps.length} steps</span>
                {duration && (
                  <>
                    <span>•</span>
                    <span>Duration: {duration}</span>
                  </>
                )}
              </div>
            </div>
            <div className="text-right text-sm text-gray-400">
              <div>Created: {formatDate(session.createdAt)}</div>
              {session.completedAt && (
                <div>Completed: {formatDate(session.completedAt)}</div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Steps Timeline */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {session.error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
            <div className="font-medium mb-1">Session failed</div>
            <div className="text-sm">{session.error}</div>
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-lg font-medium text-white mb-1">Decision Trail</h2>
          <p className="text-sm text-gray-400">
            Follow each step to understand how the final decision was made
          </p>
        </div>

        {session.steps.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-lg border border-dashed border-gray-700 bg-gray-900/50">
            <p className="text-gray-400">No steps recorded in this session</p>
          </div>
        ) : (
          <div className="relative">
            {session.steps.map((step, index) => (
              <StepCard
                key={step.id}
                step={step}
                index={index}
                isLast={index === session.steps.length - 1}
              />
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
