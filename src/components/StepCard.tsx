'use client';

import { useState } from 'react';
import { XRayStep } from '@/lib/xray';
import { JsonViewer } from './JsonViewer';
import { FilterEvaluations } from './FilterEvaluations';

interface StepCardProps {
  step: XRayStep;
  index: number;
  isLast: boolean;
}

/**
 * Card component for displaying a single step in the session detail view
 */
export function StepCard({ step, index, isLast }: StepCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const formatStepName = (name: string): string => {
    return name
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const hasFilterEvaluations = step.name === 'apply_filters' &&
    step.metadata?.evaluations &&
    Array.isArray(step.metadata.evaluations);

  return (
    <div className="relative">
      {/* Timeline connector */}
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-700">
        {!isLast && (
          <div className="absolute top-10 left-0 w-0.5 h-full bg-gray-700" />
        )}
      </div>

      {/* Step indicator */}
      <div className="absolute left-1.5 top-3 w-5 h-5 rounded-full bg-gray-800 border-2 border-blue-500 flex items-center justify-center">
        <span className="text-xs text-blue-400 font-bold">{index + 1}</span>
      </div>

      {/* Step content */}
      <div className="ml-10 pb-6">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full text-left group"
        >
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors">
              {formatStepName(step.name)}
            </h3>
            <span className="text-xs text-gray-500 font-mono">
              {new Date(step.timestamp).toLocaleTimeString()}
            </span>
            {step.duration && (
              <span className="text-xs text-gray-500">
                ({step.duration}ms)
              </span>
            )}
            <span className="text-gray-500 ml-auto">
              {isExpanded ? '▼' : '▶'}
            </span>
          </div>
        </button>

        {isExpanded && (
          <div className="space-y-3">
            {/* Reasoning - Most important, shown first */}
            {step.reasoning && (
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <span className="text-blue-400 mt-0.5">💡</span>
                  <div>
                    <div className="text-xs font-medium text-blue-400 uppercase tracking-wide mb-1">
                      Reasoning
                    </div>
                    <p className="text-sm text-gray-300 leading-relaxed">
                      {step.reasoning}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Input */}
            <JsonViewer
              data={step.input}
              title="Input"
              defaultExpanded={true}
              maxHeight="200px"
            />

            {/* Output */}
            {step.output && (
              <JsonViewer
                data={step.output}
                title="Output"
                defaultExpanded={true}
                maxHeight="200px"
              />
            )}

            {/* Filter Evaluations - Special display for filter step */}
            {hasFilterEvaluations && (
              <FilterEvaluations
                evaluations={step.metadata!.evaluations as unknown[]}
              />
            )}

            {/* Metadata - excluding evaluations if already shown */}
            {step.metadata && (
              <JsonViewer
                data={hasFilterEvaluations
                  ? { ...step.metadata, evaluations: `[${(step.metadata.evaluations as unknown[]).length} items - shown above]` }
                  : step.metadata
                }
                title="Metadata"
                defaultExpanded={false}
                maxHeight="300px"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default StepCard;
