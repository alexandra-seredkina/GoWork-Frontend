'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

const AnimatedNumber = ({ value, suffix = '' }: { value: number; suffix?: string }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    const stepDuration = duration / steps;

    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
};

export function Statistics() {
  const t = useTranslations('landing.statistics');

  return (
    <section className="bg-gradient-to-br from-black via-zinc-900 to-black py-20 dark:from-zinc-950 dark:via-black dark:to-zinc-950 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t('title')}
          </h2>
          <p className="mt-4 text-lg leading-8 text-zinc-300">
            {t('subtitle')}
          </p>
        </div>
        <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-8 sm:grid-cols-2 lg:max-w-none lg:grid-cols-4">
          <div className="flex flex-col items-center rounded-lg border border-zinc-800 bg-zinc-900/50 p-8 backdrop-blur-sm transition-all hover:scale-105 hover:border-zinc-700 hover:bg-zinc-800/50">
            <div className="mb-4 text-5xl font-bold text-white">
              <AnimatedNumber value={10000} suffix="+" />
            </div>
            <p className="text-center text-lg font-semibold text-zinc-300">
              {t('stat1')}
            </p>
          </div>
          <div className="flex flex-col items-center rounded-lg border border-zinc-800 bg-zinc-900/50 p-8 backdrop-blur-sm transition-all hover:scale-105 hover:border-zinc-700 hover:bg-zinc-800/50">
            <div className="mb-4 text-5xl font-bold text-white">
              <AnimatedNumber value={5000} suffix="+" />
            </div>
            <p className="text-center text-lg font-semibold text-zinc-300">
              {t('stat2')}
            </p>
          </div>
          <div className="flex flex-col items-center rounded-lg border border-zinc-800 bg-zinc-900/50 p-8 backdrop-blur-sm transition-all hover:scale-105 hover:border-zinc-700 hover:bg-zinc-800/50">
            <div className="mb-4 text-5xl font-bold text-white">
              <AnimatedNumber value={500} suffix="+" />
            </div>
            <p className="text-center text-lg font-semibold text-zinc-300">
              {t('stat3')}
            </p>
          </div>
          <div className="flex flex-col items-center rounded-lg border border-zinc-800 bg-zinc-900/50 p-8 backdrop-blur-sm transition-all hover:scale-105 hover:border-zinc-700 hover:bg-zinc-800/50">
            <div className="mb-4 text-5xl font-bold text-white">
              <AnimatedNumber value={6} />
            </div>
            <p className="text-center text-lg font-semibold text-zinc-300">
              {t('stat4')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
