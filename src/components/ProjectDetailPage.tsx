import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';
import { navigate } from '../lib/router';
import { ResilientImage } from './ResilientImage';
import { EditorialArtwork } from './EditorialArtwork';

interface ProjectDetailPageProps {
  project: ProjectItem | null;
  projects: ProjectItem[];
}

export function ProjectDetailPage({ project, projects }: ProjectDetailPageProps) {
  const published = projects.filter((p) => (p.status ?? 'published') === 'published');

  if (!project) {
    return (
      <section className="w-full py-24 px-4 md:px-8 max-w-4xl mx-auto text-center flex flex-col items-center gap-6">
        <span className="text-xs font-semibold tracking-[1.2px] text-primary uppercase">
          Case Study Not Found
        </span>
        <h1 className="font-display text-5xl text-on-surface uppercase">Project Unavailable</h1>
        <p className="text-sm text-on-surface-variant max-w-md">
          The requested project link could not be located or has moved. Browse all published works
          in the archive.
        </p>
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="bg-primary text-on-primary px-6 py-3 rounded-sm text-xs font-semibold tracking-[1px] uppercase cursor-pointer"
        >
          Back to All Projects
        </button>
      </section>
    );
  }

  const currentIndex = published.findIndex((p) => p.id === project.id);
  const prevProject =
    currentIndex > 0 ? published[currentIndex - 1] : published[published.length - 1];
  const nextProject =
    currentIndex >= 0 && currentIndex < published.length - 1
      ? published[currentIndex + 1]
      : published[0];

  const isVerticalReel = project.mediaType === 'video' || project.aspectRatio === '9:16';

  return (
    <article className="w-full bg-surface py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-12">
        {/* Top Breadcrumb + Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline pb-5">
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[1px] text-on-surface-variant uppercase hover:text-primary cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Projects</span>
          </button>

          <div className="flex items-center gap-3 text-xs uppercase tracking-[1px]">
            <span className="text-primary font-semibold tabular-nums">{project.index}</span>
            <span className="text-on-surface-variant">/</span>
            <span className="text-on-surface-variant">{project.category}</span>
            <span className="text-on-surface-variant">/</span>
            <span className="text-on-surface font-medium">{project.year}</span>
          </div>
        </div>

        {/* Hero Title & Overview */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 flex flex-col gap-3">
            <span className="font-body text-xs font-semibold tracking-[1.2px] text-primary uppercase">
              {project.client} · {project.category}
            </span>
            <h1 className="font-display text-4xl sm:text-6xl md:text-[72px] md:leading-[74px] text-on-surface uppercase text-balance">
              {project.title}
            </h1>
          </div>
          <div className="lg:col-span-4">
            <p className="font-body text-sm md:text-base leading-relaxed text-on-surface-variant">
              {project.summary}
            </p>
          </div>
        </header>

        {/* Main Showcase Media Stage + Case Study Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Uncropped Media Stage */}
          <div
            className={`lg:col-span-7 border border-outline rounded-sm overflow-hidden flex items-center justify-center p-4 md:p-8 ${
              project.isVectorMark ? 'bg-[#F5F5F0]' : 'bg-surface-container'
            }`}
          >
            {project.mediaType === 'video' && project.video ? (
              <video
                key={project.video}
                src={project.video}
                controls
                autoPlay
                loop
                playsInline
                className={`w-full rounded-sm border border-outline bg-black object-contain ${
                  isVerticalReel ? 'max-h-[78vh] max-w-md' : 'max-h-[75vh]'
                }`}
              />
            ) : project.image ? (
              <ResilientImage
                src={project.image}
                alt={project.imageAlt ?? project.title}
                title={project.title}
                className="w-auto max-w-full max-h-[78vh] object-contain rounded-sm"
              />
            ) : (
              <div className="w-full aspect-video">
                <EditorialArtwork
                  variant={project.artworkVariant ?? 'editorial-print'}
                  title={project.title}
                />
              </div>
            )}
          </div>

          {/* Structured Case Study Sidebar */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <dl className="grid grid-cols-2 gap-4 p-5 bg-surface-container border border-outline rounded-sm">
              <div>
                <dt className="text-[11px] font-medium tracking-[1.2px] text-primary uppercase">
                  Client / Brand
                </dt>
                <dd className="text-sm font-medium text-on-surface mt-1">{project.client}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium tracking-[1.2px] text-primary uppercase">
                  Year
                </dt>
                <dd className="text-sm font-medium text-on-surface tabular-nums mt-1">
                  {project.year}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium tracking-[1.2px] text-primary uppercase">
                  Role
                </dt>
                <dd className="text-sm font-medium text-on-surface mt-1">{project.role}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium tracking-[1.2px] text-primary uppercase">
                  Timeline
                </dt>
                <dd className="text-sm font-medium text-on-surface mt-1">{project.duration}</dd>
              </div>
            </dl>

            <div className="p-5 bg-surface-container border border-outline rounded-sm flex flex-col gap-3">
              <span className="text-[11px] font-semibold tracking-[1.2px] text-primary uppercase">
                Deliverables
              </span>
              <div className="flex flex-wrap gap-2">
                {project.deliverables.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1.5 border border-outline bg-surface text-xs text-on-surface uppercase tracking-[0.8px] rounded-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-5">
              <div>
                <h2 className="text-[11px] font-semibold tracking-[1.2px] text-primary uppercase mb-1.5">
                  Challenge &amp; Brief
                </h2>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  {project.challenge}
                </p>
              </div>

              <div className="border-t border-outline pt-4">
                <h2 className="text-[11px] font-semibold tracking-[1.2px] text-primary uppercase mb-1.5">
                  Creative Strategy &amp; Execution
                </h2>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  {project.solution}
                </p>
              </div>

              <div className="border-t border-outline pt-4">
                <h2 className="text-[11px] font-semibold tracking-[1.2px] text-primary uppercase mb-1.5">
                  Measured Outcome
                </h2>
                <p className="text-sm leading-relaxed text-on-surface">{project.outcome}</p>
              </div>
            </div>

            <a
              href={`/contact?service=${encodeURIComponent(project.category)}&project=${encodeURIComponent(project.title)}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(
                  `/contact?service=${encodeURIComponent(project.category)}&project=${encodeURIComponent(project.title)}`
                );
              }}
              className="w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary py-3.5 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase hover:bg-secondary"
            >
              <span>Discuss Similar Project</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Additional Gallery Images if provided */}
        {project.galleryImages && project.galleryImages.length > 0 && (
          <section className="flex flex-col gap-6 border-t border-outline pt-10">
            <h2 className="font-display text-3xl text-on-surface uppercase">
              Additional Project Frames
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.galleryImages.map((imgUrl, i) => (
                <div
                  key={`${imgUrl}-${i}`}
                  className="border border-outline bg-surface-container rounded-sm overflow-hidden"
                >
                  <ResilientImage
                    src={imgUrl}
                    alt={`${project.title} frame ${i + 1}`}
                    className="w-full h-auto object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Previous / Next Navigation */}
        {published.length > 1 && (
          <nav
            aria-label="Adjacent projects"
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-outline pt-8"
          >
            <a
              href={`/projects/${prevProject.slug || prevProject.id}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/projects/${prevProject.slug || prevProject.id}`);
              }}
              className="p-5 bg-surface-container border border-outline rounded-sm hover:border-primary flex items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-primary uppercase tracking-[1px]">
                  ← Previous Project
                </span>
                <span className="font-title text-base font-semibold text-on-surface uppercase">
                  {prevProject.title}
                </span>
              </div>
              <ArrowLeft className="w-4 h-4 text-primary shrink-0" />
            </a>

            <a
              href={`/projects/${nextProject.slug || nextProject.id}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/projects/${nextProject.slug || nextProject.id}`);
              }}
              className="p-5 bg-surface-container border border-outline rounded-sm hover:border-primary flex items-center justify-between gap-4 text-right"
            >
              <ArrowRight className="w-4 h-4 text-primary shrink-0" />
              <div className="flex flex-col gap-1 ml-auto">
                <span className="text-[11px] text-primary uppercase tracking-[1px]">
                  Next Project →
                </span>
                <span className="font-title text-base font-semibold text-on-surface uppercase">
                  {nextProject.title}
                </span>
              </div>
            </a>
          </nav>
        )}
      </div>
    </article>
  );
}
