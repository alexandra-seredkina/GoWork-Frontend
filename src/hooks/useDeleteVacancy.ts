import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@/i18n/routing';
import { vacanciesApi } from '@/src/lib/vacancies-api';
import { VACANCY_QUERY_KEYS } from '@/src/consts/queryKeys';

export function useDeleteVacancy() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (id: string) => vacanciesApi.deleteVacancy(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VACANCY_QUERY_KEYS.all });
      router.refresh();
    },
  });
}
