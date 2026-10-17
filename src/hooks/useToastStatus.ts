'use client';

import { useEffect } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { useToast } from '@/src/providers/ToastProvider';

interface UseToastStatusOptions {
  status?: UseQueryResult['status'];
  errorMsg?: string;
}

export function useToastStatus(options?: UseToastStatusOptions) {
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    if (options?.status === 'error' && options?.errorMsg) {
      showError(options.errorMsg);
    }
  }, [options?.status, options?.errorMsg, showError]);

  return { showSuccess, showError };
}
