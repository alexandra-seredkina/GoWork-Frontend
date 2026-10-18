'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

const FAQItem = ({ question, answer }: { question: string; answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-zinc-200 dark:border-zinc-800">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between py-6 text-left transition-colors hover:text-black dark:hover:text-zinc-50"
      >
        <span className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          {question}
        </span>
        <svg
          className={`h-5 w-5 text-zinc-600 transition-transform dark:text-zinc-400 ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${
          isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <p className="pb-6 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          {answer}
        </p>
      </div>
    </div>
  );
};

export function FAQ() {
  const t = useTranslations('landing.faq');

  return (
    <section className="bg-zinc-50 py-20 dark:bg-black sm:py-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-black dark:text-zinc-50 sm:text-4xl">
            {t('title')}
          </h2>
          <p className="mt-4 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            {t('subtitle')}
          </p>
        </div>
        <div className="mx-auto mt-16">
          <FAQItem question={t('q1.question')} answer={t('q1.answer')} />
          <FAQItem question={t('q2.question')} answer={t('q2.answer')} />
          <FAQItem question={t('q3.question')} answer={t('q3.answer')} />
          <FAQItem question={t('q4.question')} answer={t('q4.answer')} />
          <FAQItem question={t('q5.question')} answer={t('q5.answer')} />
        </div>
      </div>
    </section>
  );
}
