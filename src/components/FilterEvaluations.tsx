'use client';

import { useState } from 'react';

interface FilterResult {
  passed: boolean;
  detail: string;
}

interface ProductEvaluation {
  asin: string;
  title: string;
  metrics: {
    price: number;
    rating: number;
    reviews: number;
  };
  filterResults: {
    priceRange: FilterResult;
    minRating: FilterResult;
    minReviews: FilterResult;
  };
  qualified: boolean;
}

interface FilterEvaluationsProps {
  evaluations: unknown[];
}

/**
 * Displays detailed filter evaluation results for each product
 */
export function FilterEvaluations({ evaluations }: FilterEvaluationsProps) {
  const [showAll, setShowAll] = useState(false);
  const [filter, setFilter] = useState<'all' | 'passed' | 'failed'>('all');

  const typedEvaluations = evaluations as ProductEvaluation[];

  const filteredEvaluations = typedEvaluations.filter(e => {
    if (filter === 'passed') return e.qualified;
    if (filter === 'failed') return !e.qualified;
    return true;
  });

  const displayedEvaluations = showAll
    ? filteredEvaluations
    : filteredEvaluations.slice(0, 5);

  const passedCount = typedEvaluations.filter(e => e.qualified).length;
  const failedCount = typedEvaluations.length - passedCount;

  return (
    <div className="rounded-lg border border-gray-700 bg-gray-900 overflow-hidden">
      <div className="px-3 py-2 bg-gray-800 flex items-center justify-between">
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">
          Filter Evaluations
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-2 py-0.5 text-xs rounded ${
              filter === 'all'
                ? 'bg-gray-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            All ({typedEvaluations.length})
          </button>
          <button
            onClick={() => setFilter('passed')}
            className={`px-2 py-0.5 text-xs rounded ${
              filter === 'passed'
                ? 'bg-green-600 text-white'
                : 'text-gray-400 hover:text-green-400'
            }`}
          >
            Passed ({passedCount})
          </button>
          <button
            onClick={() => setFilter('failed')}
            className={`px-2 py-0.5 text-xs rounded ${
              filter === 'failed'
                ? 'bg-red-600 text-white'
                : 'text-gray-400 hover:text-red-400'
            }`}
          >
            Failed ({failedCount})
          </button>
        </div>
      </div>

      <div className="p-3 space-y-2 max-h-96 overflow-auto">
        {displayedEvaluations.map((evaluation) => (
          <div
            key={evaluation.asin}
            className={`p-3 rounded-lg border ${
              evaluation.qualified
                ? 'bg-green-500/5 border-green-500/20'
                : 'bg-red-500/5 border-red-500/20'
            }`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={evaluation.qualified ? 'text-green-400' : 'text-red-400'}>
                    {evaluation.qualified ? '✓' : '✗'}
                  </span>
                  <span className="text-sm font-medium text-white truncate">
                    {evaluation.title}
                  </span>
                </div>
                <div className="text-xs text-gray-500 font-mono mt-0.5">
                  {evaluation.asin}
                </div>
              </div>
              <div className="text-right text-xs text-gray-400">
                <div>${evaluation.metrics.price.toFixed(2)}</div>
                <div>{evaluation.metrics.rating}★</div>
                <div>{evaluation.metrics.reviews.toLocaleString()} reviews</div>
              </div>
            </div>

            <div className="space-y-1">
              <FilterResultRow
                name="Price Range"
                result={evaluation.filterResults.priceRange}
              />
              <FilterResultRow
                name="Min Rating"
                result={evaluation.filterResults.minRating}
              />
              <FilterResultRow
                name="Min Reviews"
                result={evaluation.filterResults.minReviews}
              />
            </div>
          </div>
        ))}

        {filteredEvaluations.length > 5 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="w-full py-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            {showAll
              ? 'Show less'
              : `Show ${filteredEvaluations.length - 5} more...`}
          </button>
        )}

        {filteredEvaluations.length === 0 && (
          <div className="text-center py-4 text-gray-500 text-sm">
            No products match the selected filter
          </div>
        )}
      </div>
    </div>
  );
}

function FilterResultRow({
  name,
  result
}: {
  name: string;
  result: FilterResult;
}) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className={result.passed ? 'text-green-400' : 'text-red-400'}>
        {result.passed ? '✓' : '✗'}
      </span>
      <span className="text-gray-400">{name}:</span>
      <span className={result.passed ? 'text-green-300' : 'text-red-300'}>
        {result.detail}
      </span>
    </div>
  );
}

export default FilterEvaluations;
