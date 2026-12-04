import { useMemo, useState } from 'react';
import { ArrowUpRight, Play, Search } from 'lucide-react';
import {
  CategoryItem,
  DEFAULT_PAGE_CONTENT,
  PageContentConfig,
  ProjectAspectRatio,
  ProjectCategory,
  ProjectItem,
} from '../data/portfolioData';
import { navigate } from '../lib/router';
import { ResilientImage } from './ResilientImage';
import { EditorialArtwork } from './EditorialArtwork';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  categories: CategoryItem[];
  activeCategory: ProjectCategory;
  onSelectCategory: (category: ProjectCategory) => void;
  showAllProjects: boolean;
  onToggleShowAll: () => void;
  isArchivePage?: boolean;
  pageContent?: PageContentConfig;
}

function getAspectClass(ratio?: ProjectAspectRatio, mediaType?: 'image' | 'video'): string {
  switch (ratio) {
    case '9:16':
      return 'aspect-[9/16]';
    case '4:5':
      return 'aspect-[4/5]';
    case '3:4':
      return 'aspect-[3/4]';
    case '1:1':
      return 'aspect-square';
    case '4:3':
      return 'aspect-[4/3]';
    case '16:9':
      return 'aspect-video';
    default:
      return mediaType === 'video' ? 'aspect-[9/16]' : 'aspect-[4/5]';
  }
}

