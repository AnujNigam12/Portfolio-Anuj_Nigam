import React, { useEffect, useState } from 'react';

// True once `active` has stayed true for `delay` ms (used to explain slow first loads)
export const useSlowLoad = (active, delay = 6000) => {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!active) {
      setSlow(false);
      return undefined;
    }
    const timer = setTimeout(() => setSlow(true), delay);
    return () => clearTimeout(timer);
  }, [active, delay]);

  return slow;
};

const WAKE_MESSAGE =
  'Waking up the server. The first visit after a quiet period can take up to a minute.';

const LoadingSpinner = ({ size = 'md', hint = false }) => {
  const slow = useSlowLoad(hint);
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 p-4" role="status" aria-live="polite">
      <div
        className={`${sizeClasses[size]} border-blue-500 border-t-transparent rounded-full animate-spin`}
      ></div>
      {hint && slow && (
        <p className="max-w-xs text-center text-xs text-gray-500 dark:text-gray-400">{WAKE_MESSAGE}</p>
      )}
    </div>
  );
};

// Pulsing placeholder cards shown while a section's data is on its way
export const SkeletonGrid = ({
  count = 3,
  height = 'h-56',
  className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6',
}) => (
  <div className={className} aria-hidden="true">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className={`glass-card rounded-3xl ${height} p-6 space-y-4 animate-pulse`}>
        <div className="h-4 w-1/3 rounded-full bg-gray-200 dark:bg-gray-800"></div>
        <div className="h-3 w-full rounded-full bg-gray-200 dark:bg-gray-800"></div>
        <div className="h-3 w-5/6 rounded-full bg-gray-200 dark:bg-gray-800"></div>
        <div className="h-3 w-2/3 rounded-full bg-gray-200 dark:bg-gray-800"></div>
      </div>
    ))}
  </div>
);

// Floating notice for pages that render immediately but are still waiting for data.
// It is fixed to the bottom of the screen so it never shifts the layout.
export const ServerWakingNotice = ({ active }) => {
  const slow = useSlowLoad(active);
  if (!active || !slow) return null;

  return (
    <div
      className="fixed bottom-4 inset-x-4 z-40 flex justify-center pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div className="max-w-md flex items-center gap-3 rounded-2xl border border-blue-200/80 dark:border-blue-800/60 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md shadow-xl px-4 py-3 text-xs sm:text-sm text-blue-700 dark:text-blue-300">
        <span className="w-4 h-4 flex-shrink-0 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
        <span>{WAKE_MESSAGE}</span>
      </div>
    </div>
  );
};

export default LoadingSpinner;
