'use client';

import { useState } from 'react';

interface JsonViewerProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
  title?: string;
  defaultExpanded?: boolean;
  maxHeight?: string;
}

/**
 * A collapsible JSON viewer with syntax highlighting
 */
export function JsonViewer({
  data,
  title,
  defaultExpanded = true,
  maxHeight = '300px'
}: JsonViewerProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const formatJson = (obj: any): string => {
    try {
      return JSON.stringify(obj, null, 2);
    } catch {
      return String(obj);
    }
  };

  const syntaxHighlight = (json: string): string => {
    // Simple syntax highlighting for JSON
    return json
      .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?)/g, (match) => {
        if (match.endsWith(':')) {
          // Key
          return `<span class="text-blue-400">${match.slice(0, -1)}</span>:`;
        }
        // String value
        return `<span class="text-green-400">${match}</span>`;
      })
      .replace(/\b(true|false)\b/g, '<span class="text-yellow-400">$1</span>')
      .replace(/\b(null)\b/g, '<span class="text-gray-500">$1</span>')
      .replace(/\b(\d+\.?\d*)\b/g, '<span class="text-purple-400">$1</span>');
  };

  const formattedJson = formatJson(data);
  const highlightedJson = syntaxHighlight(formattedJson);

  return (
    <div className="rounded-lg border border-gray-700 bg-gray-900 overflow-hidden">
      {title && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full px-3 py-2 flex items-center justify-between bg-gray-800 hover:bg-gray-750 transition-colors text-left"
        >
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">
            {title}
          </span>
          <span className="text-gray-500">
            {isExpanded ? '−' : '+'}
          </span>
        </button>
      )}
      {isExpanded && (
        <div
          className="overflow-auto p-3 text-sm font-mono"
          style={{ maxHeight }}
        >
          <pre
            className="text-gray-300 whitespace-pre-wrap break-words"
            dangerouslySetInnerHTML={{ __html: highlightedJson }}
          />
        </div>
      )}
    </div>
  );
}

export default JsonViewer;
