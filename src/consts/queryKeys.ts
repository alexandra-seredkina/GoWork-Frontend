export const QUERY_KEYS = {
  AUTH: 'auth',
  USERS: 'users',
  VACANCIES: 'vacancies',
  COMPANIES: 'companies',
  APPLICATIONS: 'applications',
} as const;

export const VACANCY_QUERY_KEYS = {
  all: [QUERY_KEYS.VACANCIES] as const,
  lists: () => [...VACANCY_QUERY_KEYS.all, 'list'] as const,
  list: (filters?: string) => [...VACANCY_QUERY_KEYS.lists(), { filters }] as const,
  details: () => [...VACANCY_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...VACANCY_QUERY_KEYS.details(), id] as const,
} as const;
