'use client';

import { useState, useMemo } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { skillsApi } from '@/src/lib/skills-api';
import { useDebounce } from '@/lib/useDebounce';
import { SkillLevel, type Skill, type ResumeSkillDto } from '@/src/types/resume';
import { VacancySkillRequirement, type VacancySkillDto } from '@/src/types/vacancy';

interface SkillsSelectorProps {
  value: (ResumeSkillDto | VacancySkillDto)[];
  onChange: (skills: (ResumeSkillDto | VacancySkillDto)[]) => void;
  initialSkills?: Skill[];
  showRequirement?: boolean;
}

const SKILL_LEVELS: SkillLevel[] = [
  SkillLevel.BEGINNER,
  SkillLevel.INTERMEDIATE,
  SkillLevel.ADVANCED,
  SkillLevel.EXPERT,
];
const DEFAULT_SKILL_LEVEL: SkillLevel = SkillLevel.INTERMEDIATE;
const DEBOUNCE_MS = 300;
const MAX_SUGGESTIONS = 10;

export function SkillsSelector({
  value,
  onChange,
  initialSkills,
  showRequirement = false,
}: SkillsSelectorProps) {
  const t = useTranslations('resume');
  const locale = useLocale();
  const [searchQuery, setSearchQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [addedSkillNames, setAddedSkillNames] = useState<Map<string, string>>(
    () => new Map(),
  );
  const debouncedQuery = useDebounce(searchQuery, DEBOUNCE_MS);

  const { data: searchResults = [], isLoading } = useQuery({
    queryKey: ['skills', 'search', debouncedQuery, locale],
    queryFn: () => skillsApi.searchSkills(debouncedQuery || undefined, locale, MAX_SUGGESTIONS),
    enabled: true,
  });

  const selectedIds = useMemo(() => new Set(value.map((v) => v.skillId)), [value]);
  const suggestions = useMemo(
    () => searchResults.filter((skill) => !selectedIds.has(skill.id)),
    [searchResults, selectedIds],
  );

  // Persistent lookup combining initialSkills, user-added skills, and current searchResults
  const skillNameLookup = useMemo(() => {
    const lookup = new Map<string, string>();
    initialSkills?.forEach((skill) => lookup.set(skill.id, skill.name));
    addedSkillNames.forEach((name, id) => lookup.set(id, name));
    searchResults.forEach((skill) => {
      if (!lookup.has(skill.id)) {
        lookup.set(skill.id, skill.name);
      }
    });
    return lookup;
  }, [initialSkills, addedSkillNames, searchResults]);

  const addSkill = (skill: Skill) => {
    setAddedSkillNames((prev) => {
      const next = new Map(prev);
      next.set(skill.id, skill.name);
      return next;
    });

    if (showRequirement) {
      onChange([
        ...value,
        {
          skillId: skill.id,
          level: DEFAULT_SKILL_LEVEL,
          requirement: VacancySkillRequirement.REQUIRED,
        } as VacancySkillDto,
      ]);
    } else {
      onChange([...value, { skillId: skill.id, level: DEFAULT_SKILL_LEVEL }]);
    }
    setSearchQuery('');
    setIsFocused(false);
  };

  const removeSkill = (skillId: string) => {
    onChange(value.filter((item) => item.skillId !== skillId));
  };

  const updateSkillLevel = (skillId: string, level: SkillLevel) => {
    onChange(value.map((item) => (item.skillId === skillId ? { ...item, level } : item)));
  };

  const updateSkillRequirement = (skillId: string, requirement: VacancySkillRequirement) => {
    onChange(
      value.map((item) =>
        item.skillId === skillId ? ({ ...item, requirement } as VacancySkillDto) : item,
      ),
    );
  };

  const selectedSkills = useMemo(
    () =>
      value.map((item) => ({
        ...item,
        name: skillNameLookup.get(item.skillId) || item.skillId,
      })),
    [value, skillNameLookup],
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setIsFocused(true);
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setTimeout(() => setIsFocused(false), 200);
          }}
          placeholder={t('skills.searchPlaceholder')}
          className="w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm text-black placeholder-zinc-500 focus:border-black focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder-zinc-400 dark:focus:border-zinc-50 dark:focus:ring-zinc-50"
        />
        {isLoading && (
          <div className="absolute right-3 top-2.5 text-sm text-zinc-500 dark:text-zinc-400">
            ...
          </div>
        )}
        {isFocused && suggestions.length > 0 && (
          <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-800">
            {suggestions.map((skill) => (
              <button
                key={skill.id}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                }}
                onClick={() => addSkill(skill)}
                className="w-full px-4 py-2 text-left text-sm text-black hover:bg-zinc-100 dark:text-zinc-50 dark:hover:bg-zinc-700"
              >
                {skill.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedSkills.length > 0 && (
        <div className="space-y-2">
          {selectedSkills.map((item) => (
            <div
              key={item.skillId}
              className="flex flex-wrap items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <span className="min-w-[120px] flex-1 text-sm font-medium text-black dark:text-zinc-50">
                {item.name}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={item.level}
                  onChange={(e) => updateSkillLevel(item.skillId, e.target.value as SkillLevel)}
                  aria-label={t('skills.level')}
                  className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-black focus:border-black focus:outline-none dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50"
                >
                  {SKILL_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {t(`skillLevel.${level.toLowerCase()}`)}
                    </option>
                  ))}
                </select>
                {showRequirement && 'requirement' in item && (
                  <select
                    value={item.requirement}
                    onChange={(e) =>
                      updateSkillRequirement(
                        item.skillId,
                        e.target.value as VacancySkillRequirement,
                      )
                    }
                    className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-black focus:border-black focus:outline-none dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-50"
                  >
                    <option value={VacancySkillRequirement.REQUIRED}>
                      {t('skillRequirement.required')}
                    </option>
                    <option value={VacancySkillRequirement.OPTIONAL}>
                      {t('skillRequirement.optional')}
                    </option>
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => removeSkill(item.skillId)}
                  className="rounded-md p-1 text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-50"
                  aria-label={t('skills.removeSkill')}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
