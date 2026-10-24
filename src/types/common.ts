export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function normalizePaginated<T>(
  data: PaginatedResponse<T> | T[] | null | undefined,
): PaginatedResponse<T> {
  if (!data) {
    return { items: [], total: 0, page: 1, limit: 12, totalPages: 0 };
  }
  if (Array.isArray(data)) {
    return {
      items: data,
      total: data.length,
      page: 1,
      limit: data.length || 12,
      totalPages: data.length > 0 ? 1 : 0,
    };
  }
  return {
    items: Array.isArray(data.items) ? data.items : [],
    total: typeof data.total === 'number' ? data.total : 0,
    page: typeof data.page === 'number' ? data.page : 1,
    limit: typeof data.limit === 'number' ? data.limit : 12,
    totalPages: typeof data.totalPages === 'number' ? data.totalPages : 0,
  };
}

export enum Currency {
  USD = 'USD',
  EUR = 'EUR',
  GEL = 'GEL',
  RUB = 'RUB',
  TRY = 'TRY',
  AMD = 'AMD',
  AZN = 'AZN',
  UAH = 'UAH',
}
