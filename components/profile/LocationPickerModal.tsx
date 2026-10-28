'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { locationsApi, type CountryWithCities, type City, type Country } from '@/src/lib/locations-api';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, ChevronRight, X, MapPin, Search, Check } from 'lucide-react';

export interface LocationSelection {
  country: Country;
  city?: City;
}

interface LocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (selection: LocationSelection) => void;
  selectedCountry?: string;
  selectedCity?: string;
}

function LocationPickerModalContent({
  onClose,
  onSelect,
  selectedCountry,
  selectedCity,
}: Omit<LocationPickerModalProps, 'isOpen'>) {
  const t = useTranslations('profile');
  const locale = useLocale();
  const [userExpandedIds, setUserExpandedIds] = useState<Set<string> | null>(null);
  const [tempSelectedCountry, setTempSelectedCountry] = useState<string>(selectedCountry || '');
  const [tempSelectedCity, setTempSelectedCity] = useState<string>(selectedCity || '');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const { data: countriesWithCities, isLoading } = useQuery({
    queryKey: ['locations', locale],
    queryFn: () => locationsApi.getCountriesWithCities(locale),
  });

  const handleCancel = useCallback(() => {
    onClose();
  }, [onClose]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCancel]);

  const defaultCountry = useMemo(() => {
    if (!countriesWithCities) return undefined;
    return (
      countriesWithCities.find((c) => c.isDefault) ||
      countriesWithCities.find((c) => c.code === 'GE') ||
      countriesWithCities[0]
    );
  }, [countriesWithCities]);

  const effectiveSelectedCountry = tempSelectedCountry || defaultCountry?.code || '';

  const filteredCountries = useMemo(() => {
    if (!countriesWithCities || !searchQuery.trim()) {
      return countriesWithCities || [];
    }

    const query = searchQuery.toLowerCase().trim();
    return countriesWithCities
      .map((country) => {
        const countryMatches = country.name.toLowerCase().includes(query);
        const matchingCities = country.cities.filter((city) =>
          city.name.toLowerCase().includes(query),
        );

        if (countryMatches || matchingCities.length > 0) {
          return {
            ...country,
            cities: countryMatches ? country.cities : matchingCities,
          };
        }
        return null;
      })
      .filter((country): country is CountryWithCities => country !== null);
  }, [countriesWithCities, searchQuery]);

  const expandedCountries = useMemo(() => {
    if (searchQuery.trim()) {
      return new Set(filteredCountries.map((c) => c.id));
    }
    if (userExpandedIds !== null) {
      return userExpandedIds;
    }
    const target =
      countriesWithCities?.find((c) => c.code === effectiveSelectedCountry) || defaultCountry;
    return target ? new Set([target.id]) : new Set<string>();
  }, [searchQuery, filteredCountries, userExpandedIds, countriesWithCities, effectiveSelectedCountry, defaultCountry]);

  const toggleCountry = (countryId: string) => {
    const base = new Set(expandedCountries);
    if (base.has(countryId)) {
      base.delete(countryId);
    } else {
      base.add(countryId);
    }
    setUserExpandedIds(base);
  };

  const handleCountrySelect = (countryCode: string) => {
    setTempSelectedCountry(countryCode);
    setTempSelectedCity('');
  };

  const handleCitySelect = (countryCode: string, cityCode: string) => {
    setTempSelectedCountry(countryCode);
    setTempSelectedCity(cityCode);
  };

  const handleConfirm = () => {
    const countryData = countriesWithCities?.find((c) => c.code === effectiveSelectedCountry);
    const cityData = countryData?.cities.find((c) => c.code === tempSelectedCity);

    if (countryData) {
      onSelect({
        country: countryData,
        city: cityData,
      });
    }
    onClose();
  };

  const selectedCountryData = countriesWithCities?.find((c) => c.code === effectiveSelectedCountry);
  const selectedCityData = selectedCountryData?.cities.find((c) => c.code === tempSelectedCity);

  return (
    <div
      className="fixed inset-0 z-50 mb-0 flex items-center justify-center p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-picker-title"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={handleCancel}
      />

      <div className="relative z-50 flex h-full w-full flex-col overflow-hidden rounded-none bg-white shadow-2xl dark:bg-zinc-900 sm:mx-4 sm:h-auto sm:max-h-[90vh] sm:max-w-3xl sm:rounded-2xl">
        {/* Header */}
        <div className="shrink-0 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between p-4 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-zinc-100 p-2 dark:bg-zinc-800">
                <MapPin className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
              </div>
              <h2
                id="location-picker-title"
                className="text-lg font-semibold text-black dark:text-zinc-50 sm:text-xl"
              >
                {t('selectLocation')}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-lg p-2 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
              aria-label={t('cancel')}
            >
              <X className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />
            </button>
          </div>

          <div className="px-4 pb-4 sm:px-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchLocation')}
                className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-4 text-black placeholder-zinc-400 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-500 dark:focus:ring-zinc-50"
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {isLoading ? (
            <div className="py-12 text-center text-zinc-600 dark:text-zinc-400">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
              <p className="mt-4">{t('loading')}</p>
            </div>
          ) : filteredCountries.length > 0 ? (
            <div className="space-y-3">
              {filteredCountries.map((country) => {
                const isExpanded = expandedCountries.has(country.id);
                const isSelected = effectiveSelectedCountry === country.code;

                return (
                  <div
                    key={country.id}
                    className="overflow-hidden rounded-xl border border-zinc-200 shadow-sm dark:border-zinc-700 dark:shadow-zinc-900/50"
                  >
                    <button
                      type="button"
                      onClick={() => toggleCountry(country.id)}
                      className={`flex w-full items-center justify-between px-4 py-3.5 text-left transition-all ${
                        isSelected
                          ? 'bg-zinc-100 dark:bg-zinc-800'
                          : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                      }`}
                    >
                      <div className="flex flex-1 items-center gap-2">
                        {isSelected && !tempSelectedCity && (
                          <Check className="h-4 w-4 shrink-0 text-black dark:text-zinc-50" />
                        )}
                        <span
                          className={`text-base font-medium ${
                            isSelected && !tempSelectedCity
                              ? 'text-black dark:text-zinc-50'
                              : 'text-zinc-900 dark:text-zinc-100'
                          }`}
                        >
                          {country.name}
                          {country.cities.length > 0 && (
                            <span className="ml-2 text-sm font-normal text-zinc-500 dark:text-zinc-400">
                              · {country.cities.length} {t('citiesCount', { count: country.cities.length })}
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {isExpanded ? (
                          <ChevronDown className="h-5 w-5 text-zinc-500 transition-transform dark:text-zinc-400" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-zinc-500 transition-transform dark:text-zinc-400" />
                        )}
                      </div>
                    </button>
                    {isExpanded && (
                      <div className="border-t border-zinc-200 bg-zinc-50/50 dark:border-zinc-700 dark:bg-zinc-900/50">
                        <button
                          type="button"
                          onClick={() => handleCountrySelect(country.code)}
                          className={`w-full px-6 py-3 text-left transition-all ${
                            isSelected && !tempSelectedCity
                              ? 'bg-black text-white dark:bg-zinc-50 dark:text-black'
                              : 'text-zinc-700 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {isSelected && !tempSelectedCity && (
                              <Check className="h-4 w-4 shrink-0" />
                            )}
                            <span className="text-sm font-medium">
                              {t('selectEntireCountry', { country: country.name })}
                            </span>
                          </div>
                          {isSelected && !tempSelectedCity && (
                            <p className="mt-1 text-xs opacity-80">{t('showJobsInCountry')}</p>
                          )}
                        </button>
                        {country.cities.length > 0 && (
                          <div className="max-h-64 overflow-y-auto border-t border-zinc-200 dark:border-zinc-700">
                            {country.cities.map((city) => {
                              const isCitySelected =
                                effectiveSelectedCountry === country.code &&
                                tempSelectedCity === city.code;
                              return (
                                <button
                                  key={city.id}
                                  type="button"
                                  onClick={() => handleCitySelect(country.code, city.code)}
                                  className={`w-full px-8 py-3 text-left transition-all ${
                                    isCitySelected
                                      ? 'bg-zinc-200 font-medium text-black dark:bg-zinc-700 dark:text-zinc-50'
                                      : 'text-zinc-700 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800'
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    {isCitySelected && <Check className="h-4 w-4 shrink-0" />}
                                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                                    <span className="text-sm">{city.name}</span>
                                  </div>
                                  {isCitySelected && (
                                    <p className="ml-6 mt-1 text-xs opacity-80">
                                      {t('showJobsInCity')}
                                    </p>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-zinc-500 dark:text-zinc-400">
              <p>{t('noResults')}</p>
            </div>
          )}
        </div>

        {(selectedCountryData || selectedCityData) && (
          <div className="shrink-0 border-t border-zinc-200 bg-gradient-to-r from-zinc-50 to-zinc-100 px-4 py-3 dark:border-zinc-700 dark:from-zinc-900 dark:to-zinc-800 sm:px-6">
            <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <MapPin className="h-3.5 w-3.5" />
              <span className="font-medium text-black dark:text-zinc-50">
                {selectedCountryData?.name}
                {selectedCityData && ` / ${selectedCityData.name}`}
              </span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
          <button
            type="button"
            onClick={handleCancel}
            className="rounded-lg border border-zinc-300 bg-white px-5 py-2.5 font-medium text-black transition-all hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!effectiveSelectedCountry}
            className="rounded-lg bg-black px-5 py-2.5 font-medium text-white shadow-lg shadow-black/10 transition-all hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-black dark:shadow-zinc-50/10 dark:hover:bg-zinc-200"
          >
            {t('confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function LocationPickerModal(props: LocationPickerModalProps) {
  if (!props.isOpen) return null;
  return (
    <LocationPickerModalContent
      key={`${props.selectedCountry || ''}-${props.selectedCity || ''}`}
      onClose={props.onClose}
      onSelect={props.onSelect}
      selectedCountry={props.selectedCountry}
      selectedCity={props.selectedCity}
    />
  );
}