export function ProjectsSection({
  projects,
  categories,
  activeCategory,
  onSelectCategory,
  showAllProjects,
  onToggleShowAll,
  isArchivePage = false,
  pageContent = DEFAULT_PAGE_CONTENT,
}: ProjectsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [pageLimit, setPageLimit] = useState(9);

  // Only show published projects on public pages
  const publishedProjects = useMemo(
    () => projects.filter((p) => (p.status ?? 'published') === 'published'),
    [projects]
  );

  // Match helper: checks primary category OR multi-select format tags
  const matchesFilter = (project: ProjectItem, filterName: string) =>
    project.category === filterName || (project.tags?.includes(filterName) ?? false);

  // Build ordered non-empty filter buttons from Admin-controlled Categories + project tags
  const nonEmptyCategories = useMemo(() => {
    const counts = new Map<string, number>();
    const knownNames: string[] = [];

    for (const c of categories.slice().sort((a, b) => a.sortOrder - b.sortOrder)) {
      if (!knownNames.includes(c.name)) knownNames.push(c.name);
    }
    for (const p of publishedProjects) {
      if (!knownNames.includes(p.category)) knownNames.push(p.category);
      for (const t of p.tags ?? []) {
        if (!knownNames.includes(t)) knownNames.push(t);
      }
    }

    for (const name of knownNames) {
      const cnt = publishedProjects.filter(
        (p) => p.category === name || (p.tags?.includes(name) ?? false)
      ).length;
      if (cnt > 0) counts.set(name, cnt);
    }

    return [
      { name: 'All', count: publishedProjects.length },
      ...knownNames
        .filter((name) => (counts.get(name) ?? 0) > 0)
        .map((name) => ({ name, count: counts.get(name)! })),
    ];
  }, [categories, publishedProjects]);

  const filteredProjects = useMemo(() => {
    let list =
      activeCategory === 'All'
        ? publishedProjects
        : publishedProjects.filter((project) => matchesFilter(project, activeCategory));

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.client.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    }

    if (!isArchivePage && !showAllProjects && activeCategory === 'All') {
      const featured = list.filter((project) => project.featured);
      return featured.length > 0 ? featured : list.slice(0, 6);
    }

    return list;
  }, [publishedProjects, activeCategory, searchQuery, isArchivePage, showAllProjects]);

  const displayedProjects = isArchivePage ? filteredProjects.slice(0, pageLimit) : filteredProjects;

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="w-full border-b border-outline bg-surface py-16 md:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-outline pb-6">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3 text-xs font-medium tracking-[1px] uppercase">
              <span className="text-primary">
                {isArchivePage
                  ? pageContent.projectsArchiveEyebrow
                  : pageContent.projectsHomeEyebrow}
              </span>
              <span className="text-on-surface-variant" aria-hidden="true">
                ·
              </span>
              <span className="text-on-surface-variant tabular-nums">
                {publishedProjects.length} Published Works
              </span>
            </div>
            <h1
              id="projects-heading"
              className="font-display text-4xl md:text-[72px] md:leading-[74px] tracking-[1px] text-on-surface uppercase"
            >
              {isArchivePage
                ? pageContent.projectsArchiveHeading
                : pageContent.projectsHomeHeading}
            </h1>
            {isArchivePage && (
              <p className="font-body text-sm text-on-surface-variant max-w-2xl pt-1">
                {pageContent.projectsArchiveDescription}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isArchivePage ? (
              <label className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects..."
                  className="pl-9 pr-4 py-2 bg-surface-container border border-outline rounded-sm text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
                />
              </label>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onToggleShowAll}
                  className="px-4 py-2.5 border border-outline bg-surface-container text-on-surface rounded-sm font-body text-xs font-semibold tracking-[1px] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:border-primary hover:text-primary"
                >
                  {showAllProjects ? 'Featured Only' : `Expand Grid (${publishedProjects.length})`}
                </button>
                <a
                  href="/projects"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/projects');
                  }}
                  className="group inline-flex items-center gap-2 px-4 py-2.5 border border-outline bg-surface text-on-surface rounded-sm font-body text-xs font-semibold tracking-[1px] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:border-primary hover:text-primary"
                >
                  <span>View All Projects</span>
                  <ArrowUpRight
                    className="w-4 h-4 text-primary transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </>
            )}
          </div>
        </div>

        {/* Dynamic Category & Format Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter projects by format or category"
          className="flex flex-wrap items-center gap-2"
        >
          {nonEmptyCategories.map(({ name: category, count }) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category)}
                className={`px-4 py-2 text-xs font-medium tracking-[1px] uppercase rounded-sm border whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isActive
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container text-on-surface-variant border-outline hover:border-primary hover:text-on-surface'
                }`}
              >
                {category} <span className="tabular-nums opacity-80">({count})</span>
              </button>
            );
          })}
        </div>

        {/* True-Aspect Editorial Masonry Gallery */}
        {displayedProjects.length === 0 ? (
          <div className="p-12 border border-outline bg-surface-container rounded-sm text-center text-sm text-on-surface-variant">
            No matching projects found for this filter.
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {displayedProjects.map((project) => {
              const aspectClass = getAspectClass(project.aspectRatio, project.mediaType);
              return (
                <a
                  key={project.id}
                  href={`/projects/${project.slug || project.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/projects/${project.slug || project.id}`);
                  }}
                  className="group w-full break-inside-avoid text-left bg-surface-container border border-outline rounded-sm overflow-hidden flex flex-col cursor-pointer transition-colors duration-150 hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {/* Uncropped Natural Aspect Media Frame */}
                  <div
                    className={`w-full ${aspectClass} overflow-hidden border-b border-outline relative ${
                      project.isVectorMark ? 'bg-[#F5F5F0] p-8' : 'bg-surface-container-high'
                    }`}
                  >
                    {project.mediaType === 'video' && project.video ? (
                      <>
                        <video
                          src={project.video}
                          muted
                          playsInline
                          loop
                          autoPlay
                          preload="metadata"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 pointer-events-none" />
                        <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface/90 border border-outline rounded-sm text-[11px] font-medium tracking-[1px] text-primary uppercase">
                          <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                          <span>Motion Reel</span>
                        </div>
                        <span className="absolute bottom-3 right-3 text-[11px] font-medium tracking-[1px] text-on-surface/90 uppercase bg-surface/85 px-2.5 py-1 rounded-sm border border-outline/80">
                          Open Case Study
                        </span>
                      </>
                    ) : project.image ? (
                      <ResilientImage
                        src={project.image}
                        alt={project.imageAlt ?? project.title}
                        title={project.title}
                        className={`w-full h-full transition-transform duration-300 group-hover:scale-[1.03] ${
                          project.isVectorMark ? 'object-contain' : 'object-cover'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]">
                        <EditorialArtwork
                          variant={project.artworkVariant ?? 'editorial-print'}
                          title={project.title}
                        />
                      </div>
                    )}
                  </div>

                  {/* Crisp Editorial Caption Footer */}
                  <div className="p-5 w-full flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-2 text-on-surface-variant">
                        <span className="font-semibold tracking-[1.2px] text-primary tabular-nums">
                          {project.index}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{project.year}</span>
                      </div>
                      <ArrowUpRight
                        className="w-4 h-4 text-on-surface-variant transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary shrink-0"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <h2 className="font-title text-lg leading-snug font-semibold text-on-surface uppercase">
                        {project.title}
                      </h2>
                      <p className="font-body text-xs leading-relaxed text-on-surface-variant text-pretty">
                        {project.summary}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-outline-variant flex items-center justify-between text-[11px] text-on-surface-variant uppercase tracking-[0.8px]">
                      <span>{project.client}</span>
                      <span>{project.role}</span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        )}

        {isArchivePage && filteredProjects.length > displayedProjects.length && (
          <div className="flex justify-center pt-4">
            <button
              type="button"
              onClick={() => setPageLimit((prev) => prev + 6)}
              className="px-6 py-3 border border-outline bg-surface-container text-on-surface rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase cursor-pointer hover:border-primary hover:text-primary"
            >
              Load More Projects ({filteredProjects.length - displayedProjects.length} remaining)
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
