export enum ResumeStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  HIDDEN = 'HIDDEN',
  ARCHIVED = 'ARCHIVED',
}

export enum ResumeVisibility {
  PUBLIC_SEARCH = 'PUBLIC_SEARCH',
  PRIVATE_LINK = 'PRIVATE_LINK',
  HIDDEN_FROM_COMPANIES = 'HIDDEN_FROM_COMPANIES',
}

export enum EmploymentType {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  CONTRACT = 'CONTRACT',
  FREELANCE = 'FREELANCE',
  INTERNSHIP = 'INTERNSHIP',
}

export enum Schedule {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  FLEXIBLE = 'FLEXIBLE',
  REMOTE = 'REMOTE',
  HYBRID = 'HYBRID',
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

export enum SkillLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
  EXPERT = 'EXPERT',
}

export enum LanguageLevel {
  BASIC = 'BASIC',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
  NATIVE = 'NATIVE',
}

export interface Skill {
  id: string;
  name: string;
  aliases: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ResumeSkill {
  resumeId: string;
  skillId: string;
  level: SkillLevel;
  skill: Skill;
}

export interface ResumeExperience {
  id: string;
  resumeId: string;
  company: string;
  position: string;
  startDate: string;
  endDate?: string;
  description?: string;
  order: number;
}

export interface ResumeEducation {
  id: string;
  resumeId: string;
  institution: string;
  degree: string;
  field?: string;
  startDate: string;
  endDate?: string;
  order: number;
}

export interface ResumeLanguage {
  id: string;
  resumeId: string;
  language: string;
  level: LanguageLevel;
}

export interface CurrencyConversion {
  currency: Currency;
  amount: number;
  symbol: string;
  name: string;
}

export interface Resume {
  id: string;
  userId: string;
  title: string;
  specialization?: string;
  salary?: number;
  currency?: Currency;
  convertedSalary?: number;
  convertedCurrency?: Currency;
  currencyConversions?: CurrencyConversion[];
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
  summary?: string;
  status: ResumeStatus;
  visibility: ResumeVisibility;
  activityScore: number;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    email: string;
    phone?: string;
    role: string;
    candidateProfile?: {
      firstName?: string;
      lastName?: string;
      middleName?: string;
      photo?: string;
      coverPhoto?: string;
      birthDate?: string;
    };
  };
  skills: ResumeSkill[];
  experiences: ResumeExperience[];
  educations: ResumeEducation[];
  languages: ResumeLanguage[];
}

export interface ResumeSkillDto {
  skillId: string;
  level: SkillLevel;
}

export interface ResumeExperienceDto {
  company: string;
  position: string;
  startDate: string;
  endDate?: string;
  description?: string;
  order?: number;
}

export interface ResumeEducationDto {
  institution: string;
  degree: string;
  field?: string;
  startDate: string;
  endDate?: string;
  order?: number;
}

export interface ResumeLanguageDto {
  language: string;
  level: LanguageLevel;
}

export interface CreateResumeDto {
  title: string;
  specialization?: string;
  salary?: number;
  currency?: Currency;
  countryCode?: string;
  cityCode?: string;
  employmentTypes?: EmploymentType[];
  schedules?: Schedule[];
  summary?: string;
  status?: ResumeStatus;
  visibility?: ResumeVisibility;
  skills?: ResumeSkillDto[];
  experiences?: ResumeExperienceDto[];
  educations?: ResumeEducationDto[];
  languages?: ResumeLanguageDto[];
}

export type UpdateResumeDto = Partial<CreateResumeDto>;

export interface UpdateResumeStatusDto {
  status: ResumeStatus;
}
