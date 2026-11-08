'use client';

import { useTranslations } from 'next-intl';
import { ConfirmModal } from '@/components/ConfirmModal';

interface DeleteVacancyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  vacancyTitle: string;
  isDeleting?: boolean;
}

export function DeleteVacancyModal({
  isOpen,
  onClose,
  onConfirm,
  vacancyTitle,
  isDeleting = false,
}: DeleteVacancyModalProps) {
  const t = useTranslations('vacancy');
  const tProfile = useTranslations('profile');

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title={t('delete')}
      message={t('confirmDelete', { title: vacancyTitle })}
      confirmLabel={t('delete')}
      cancelLabel={tProfile('cancel')}
      isLoading={isDeleting}
      loadingLabel={t('saving')}
    />
  );
}
