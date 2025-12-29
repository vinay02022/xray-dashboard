'use client';

import Link from 'next/link';
import { XRaySessionData } from '@/lib/xray';

interface SessionCardProps {
  session: XRaySessionData;
}

/**
 * Card component for displaying a session in the list view
 */
export function SessionCard({ session }: SessionCardProps) {
  const formatDate = (timestamp: number): string => {
    return new Date(timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getDuration = (): string | null => {
    if (session.completedAt) {
      const ms = session.completedAt - session.createdAt;
      if (ms < 1000) return `${ms}ms`;
      return `${(ms / 1000).toFixed(2)}s`;
    }
    return null;
  };

  const getStatusColor = (): string => {
    switch (session.status) {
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

  const duration = getDuration();

  return (
    <Link href={`/sessions/${session.id}`}>
      <div className="group p-4 rounded-lg border border-gray-700 bg-gray-800/50 hover:bg-gray-800 hover:border-gray-600 transition-all cursor-pointer">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">🔍</span>
              <h3 className="font-medium text-white truncate group-hover:text-blue-400 transition-colors">
                {session.name}
              </h3>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-400">
              <span className="font-mono text-xs bg-gray-700/50 px-2 py-0.5 rounded">
                {session.id.slice(0, 8)}...
              </span>
              <span>•</span>
              <span>{session.steps.length} steps</span>
              {duration && (
                <>
                  <span>•</span>
                  <span>{duration}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span
              className={`px-2 py-0.5 text-xs font-medium rounded-full border ${getStatusColor()}`}
            >
              {session.status}
            </span>
            <span className="text-xs text-gray-500">
              {formatDate(session.createdAt)}
            </span>
          </div>
        </div>
        {session.error && (
          <div className="mt-2 text-sm text-red-400 bg-red-500/10 px-3 py-1.5 rounded">
            {session.error}
          </div>
        )}
      </div>
    </Link>
  );
}

export default SessionCard;
