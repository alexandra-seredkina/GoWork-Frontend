import { apiRequest } from './api';
import { Currency } from '@/src/types/resume';

export interface CurrencyInfo {
  code: Currency;
  symbol: string;
  name: string;
}

export interface CurrencyConversion {
  currency: Currency;
  amount: number;
  symbol: string;
  name: string;
}

export const currenciesApi = {
  getCurrencies: async (locale?: string): Promise<CurrencyInfo[]> => {
    const params = new URLSearchParams();
    if (locale) {
      params.append('locale', locale);
    }
    return apiRequest<CurrencyInfo[]>(`/currencies?${params.toString()}`, {
      method: 'GET',
    });
  },

  convertSalary: async (
    amount: number,
    fromCurrency: Currency,
  ): Promise<CurrencyConversion[]> => {
    const params = new URLSearchParams({
      amount: amount.toString(),
      from: fromCurrency,
    });
    return apiRequest<CurrencyConversion[]>(`/currencies/convert?${params.toString()}`, {
      method: 'GET',
    });
  },
};
