'use client';

import { usePathname } from 'next/navigation';
import { WORKFLOW_STEPS } from '@/lib/constants';

export function WorkflowStrip() {
  const pathname = usePathname();

  // Determine active step based on current page
  function getActiveStep(): string {
    if (pathname.startsWith('/deposito')) return 'recibido';
    if (pathname.startsWith('/facturacion')) return 'listo';
    if (pathname.startsWith('/logistica')) return 'facturado';
    return '';
  }

  const activeStep = getActiveStep();
  const activeIdx = WORKFLOW_STEPS.findIndex((s) => s.estado === activeStep);

  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between overflow-x-auto gap-1">
          {WORKFLOW_STEPS.map((step, idx) => {
            const isActive = step.estado === activeStep;
            const isDone = idx < activeIdx;

            return (
              <div key={step.estado} className="flex items-center gap-1 flex-shrink-0">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      isActive
                        ? 'bg-mvc-blue text-white ring-2 ring-mvc-blue ring-offset-2 ring-offset-white dark:ring-offset-gray-800'
                        : isDone
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {isDone ? (
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <div className="text-center mt-1">
                    <div
                      className={`text-xs font-medium ${
                        isActive
                          ? 'text-mvc-blue'
                          : isDone
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      {step.label}
                    </div>
                    <div className="text-[10px] text-gray-400 dark:text-gray-500">{step.role}</div>
                  </div>
                </div>

                {/* Connector line */}
                {idx < WORKFLOW_STEPS.length - 1 && (
                  <div
                    className={`h-px w-8 sm:w-12 mt-[-12px] transition-colors ${
                      idx < activeIdx
                        ? 'bg-green-400'
                        : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
