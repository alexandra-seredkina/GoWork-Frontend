import { useTranslations } from 'next-intl';

export default function TermsPage() {
  const t = useTranslations('terms');

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-black dark:text-zinc-50 mb-8">
            {t('title')}
          </h1>

          <div className="prose prose-zinc dark:prose-invert max-w-none space-y-6">
            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section1.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section1.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section2.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section2.content')}
              </p>
              <ul className="list-disc list-inside text-zinc-700 dark:text-zinc-300 space-y-2 ml-4">
                <li>{t('section2.item1')}</li>
                <li>{t('section2.item2')}</li>
                <li>{t('section2.item3')}</li>
                <li>{t('section2.item4')}</li>
                <li>{t('section2.item5')}</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section3.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section3.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section4.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section4.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section5.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section5.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section6.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section6.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section7.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section7.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section8.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section8.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section9.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section9.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section10.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section10.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section11.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section11.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section12.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section12.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section13.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section13.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section14.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section14.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section15.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section15.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section16.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section16.content')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-4">
                {t('section17.title')}
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-4">
                {t('section17.content')}
              </p>
            </section>
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-300 dark:border-zinc-700">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t('lastUpdated')}: 2026-10-15
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
