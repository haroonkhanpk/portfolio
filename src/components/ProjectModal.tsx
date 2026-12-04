import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';
import { ResilientImage } from './ResilientImage';
import { EditorialArtwork } from './EditorialArtwork';

interface ProjectModalProps {
  project: ProjectItem | null;
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  onClose: () => void;
  onInquireProject: (projectTitle: string) => void;
}

export function ProjectModal({
  project,
  projects,
  onSelectProject,
  onClose,
  onInquireProject,
}: ProjectModalProps) {
  const currentIndex = project ? projects.findIndex((p) => p.id === project.id) : -1;
  const prevProject =
    currentIndex > 0 ? projects[currentIndex - 1] : projects[projects.length - 1];
  const nextProject =
    currentIndex >= 0 && currentIndex < projects.length - 1
      ? projects[currentIndex + 1]
      : projects[0];

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && nextProject) {
        onSelectProject(nextProject);
      } else if (event.key === 'ArrowLeft' && prevProject) {
        onSelectProject(prevProject);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, nextProject, prevProject, onSelectProject, onClose]);

  if (!project) return null;

  const mediaUrl = project.mediaType === 'video' ? project.video : project.image;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl h-[92vh] md:h-[86vh] bg-surface border border-outline rounded-sm flex flex-col overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top Case Study Bar */}
        <div className="flex items-center justify-between gap-4 px-4 md:px-6 py-3.5 border-b border-outline bg-surface-container shrink-0">
          <div className="flex items-center gap-3 text-xs text-on-surface-variant min-w-0">
            <span className="font-semibold text-primary tabular-nums shrink-0">
              {project.index}
            </span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.client}</span>
            <span className="hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline tabular-nums shrink-0">{project.year}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {projects.length > 1 && (
              <div className="flex items-center gap-1 mr-2">
                <button
                  type="button"
                  onClick={() => prevProject && onSelectProject(prevProject)}
                  aria-label="Previous project"
                  className="inline-flex items-center justify-center w-8 h-8 border border-outline bg-surface text-on-surface rounded-sm cursor-pointer transition-colors duration-150 hover:border-primary hover:text-primary"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => nextProject && onSelectProject(nextProject)}
                  aria-label="Next project"
                  className="inline-flex items-center justify-center w-8 h-8 border border-outline bg-surface text-on-surface rounded-sm cursor-pointer transition-colors duration-150 hover:border-primary hover:text-primary"
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="inline-flex items-center justify-center w-8 h-8 border border-outline bg-surface text-on-surface rounded-sm cursor-pointer transition-colors duration-150 hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Split-Screen Content: Left Gallery Stage (7 cols) + Right Editorial Dossier (5 cols) */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
          {/* Left Stage: Full-Height Uncropped Preview */}
          <div
            className={`lg:col-span-7 min-h-[320px] lg:min-h-0 h-full flex items-center justify-center p-4 md:p-8 border-b lg:border-b-0 lg:border-r border-outline overflow-hidden ${
              project.isVectorMark ? 'bg-[#F5F5F0]' : 'bg-[#00110E]'
            }`}
          >
            {project.mediaType === 'video' && project.video ? (
              <video
                key={project.video}
                src={project.video}
                controls
                autoPlay
                playsInline
                className="max-h-full max-w-full w-auto h-full rounded-sm object-contain"
              />
            ) : project.image ? (
              <ResilientImage
                src={project.image}
                alt={project.imageAlt ?? project.title}
                title={project.title}
                className="max-h-full max-w-full w-auto h-auto object-contain rounded-sm"
              />
            ) : (
              <div className="w-full max-w-xl aspect-video">
                <EditorialArtwork
                  variant={project.artworkVariant ?? 'editorial-print'}
                  title={project.title}
                />
              </div>
            )}
          </div>

          {/* Right Dossier: Scrollable Editorial Brief */}
          <div className="lg:col-span-5 min-h-0 overflow-y-auto p-6 md:p-8 flex flex-col justify-between gap-6 bg-surface">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <span className="font-body text-[11px] font-semibold tracking-[1.2px] text-primary uppercase">
                  {project.mediaType === 'video' ? 'Motion Case Study' : 'Design Case Study'}
                </span>
                <h2
                  id="project-modal-title"
                  className="font-display text-3xl md:text-4xl text-on-surface uppercase tracking-wide leading-tight"
                >
                  {project.title}
                </h2>
                <p className="font-body text-sm leading-relaxed text-on-surface-variant">
                  {project.summary}
                </p>
              </div>

              {/* Unboxed Metadata Grid */}
              <dl className="grid grid-cols-2 gap-4 py-4 border-t border-b border-outline">
                <div>
                  <dt className="font-body text-[11px] font-medium tracking-[1.2px] text-primary uppercase">
                    Client
                  </dt>
                  <dd className="font-body text-sm text-on-surface mt-1">{project.client}</dd>
                </div>
                <div>
                  <dt className="font-body text-[11px] font-medium tracking-[1.2px] text-primary uppercase">
                    Role
                  </dt>
                  <dd className="font-body text-sm text-on-surface mt-1">{project.role}</dd>
                </div>
                <div>
                  <dt className="font-body text-[11px] font-medium tracking-[1.2px] text-primary uppercase">
                    Timeline
                  </dt>
                  <dd className="font-body text-sm text-on-surface mt-1 tabular-nums">
                    {project.duration}
                  </dd>
                </div>
                <div>
                  <dt className="font-body text-[11px] font-medium tracking-[1.2px] text-primary uppercase">
                    Format
                  </dt>
                  <dd className="font-body text-sm text-on-surface mt-1 uppercase tabular-nums">
                    {project.aspectRatio ?? '4:5'} · {project.mediaType}
                  </dd>
                </div>
              </dl>

              {/* Deliverables */}
              <div className="flex flex-col gap-1.5">
                <h3 className="font-body text-[11px] font-semibold tracking-[1.2px] text-primary uppercase">
                  Deliverables
                </h3>
                <p className="font-body text-sm text-on-surface">
                  {project.deliverables.join(' · ')}
                </p>
              </div>

              {/* Narrative Sections */}
              <div className="flex flex-col gap-4 border-t border-outline pt-4">
                <div className="flex flex-col gap-1">
                  <h3 className="font-body text-[11px] font-semibold tracking-[1.2px] text-primary uppercase">
                    The Challenge
                  </h3>
                  <p className="font-body text-sm leading-relaxed text-on-surface-variant">
                    {project.challenge}
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-body text-[11px] font-semibold tracking-[1.2px] text-primary uppercase">
                    Creative Approach
                  </h3>
                  <p className="font-body text-sm leading-relaxed text-on-surface-variant">
                    {project.solution}
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-body text-[11px] font-semibold tracking-[1.2px] text-primary uppercase">
                    Measured Outcome
                  </h3>
                  <p className="font-body text-sm leading-relaxed text-on-surface">
                    {project.outcome}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-outline flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onInquireProject(project.title)}
                className="group inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-3 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Inquire Similar Work</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              {mediaUrl && (
                <a
                  href={mediaUrl}
                  download
                  className="inline-flex items-center gap-1.5 px-4 py-3 border border-outline bg-surface-container text-on-surface-variant rounded-sm text-xs uppercase tracking-[1px] whitespace-nowrap shrink-0 hover:border-primary hover:text-on-surface transition-colors duration-150"
                >
                  <span>Asset File</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
