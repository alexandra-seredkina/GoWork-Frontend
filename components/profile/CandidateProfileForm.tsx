'use client';

import { useState, useRef, useMemo } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { profilesApi } from '@/src/lib/profiles-api';
import { LocationPickerModal, type LocationSelection } from './LocationPickerModal';
import { locationsApi } from '@/src/lib/locations-api';
import type {
  CandidateProfile,
  CandidateProfileFormState,
  CreateCandidateProfileDto,
} from '@/src/types/candidate';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MapPin, Upload, X, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/src/providers/ToastProvider';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

function isValidUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

function previewUrl(path: string): string | null {
  const trimmed = path.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/uploads/')) return `${API_URL}${trimmed}`;
  return trimmed;
}

interface CandidateProfileFormProps {
  initialProfile: CandidateProfile | null;
}

export function CandidateProfileForm({ initialProfile }: CandidateProfileFormProps) {
  const t = useTranslations('profile');
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();

  const [formData, setFormData] = useState<CandidateProfileFormState>({
    firstName: initialProfile?.firstName || '',
    lastName: initialProfile?.lastName || '',
    middleName: initialProfile?.middleName || '',
    birthDate: initialProfile?.birthDate ? initialProfile.birthDate.split('T')[0] : '',
    photo: initialProfile?.photo || '',
    coverPhoto: initialProfile?.coverPhoto || '',
    city: undefined,
    country: undefined,
  });

  const [locationTouched, setLocationTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingCoverPhoto, setUploadingCoverPhoto] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const coverPhotoInputRef = useRef<HTMLInputElement>(null);

  const { data: countriesWithCities } = useQuery({
    queryKey: ['locations', locale],
    queryFn: () => locationsApi.getCountriesWithCities(locale),
    enabled: !!(initialProfile?.country || initialProfile?.city),
  });

  const resolvedLocation = useMemo(() => {
    if (locationTouched) {
      return { country: formData.country, city: formData.city };
    }
    const countryCode = initialProfile?.country;
    const cityCode = initialProfile?.city;
    if (!countriesWithCities || !countryCode) {
      return { country: undefined, city: undefined };
    }
    const country = countriesWithCities.find((c) => c.code === countryCode);
    const city = country?.cities.find((c) => c.code === cityCode);
    return { country, city };
  }, [locationTouched, formData.country, formData.city, countriesWithCities, initialProfile]);

  const createMutation = useMutation({
    mutationFn: (data: CreateCandidateProfileDto) => profilesApi.createCandidateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidateProfile'] });
      showSuccess(t('savedSuccessfully'));
      router.refresh();
    },
    onError: (err: Error) => {
      showError(err.message || t('errorSaving'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateCandidateProfileDto) => profilesApi.updateCandidateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidateProfile'] });
      showSuccess(t('savedSuccessfully'));
      router.refresh();
    },
    onError: (err: Error) => {
      showError(err.message || t('errorSaving'));
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = t('required');
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = t('required');
    }

    if (formData.birthDate) {
      const birthDate = new Date(formData.birthDate);
      const today = new Date();
      if (Number.isNaN(birthDate.getTime()) || birthDate > today) {
        newErrors.birthDate = t('invalidDate');
      }
    }

    if (formData.photo.trim() && !formData.photo.startsWith('/uploads/') && !isValidUrl(formData.photo)) {
      newErrors.photo = t('invalidUrl');
    }

    if (
      formData.coverPhoto.trim() &&
      !formData.coverPhoto.startsWith('/uploads/') &&
      !isValidUrl(formData.coverPhoto)
    ) {
      newErrors.coverPhoto = t('invalidUrl');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const dataToSend: CreateCandidateProfileDto = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      middleName: formData.middleName.trim() || null,
      birthDate: formData.birthDate.trim() || null,
      photo: formData.photo.trim() || null,
      coverPhoto: formData.coverPhoto.trim() || null,
      country: resolvedLocation.country?.code ?? null,
      city: resolvedLocation.city?.code ?? null,
    };

    if (initialProfile) {
      updateMutation.mutate(dataToSend);
    } else {
      createMutation.mutate(dataToSend);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.match(/^image\/(jpg|jpeg|png|gif|webp)$/)) {
      setErrors((prev) => ({ ...prev, photo: t('invalidFileType') }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, photo: t('fileTooLarge') }));
      return;
    }

    setUploadingPhoto(true);
    setErrors((prev) => ({ ...prev, photo: '' }));

    try {
      const result = await profilesApi.uploadPhoto(file);
      setFormData((prev) => ({ ...prev, photo: result.url || '' }));
    } catch (error) {
      const msg = error instanceof Error ? error.message : t('uploadError');
      setErrors((prev) => ({ ...prev, photo: msg }));
    } finally {
      setUploadingPhoto(false);
      if (photoInputRef.current) {
        photoInputRef.current.value = '';
      }
    }
  };

  const handleCoverPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.match(/^image\/(jpg|jpeg|png|gif|webp)$/)) {
      setErrors((prev) => ({ ...prev, coverPhoto: t('invalidFileType') }));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, coverPhoto: t('fileTooLarge') }));
      return;
    }

    setUploadingCoverPhoto(true);
    setErrors((prev) => ({ ...prev, coverPhoto: '' }));

    try {
      const result = await profilesApi.uploadCoverPhoto(file);
      setFormData((prev) => ({ ...prev, coverPhoto: result.url || '' }));
    } catch (error) {
      const msg = error instanceof Error ? error.message : t('uploadError');
      setErrors((prev) => ({ ...prev, coverPhoto: msg }));
    } finally {
      setUploadingCoverPhoto(false);
      if (coverPhotoInputRef.current) {
        coverPhotoInputRef.current.value = '';
      }
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const submitError = createMutation.error || updateMutation.error;
  const isSuccess = createMutation.isSuccess || updateMutation.isSuccess;

  const photoPreviewUrl = previewUrl(formData.photo);
  const coverPreviewUrl = previewUrl(formData.coverPhoto);

  return (
    <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900 sm:p-8">
      <h2 className="mb-6 text-xl font-semibold text-black dark:text-zinc-50">
        {t('candidateProfile')}
      </h2>

      {submitError && (
        <div
          role="alert"
          className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400"
        >
          {submitError.message || t('errorSaving')}
        </div>
      )}

      {isSuccess && (
        <div
          role="status"
          className="mb-4 rounded-md bg-green-50 p-4 text-sm text-green-600 dark:bg-green-900/20 dark:text-green-400"
        >
          {t('savedSuccessfully')}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="firstName"
              className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              {t('firstName')} <span className="text-red-500">*</span>
            </label>
            <input
              id="firstName"
              type="text"
              value={formData.firstName}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, firstName: e.target.value }));
                if (errors.firstName) {
                  setErrors((prev) => ({ ...prev, firstName: '' }));
                }
              }}
              placeholder={t('firstNamePlaceholder')}
              className={`w-full rounded-md border px-3 py-2 text-black focus:outline-none dark:bg-zinc-800 dark:text-zinc-50 ${
                errors.firstName
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-zinc-300 focus:border-zinc-500 dark:border-zinc-700'
              }`}
            />
            {errors.firstName && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.firstName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="lastName"
              className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              {t('lastName')} <span className="text-red-500">*</span>
            </label>
            <input
              id="lastName"
              type="text"
              value={formData.lastName}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, lastName: e.target.value }));
                if (errors.lastName) {
                  setErrors((prev) => ({ ...prev, lastName: '' }));
                }
              }}
              placeholder={t('lastNamePlaceholder')}
              className={`w-full rounded-md border px-3 py-2 text-black focus:outline-none dark:bg-zinc-800 dark:text-zinc-50 ${
                errors.lastName
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-zinc-300 focus:border-zinc-500 dark:border-zinc-700'
              }`}
            />
            {errors.lastName && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.lastName}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="middleName"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            {t('middleName')}
          </label>
          <input
            id="middleName"
            type="text"
            value={formData.middleName}
            onChange={(e) => setFormData((prev) => ({ ...prev, middleName: e.target.value }))}
            placeholder={t('middleNamePlaceholder')}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-black focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
          />
        </div>

        <div>
          <label
            htmlFor="birthDate"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            {t('birthDate')}
          </label>
          <input
            id="birthDate"
            type="date"
            value={formData.birthDate}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, birthDate: e.target.value }));
              if (errors.birthDate) {
                setErrors((prev) => ({ ...prev, birthDate: '' }));
              }
            }}
            max={new Date().toISOString().split('T')[0]}
            className={`w-full rounded-md border px-3 py-2 text-black focus:outline-none dark:bg-zinc-800 dark:text-zinc-50 ${
              errors.birthDate
                ? 'border-red-500 focus:border-red-500'
                : 'border-zinc-300 focus:border-zinc-500 dark:border-zinc-700'
            }`}
          />
          {errors.birthDate && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.birthDate}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="photo"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            {t('photo')}
          </label>
          <div className="space-y-2">
            {photoPreviewUrl && (
              <div className="relative inline-block">
                <Image
                  src={photoPreviewUrl}
                  alt="Profile"
                  width={96}
                  height={96}
                  unoptimized
                  className="h-24 w-24 rounded-full border-2 border-zinc-300 object-cover dark:border-zinc-700"
                />
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, photo: '' }))}
                  aria-label="Remove photo"
                  className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                ref={photoInputRef}
                id="photo"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                <Upload className="h-4 w-4" />
                {uploadingPhoto ? t('uploading') : t('uploadPhoto')}
              </button>
            </div>
            {errors.photo && (
              <p className="text-sm text-red-600 dark:text-red-400">{errors.photo}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="coverPhoto"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            {t('coverPhoto')}
          </label>
          <div className="space-y-2">
            {coverPreviewUrl && (
              <div className="relative h-48 w-full overflow-hidden rounded-lg border-2 border-zinc-300 dark:border-zinc-700">
                <Image
                  src={coverPreviewUrl}
                  alt="Cover"
                  fill
                  unoptimized
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, coverPhoto: '' }))}
                  aria-label="Remove cover photo"
                  className="absolute right-2 top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                ref={coverPhotoInputRef}
                id="coverPhoto"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleCoverPhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => coverPhotoInputRef.current?.click()}
                disabled={uploadingCoverPhoto}
                className="flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                <ImageIcon className="h-4 w-4" />
                {uploadingCoverPhoto ? t('uploading') : t('uploadCoverPhoto')}
              </button>
            </div>
            {errors.coverPhoto && (
              <p className="text-sm text-red-600 dark:text-red-400">{errors.coverPhoto}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {t('location')}
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="flex flex-1 items-center justify-between rounded-md border border-zinc-300 bg-white px-4 py-3 text-left transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700"
            >
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-zinc-500" />
                <span className="text-black dark:text-zinc-50">
                  {resolvedLocation.city
                    ? `${resolvedLocation.country?.name || ''} / ${resolvedLocation.city.name}`
                    : resolvedLocation.country
                      ? resolvedLocation.country.name
                      : t('selectLocation')}
                </span>
              </div>
              <span className="text-sm text-zinc-500 dark:text-zinc-400">{t('change')}</span>
            </button>
            {(resolvedLocation.country || resolvedLocation.city) && (
              <button
                type="button"
                onClick={() => {
                  setLocationTouched(true);
                  setFormData((prev) => ({ ...prev, country: undefined, city: undefined }));
                }}
                aria-label="Clear location"
                className="rounded-md border border-zinc-300 p-3 text-zinc-500 hover:bg-zinc-50 hover:text-black dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-md bg-black px-4 py-2 font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
        >
          {isSubmitting ? t('saving') : t('save')}
        </button>
      </form>

      <LocationPickerModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onSelect={(selection: LocationSelection) => {
          setLocationTouched(true);
          setFormData((prev) => ({
            ...prev,
            country: selection.country,
            city: selection.city,
          }));
        }}
        selectedCountry={resolvedLocation.country?.code}
        selectedCity={resolvedLocation.city?.code}
      />
    </div>
  );
}
