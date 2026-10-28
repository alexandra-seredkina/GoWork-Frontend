'use client';

import { useState, useRef, useMemo } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { profilesApi } from '@/src/lib/profiles-api';
import { LocationPickerModal, type LocationSelection } from './LocationPickerModal';
import { locationsApi } from '@/src/lib/locations-api';
import type {
  EmployerProfile,
  EmployerProfileFormState,
  CreateEmployerProfileDto,
} from '@/src/types/employer';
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

interface EmployerProfileFormProps {
  initialProfile: EmployerProfile | null;
}

export function EmployerProfileForm({ initialProfile }: EmployerProfileFormProps) {
  const t = useTranslations('profile');
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();

  const [formData, setFormData] = useState<EmployerProfileFormState>({
    companyName: initialProfile?.companyName || '',
    description: initialProfile?.description || '',
    website: initialProfile?.website || '',
    logo: initialProfile?.logo || '',
    coverPhoto: initialProfile?.coverPhoto || '',
    city: undefined,
    country: undefined,
  });

  const [locationTouched, setLocationTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCoverPhoto, setUploadingCoverPhoto] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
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
    mutationFn: (data: CreateEmployerProfileDto) => profilesApi.createEmployerProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employerProfile'] });
      showSuccess(t('savedSuccessfully'));
      router.refresh();
    },
    onError: (err: Error) => {
      showError(err.message || t('errorSaving'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateEmployerProfileDto) => profilesApi.updateEmployerProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employerProfile'] });
      showSuccess(t('savedSuccessfully'));
      router.refresh();
    },
    onError: (err: Error) => {
      showError(err.message || t('errorSaving'));
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.companyName.trim()) {
      newErrors.companyName = t('required');
    }

    if (formData.website.trim() && !isValidUrl(formData.website)) {
      newErrors.website = t('invalidUrl');
    }

    if (formData.logo.trim() && !formData.logo.startsWith('/uploads/') && !isValidUrl(formData.logo)) {
      newErrors.logo = t('invalidUrl');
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

    const dataToSend: CreateEmployerProfileDto = {
      companyName: formData.companyName.trim(),
      description: formData.description.trim() || null,
      website: formData.website.trim() || null,
      logo: formData.logo.trim() || null,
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

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.match(/^image\/(jpg|jpeg|png|gif|webp)$/)) {
      setErrors((prev) => ({ ...prev, logo: t('invalidFileType') }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, logo: t('fileTooLarge') }));
      return;
    }

    setUploadingLogo(true);
    setErrors((prev) => ({ ...prev, logo: '' }));

    try {
      const result = await profilesApi.uploadPhoto(file);
      setFormData((prev) => ({ ...prev, logo: result.url || '' }));
    } catch (error) {
      const msg = error instanceof Error ? error.message : t('uploadError');
      setErrors((prev) => ({ ...prev, logo: msg }));
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) {
        logoInputRef.current.value = '';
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

  const logoPreviewUrl = previewUrl(formData.logo);
  const coverPreviewUrl = previewUrl(formData.coverPhoto);

  return (
    <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-zinc-900 sm:p-8">
      <h2 className="mb-6 text-xl font-semibold text-black dark:text-zinc-50">
        {t('employerProfile')}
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
        <div>
          <label
            htmlFor="companyName"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            {t('companyName')} <span className="text-red-500">*</span>
          </label>
          <input
            id="companyName"
            type="text"
            value={formData.companyName}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, companyName: e.target.value }));
              if (errors.companyName) {
                setErrors((prev) => ({ ...prev, companyName: '' }));
              }
            }}
            className={`w-full rounded-md border px-3 py-2 text-black focus:outline-none dark:bg-zinc-800 dark:text-zinc-50 ${
              errors.companyName
                ? 'border-red-500 focus:border-red-500'
                : 'border-zinc-300 focus:border-zinc-500 dark:border-zinc-700'
            }`}
          />
          {errors.companyName && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.companyName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="description"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            {t('description')}
          </label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            rows={4}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-black focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
          />
        </div>

        <div>
          <label
            htmlFor="website"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            {t('website')}
          </label>
          <input
            id="website"
            type="url"
            value={formData.website}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, website: e.target.value }));
              if (errors.website) {
                setErrors((prev) => ({ ...prev, website: '' }));
              }
            }}
            placeholder="https://example.com"
            className={`w-full rounded-md border px-3 py-2 text-black focus:outline-none dark:bg-zinc-800 dark:text-zinc-50 ${
              errors.website
                ? 'border-red-500 focus:border-red-500'
                : 'border-zinc-300 focus:border-zinc-500 dark:border-zinc-700'
            }`}
          />
          {errors.website && (
            <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">
              {errors.website}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="logo"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            {t('logo')}
          </label>
          <div className="space-y-2">
            {logoPreviewUrl && (
              <div className="relative inline-block">
                <Image
                  src={logoPreviewUrl}
                  alt="Logo"
                  width={96}
                  height={96}
                  unoptimized
                  className="h-24 w-24 rounded-lg border-2 border-zinc-300 object-cover dark:border-zinc-700"
                />
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, logo: '' }))}
                  aria-label="Remove logo"
                  className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                ref={logoInputRef}
                id="logo"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                disabled={uploadingLogo}
                className="flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                <Upload className="h-4 w-4" />
                {uploadingLogo ? t('uploading') : t('uploadLogo')}
              </button>
            </div>
            {errors.logo && (
              <p className="text-sm text-red-600 dark:text-red-400">{errors.logo}</p>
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
