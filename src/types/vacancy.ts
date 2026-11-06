import { Currency, EmploymentType, Schedule, SkillLevel } from './resume';

// Re-export for convenience
export { EmploymentType, Schedule, Currency, SkillLevel } from './resume';

export enum WorkExperience {
  NO_MATTER = 'NO_MATTER',
  FROM_1_TO_3_YEARS = 'FROM_1_TO_3_YEARS',
  FROM_3_TO_6_YEARS = 'FROM_3_TO_6_YEARS',
  NO_EXPERIENCE = 'NO_EXPERIENCE',
  MORE_THAN_6_YEARS = 'MORE_THAN_6_YEARS',
}

export enum PaymentPeriod {
  TWICE_A_MONTH = 'TWICE_A_MONTH',
  ONCE_A_MONTH = 'ONCE_A_MONTH',
  PER_PROJECT = 'PER_PROJECT',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
}

export enum VacancyStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  PAUSED = 'PAUSED',
  CLOSED = 'CLOSED',
}

export enum VacancySkillRequirement {
  REQUIRED = 'REQUIRED',
  OPTIONAL = 'OPTIONAL',
}

export enum ApplicationStatus {
  SENT = 'SENT',
  VIEWED = 'VIEWED',
  INVITED = 'INVITED',
  REJECTED = 'REJECTED',
  ACCEPTED = 'ACCEPTED',
}

export enum TranslationStatus {
  PENDING = 'PENDING',
  DONE = 'DONE',
  FAILED = 'FAILED',
  STALE = 'STALE',
}

export enum TranslatorType {
  MACHINE = 'MACHINE',
  HUMAN = 'HUMAN',
}

export interface Skill {
  id: string;
  name: string;
  aliases: string[];
  createdAt: string;
  updatedAt: string;
  translations?: Array<{ locale: string; name: string }>;
}

export interface VacancySkill {
  vacancyId: string;
  skillId: string;
  level: SkillLevel;
  requirement: VacancySkillRequirement;
  skill: Skill;
}

export interface VacancyTranslation {
  id: string;
  vacancyId: string;
  locale: string;
  title?: string;
  specialization?: string;
  description?: string;
  responsibilities?: string;
  requirements?: string;
  howToApply?: string;
  parentUpdatedAt?: string;
  isMachine: boolean;
  translator?: TranslatorType;
  status: TranslationStatus;
  confidence?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Vacancy {
  id: string;
  employerId: string;
  title: string;
  specialization?: string;
  description: string;
  responsibilities?: string;
  requirements?: string;
  salaryFrom?: number;
  salaryTo?: number;
  currency?: Currency;
  convertedSalaryFrom?: number;
  convertedSalaryTo?: number;
  convertedCurrency?: Currency;
  currencyConversions?: Array<{
    currency: Currency;
    amount: number;
    symbol: string;
    name: string;
  }>;
  countryId?: string;
  cityId?: string;
  country?: {
    id: string;
    code: string;
    name?: string;
    translations?: Array<{ locale: string; name: string }>;
  };
  city?: {
    id: string;
    code: string;
    name?: string;
    translations?: Array<{ locale: string; name: string }>;
  };
  employmentTypes: EmploymentType[];
  schedules: Schedule[];
  workExperience?: WorkExperience;
  paymentPeriod?: PaymentPeriod;
  status: VacancyStatus;
  viewsCount: number;
  responsesCount: number;
  sourceLocale?: string;
  createdAt: string;
  updatedAt: string;
  employer?: {
    id: string;
    userId: string;
    companyName?: string;
    description?: string;
    website?: string;
    logo?: string;
    coverPhoto?: string;
    city?: string;
    country?: string;
    user?: {
      id: string;
      email: string;
      phone?: string;
      role: string;
    };
    translations?: Array<{
      locale: string;
      companyName?: string;
      description?: string;
      tagline?: string;
    }>;
  };
  skills: VacancySkill[];
  translations?: VacancyTranslation[];
}

export interface VacancyApplication {
  id: string;
  vacancyId: string;
  resumeId: string;
  status: ApplicationStatus;
  coverLetter?: string;
  createdAt: string;
  updatedAt: string;
  vacancy?: Vacancy;
  resume?: {
    id: string;
    userId: string;
    title: string;
    user?: {
      id: string;
      email: string;
      phone?: string;
      candidateProfile?: {
        firstName?: string;
        lastName?: string;
        middleName?: string;
        photo?: string;
      };
    };
    skills?: Array<{
      skillId: string;
      skill: Skill;
      level: SkillLevel;
    }>;
    experiences?: Array<{
      id: string;
      company: string;
      position: string;
      startDate: string;
      endDate?: string;
      description?: string;
      order: number;
    }>;
    educations?: Array<{
      id: string;
      institution: string;
      degree: string;
      field?: string;
      startDate: string;
      endDate?: string;
      order: number;
    }>;
  };
}

export interface VacancySkillDto {
  skillId: string;
  level: SkillLevel;
  requirement: VacancySkillRequirement;
}

export interface CreateVacancyDto {
  title: string;
  specialization?: string;
  description: string;
  responsibilities?: string;
  requirements?: string;
  salaryFrom?: number;
  salaryTo?: number;
  currency?: Currency;
  countryCode?: string;
  cityCode?: string;
  employmentTypes?: EmploymentType[];
  schedules?: Schedule[];
  workExperience?: WorkExperience;
  paymentPeriod?: PaymentPeriod;
  status?: VacancyStatus;
  sourceLocale?: string;
  skills?: VacancySkillDto[];
}

export type UpdateVacancyDto = Partial<CreateVacancyDto>;

export interface UpdateVacancyStatusDto {
  status: VacancyStatus;
}

export interface CreateApplicationDto {
  resumeId: string;
  coverLetter?: string;
}

export interface UpdateApplicationStatusDto {
  status: ApplicationStatus;
}

export interface VacancyFilters {
  page?: number;
  limit?: number;
  search?: string;
  countryCode?: string;
  cityCode?: string;
  skillIds?: string[];
  salaryFrom?: number;
  salaryTo?: number;
  currency?: Currency;
  employmentType?: EmploymentType;
  workSchedule?: Schedule;
  workExperience?: WorkExperience;
}
