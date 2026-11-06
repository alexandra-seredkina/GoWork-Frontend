'use client';

import { useEffect } from 'react';
import { vacanciesApi } from '@/src/lib/vacancies-api';

interface VacancyViewTrackerProps {
  vacancyId: string;
}

export function VacancyViewTracker({ vacancyId }: VacancyViewTrackerProps) {
  useEffect(() => {
    vacanciesApi.incrementViews(vacancyId).catch(() => {
      // Best-effort view tracking
    });
  }, [vacancyId]);

  return null;
}
