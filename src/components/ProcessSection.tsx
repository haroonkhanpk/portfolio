import { useState } from 'react';
import { Compass, Search, Brush, Sparkles, CheckCircle2 } from 'lucide-react';
import {
  DEFAULT_PAGE_CONTENT,
  DESIGNER_PROFILE,
  PROCESS_STAGES,
  PageContentConfig,
  ProcessStage,
} from '../data/portfolioData';

function StageIcon({ name }: { name: ProcessStage['iconName'] }) {
  switch (name) {
    case 'explore':
      return <Compass className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />;
    case 'search':
      return <Search className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />;
    case 'brush':
      return <Brush className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />;
    case 'animation':
      return <Sparkles className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />;
    case 'task_alt':
      return <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />;
  }
}

interface ProcessSectionProps {
  philosophy?: string;
  stages?: ProcessStage[];
  pageContent?: PageContentConfig;
}

export function ProcessSection({
  philosophy = DESIGNER_PROFILE.philosophy,
  stages = PROCESS_STAGES,
  pageContent = DEFAULT_PAGE_CONTENT,
}: ProcessSectionProps) {
  const [activeStageId, setActiveStageId] = useState<string>(stages[0]?.id ?? 'discover');

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="w-full border-b border-outline bg-surface py-16 md:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Section Header + Creative Philosophy Panel */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <div className="flex flex-col gap-1">
              <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                {pageContent.processEyebrow}
              </span>
              <h2
                id="process-heading"
                className="font-display text-4xl md:text-[72px] md:leading-[74px] tracking-[1px] text-on-surface uppercase"
              >
                {pageContent.processHeading}
              </h2>
            </div>

            <aside
              aria-label="Creative Philosophy"
              className="bg-surface-container border border-outline p-8 rounded-sm flex flex-col gap-4"
            >
              <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                {pageContent.philosophyLabel}
              </span>
              <blockquote className="flex flex-col gap-2">
                <span
                  className="font-display text-5xl text-primary leading-none"
                  aria-hidden="true"
                >
                  “
                </span>
                <p className="font-title text-xl leading-[28px] font-semibold tracking-[-0.1px] text-on-surface text-pretty">
                  {philosophy}
                </p>
              </blockquote>
            </aside>
          </div>

          {/* Right: 5-Stage Interactive Editorial Timeline */}
          <div className="lg:col-span-7">
            <ol className="flex flex-col divide-y divide-outline border-t border-b border-outline">
              {stages.map((stage) => {
                const isExpanded = activeStageId === stage.id;
                return (
                  <li key={stage.id}>
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setActiveStageId(stage.id)}
                      className="w-full py-6 text-left flex items-start gap-6 cursor-pointer transition-colors duration-150 hover:bg-surface-container/50 px-2 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <span className="font-body text-[13px] font-semibold tracking-[1.2px] text-primary tabular-nums pt-1 shrink-0">
                        {stage.step}
                      </span>

                      <div className="flex-1 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2.5">
                            <StageIcon name={stage.iconName} />
                            <h3 className="font-title text-xl leading-[28px] font-semibold text-on-surface uppercase">
                              {stage.title}
                            </h3>
                          </div>
                          <span className="font-body text-xs text-on-surface-variant tabular-nums">
                            {stage.duration}
                          </span>
                        </div>

                        <p className="font-body text-sm leading-[22px] text-on-surface-variant text-pretty">
                          {stage.description}
                        </p>

                        {isExpanded && (
                          <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-on-surface">
                            <span className="text-primary font-medium">Deliverables:</span>
                            <span className="text-on-surface-variant">
                              {stage.deliverables.join(' · ')}
                            </span>
                          </div>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
