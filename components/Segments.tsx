'use client';

import { cn } from '@/lib/utils';

interface SegmentsProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  className?: string;
}

export function Segments<T extends string>({
  value,
  onChange,
  options,
  className,
}: SegmentsProps<T>) {
  return (
    <div
      className={cn(
        'inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-800',
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            'cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors w-full',
            value === option.value
              ? 'bg-white text-black shadow-sm dark:bg-zinc-700 dark:text-zinc-50'
              : 'text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-50',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
