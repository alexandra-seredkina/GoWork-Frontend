import { apiRequest } from './api';

export interface Country {
  id: string;
  code: string;
  name: string;
  isDefault: boolean;
}

export interface City {
  id: string;
  code: string;
  name: string;
}

interface CityWithCountry extends City {
  country: {
    id: string;
    code: string;
    name: string;
  };
}

export interface CountryWithCities extends Country {
  cities: City[];
}

export const locationsApi = {
  getCountriesWithCities: async (locale?: string): Promise<CountryWithCities[]> => {
    const lang = encodeURIComponent(locale || 'en');
    const [countries, allCities] = await Promise.all([
      apiRequest<Country[]>(`/api/country?lang=${lang}`, { method: 'GET' }),
      apiRequest<CityWithCountry[]>(`/api/city?lang=${lang}`, { method: 'GET' }),
    ]);

    const citiesByCountry = new Map<string, City[]>();
    for (const city of allCities) {
      const code = city.country?.code;
      if (!code) continue;
      const list = citiesByCountry.get(code) ?? [];
      list.push({ id: city.id, code: city.code, name: city.name });
      citiesByCountry.set(code, list);
    }

    return countries.map((country) => ({
      ...country,
      cities: citiesByCountry.get(country.code) ?? [],
    }));
  },

  getCountries: async (locale?: string): Promise<Country[]> => {
    const lang = encodeURIComponent(locale || 'en');
    return apiRequest<Country[]>(`/api/country?lang=${lang}`, {
      method: 'GET',
    });
  },

  getCities: async (countryCode: string, locale?: string): Promise<City[]> => {
    const lang = encodeURIComponent(locale || 'en');
    return apiRequest<City[]>(
      `/api/country/${encodeURIComponent(countryCode)}/city?lang=${lang}`,
      { method: 'GET' },
    );
  },
};
