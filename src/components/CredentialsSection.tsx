import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  DEFAULT_PAGE_CONTENT,
  EDUCATION_LIST,
  EducationItem,
  PageContentConfig,
  ProjectCategory,
  SKILLS_LIST,
  SkillItem,
} from '../data/portfolioData';

interface CredentialsSectionProps {
  education?: EducationItem[];
  skills?: SkillItem[];
  pageContent?: PageContentConfig;
  onFilterProjectsBySkill: (category: ProjectCategory) => void;
}

export function CredentialsSection({
  education = EDUCATION_LIST,
  skills = SKILLS_LIST,
  pageContent = DEFAULT_PAGE_CONTENT,
  onFilterProjectsBySkill,
}: CredentialsSectionProps) {
  const [selectedSkill, setSelectedSkill] = useState<SkillItem>(skills[0] ?? SKILLS_LIST[0]);

  useEffect(() => {
    if (skills.length > 0 && !skills.some((s) => s.id === selectedSkill?.id)) {
      setSelectedSkill(skills[0]);
    }
  }, [skills, selectedSkill]);

  return (
    <section
      id="credentials"
      aria-labelledby="credentials-heading"
      className="w-full border-b border-outline bg-surface-container py-16 md:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Education Column */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-col gap-1 border-b border-outline pb-4">
              <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                {pageContent.educationEyebrow}
              </span>
              <h2
                id="credentials-heading"
                className="font-display text-3xl md:text-4xl text-on-surface uppercase tracking-[0.5px]"
              >
                {pageContent.educationHeading}
              </h2>
            </div>

            <div className="flex flex-col divide-y divide-outline">
              {education.map((edu) => (
                <div
                  key={edu.id}
                  className="py-6 first:pt-2 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-base font-semibold text-on-surface uppercase">
                      {edu.degree}
                    </h3>
                    <p className="font-body text-sm text-on-surface-variant">
                      {edu.institution}
                    </p>
                    <p className="font-body text-xs text-on-surface-variant/80 mt-1">
                      {edu.focus}
                    </p>
                  </div>
                  <span className="font-body text-[13px] font-semibold tracking-[1.2px] text-primary tabular-nums shrink-0">
                    {edu.year}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Skills Column */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-col gap-1 border-b border-outline pb-4">
              <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                {pageContent.skillsEyebrow}
              </span>
              <h2 className="font-display text-3xl md:text-4xl text-on-surface uppercase tracking-[0.5px]">
                {pageContent.skillsHeading}
              </h2>
            </div>

            <div
              role="group"
              aria-label="Interactive design capabilities and software skills"
              className="flex flex-wrap gap-2 pt-1"
            >
              {skills.map((skill) => {
                const isSelected = selectedSkill?.id === skill.id;
                return (
                  <button
                    key={skill.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSkill(skill)}
                    className={`inline-flex items-center px-4 py-2 border rounded-sm font-body text-xs font-medium tracking-[1px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      isSelected
                        ? 'border-primary bg-surface-container-high text-primary'
                        : 'border-outline bg-surface text-on-surface hover:border-primary hover:text-primary'
                    }`}
                  >
                    {skill.label}
                  </button>
                );
              })}
            </div>

            {selectedSkill && (
              <div className="mt-2 p-6 bg-surface border border-outline rounded-sm flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-title text-base font-semibold text-on-surface uppercase">
                    {selectedSkill.label}
                  </h3>
                  <span className="font-body text-xs text-primary">
                    {selectedSkill.proficiency}
                  </span>
                </div>
                <p className="font-body text-sm leading-[22px] text-on-surface-variant">
                  {selectedSkill.summary}
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onFilterProjectsBySkill(selectedSkill.relatedCategory)}
                    className="group inline-flex items-center gap-2 font-body text-xs font-semibold tracking-[1px] text-primary uppercase cursor-pointer hover:text-on-surface transition-colors duration-150"
                  >
                    <span>View {selectedSkill.relatedCategory} Work</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
