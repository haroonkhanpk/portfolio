import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import {
  CATEGORIES_LIST,
  CategoryItem,
  DEFAULT_MEDIA_LIBRARY,
  DEFAULT_SITE_SETTINGS,
  DESIGNER_PROFILE,
  DesignerProfile,
  EDUCATION_LIST,
  EducationItem,
  EXPERIENCE_LIST,
  ExperienceItem,
  MediaAssetItem,
  PROCESS_STAGES,
  ProcessStage,
  PROJECTS,
  ProjectCategory,
  ProjectItem,
  resolveStudioMediaUrl,
  SERVICES_LIST,
  ServiceItem,
  SiteSettings,
  SKILLS_LIST,
  SkillItem,
} from './data/portfolioData';
import { auth, db } from './lib/firebase';
import { navigate, useLocationPath } from './lib/router';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { CredentialsSection } from './components/CredentialsSection';
import { ProcessSection } from './components/ProcessSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { InquiryModal } from './components/InquiryModal';
import { AboutPage } from './components/AboutPage';
import { ServicesPage, ServicesPreviewSection } from './components/ServicesPage';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { ContactPage } from './components/ContactPage';
import { NotFoundPage, PrivacyPolicyPage } from './components/PrivacyAndNotFoundPages';
import { AdminPortal } from './components/AdminPortal';
import { BackToTopButton } from './components/BackToTopButton';

export default function App() {
  const { pathname, search } = useLocationPath();

  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquirySubject, setInquirySubject] = useState('');

  const [user, setUser] = useState<User | null>(null);

  const [syncedProjects, setSyncedProjects] = useState<ProjectItem[]>([]);
  const [liveCategories, setLiveCategories] = useState<CategoryItem[]>(CATEGORIES_LIST);
  const [liveServices, setLiveServices] = useState<ServiceItem[]>(SERVICES_LIST);
  const [liveMedia, setLiveMedia] = useState<MediaAssetItem[]>(DEFAULT_MEDIA_LIBRARY);
  const [liveProfile, setLiveProfile] = useState<DesignerProfile>(DESIGNER_PROFILE);
  const [liveExperience, setLiveExperience] = useState<ExperienceItem[]>(EXPERIENCE_LIST);
  const [liveEducation, setLiveEducation] = useState<EducationItem[]>(EDUCATION_LIST);
  const [liveSkills, setLiveSkills] = useState<SkillItem[]>(SKILLS_LIST);
  const [liveProcess, setLiveProcess] = useState<ProcessStage[]>(PROCESS_STAGES);
  const [liveSettings, setLiveSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribeAuth();
  }, []);

  // Subscribe to Firestore `/projects`
  useEffect(() => {
    const projectsQuery = query(collection(db, 'projects'), orderBy('index', 'asc'));
    const unsub = onSnapshot(
      projectsQuery,
      (snapshot) => {
        const docs: ProjectItem[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const mediaType = data.mediaType === 'video' ? 'video' : 'image';
          const mediaUrl = resolveStudioMediaUrl(
            typeof data.mediaUrl === 'string' ? data.mediaUrl : ''
          );
          const id = typeof data.id === 'string' ? data.id : docSnap.id;
          return {
            id,
            slug: typeof data.slug === 'string' && data.slug ? data.slug : id,
            index: typeof data.index === 'string' ? data.index : '01',
            title: typeof data.title === 'string' ? data.title : 'Untitled Project',
            category: typeof data.category === 'string' ? data.category : 'Social Media Post',
            tags: Array.isArray(data.tags) ? data.tags : undefined,
            summary: typeof data.summary === 'string' ? data.summary : '',
            client: typeof data.client === 'string' ? data.client : 'Client',
            year: typeof data.year === 'string' ? data.year : '2025',
            role: typeof data.role === 'string' ? data.role : 'Graphic Designer',
            duration: typeof data.duration === 'string' ? data.duration : '2 Weeks',
            mediaType,
            aspectRatio:
              data.aspectRatio === '9:16' ||
              data.aspectRatio === '4:5' ||
              data.aspectRatio === '3:4' ||
              data.aspectRatio === '1:1' ||
              data.aspectRatio === '4:3' ||
              data.aspectRatio === '16:9'
                ? data.aspectRatio
                : undefined,
            image: mediaType === 'image' ? mediaUrl : undefined,
            video: mediaType === 'video' ? mediaUrl : undefined,
            imageAlt: typeof data.mediaAlt === 'string' ? data.mediaAlt : undefined,
            galleryImages: Array.isArray(data.galleryImages) ? data.galleryImages : [],
            isVectorMark: mediaUrl.includes('Vector_Smart_Object'),
            deliverables: Array.isArray(data.deliverables) ? data.deliverables : [],
            challenge: typeof data.challenge === 'string' ? data.challenge : '',
            solution: typeof data.solution === 'string' ? data.solution : '',
            outcome: typeof data.outcome === 'string' ? data.outcome : '',
            featured: typeof data.featured === 'boolean' ? data.featured : true,
            status:
              data.status === 'draft' || data.status === 'archived' ? data.status : 'published',
            seoTitle: typeof data.seoTitle === 'string' ? data.seoTitle : undefined,
            seoDescription:
              typeof data.seoDescription === 'string' ? data.seoDescription : undefined,
            syncedToDb: true,
          };
        });
        setSyncedProjects(docs);
      },
      (error) => console.warn('Firestore projects listener info:', error.message)
    );
    return () => unsub();
  }, []);

  // Subscribe to `/categories`
  useEffect(() => {
    const q = query(collection(db, 'categories'), orderBy('sortOrder', 'asc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.docs.length > 0) {
          setLiveCategories(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: String(data.id ?? d.id),
                name: String(data.name ?? ''),
                slug: String(data.slug ?? d.id),
                description: String(data.description ?? ''),
                sortOrder: Number(data.sortOrder ?? 1),
              };
            })
          );
        }
      },
      () => {}
    );
    return () => unsub();
  }, []);

  // Subscribe to `/services`
  useEffect(() => {
    const q = query(collection(db, 'services'), orderBy('sortOrder', 'asc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.docs.length > 0) {
          setLiveServices(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: String(data.id ?? d.id),
                title: String(data.title ?? ''),
                slug: String(data.slug ?? d.id),
                shortDescription: String(data.shortDescription ?? ''),
                fullDescription: String(data.fullDescription ?? ''),
                deliverables: Array.isArray(data.deliverables) ? data.deliverables : [],
                engagement: String(data.engagement ?? 'Request a Quote'),
                ctaLabel: String(data.ctaLabel ?? 'Discuss a Project'),
                sortOrder: Number(data.sortOrder ?? 1),
                status: data.status === 'draft' ? 'draft' : 'published',
              };
            })
          );
        }
      },
      () => {}
    );
    return () => unsub();
  }, []);

  // Subscribe to `/media_library`
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'media_library'),
      (snap) => {
        if (snap.docs.length > 0) {
          setLiveMedia(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: String(data.id ?? d.id),
                label: String(data.label ?? 'Studio Asset'),
                filename: String(data.filename ?? ''),
                url: resolveStudioMediaUrl(String(data.url ?? '')),
                mediaType: data.mediaType === 'video' ? 'video' : 'image',
                aspectRatio: data.aspectRatio,
                source: data.source === 'external' || data.source === 'upload' ? data.source : 'studio',
              };
            })
          );
        }
      },
      () => {}
    );
    return () => unsub();
  }, []);

  // Subscribe to `/portfolio_meta`
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'portfolio_meta'),
      (snapshot) => {
        for (const docSnap of snapshot.docs) {
          const data = docSnap.data();
          if (docSnap.id === 'about' && data.profile) {
            const p = data.profile as Partial<DesignerProfile> & {
              portraitUrl?: string;
              laptopMockupUrl?: string;
            };
            setLiveProfile((prev) => ({
              ...prev,
              ...p,
              name: p.name || prev.name,
              displayName: (p.displayName || p.name || prev.displayName).toUpperCase(),
              portraitImage: resolveStudioMediaUrl(
                p.portraitUrl || p.portraitImage || prev.portraitImage
              ),
              portraitAlt: p.portraitAlt || prev.portraitAlt,
              laptopMockupImage: resolveStudioMediaUrl(
                p.laptopMockupUrl || p.laptopMockupImage || prev.laptopMockupImage
              ),
              laptopMockupAlt: p.laptopMockupAlt || prev.laptopMockupAlt,
              heroBackgroundGallery:
                Array.isArray(p.heroBackgroundGallery) && p.heroBackgroundGallery.length > 0
                  ? p.heroBackgroundGallery.map((frame) => ({
                      src: resolveStudioMediaUrl(frame.src),
                      alt: frame.alt || 'Studio hero background visual',
                    }))
                  : prev.heroBackgroundGallery,
              contact: { ...prev.contact, ...(p.contact ?? {}) },
              stats: Array.isArray(p.stats) && p.stats.length > 0 ? p.stats : prev.stats,
            }));
          } else if (docSnap.id === 'experience' && Array.isArray(data.items)) {
            setLiveExperience(data.items as ExperienceItem[]);
          } else if (docSnap.id === 'education' && Array.isArray(data.items)) {
            setLiveEducation(data.items as EducationItem[]);
          } else if (docSnap.id === 'skills' && Array.isArray(data.items)) {
            setLiveSkills(data.items as SkillItem[]);
          } else if (docSnap.id === 'process' && Array.isArray(data.items)) {
            setLiveProcess(data.items as ProcessStage[]);
          } else if (docSnap.id === 'settings' && data.settings) {
            const incoming = data.settings as Partial<SiteSettings>;
            setLiveSettings((prev) => ({
              ...prev,
              ...incoming,
              logoUrl: resolveStudioMediaUrl(incoming.logoUrl || prev.logoUrl),
              faviconUrl: resolveStudioMediaUrl(incoming.faviconUrl || prev.faviconUrl),
              ogImageUrl: resolveStudioMediaUrl(incoming.ogImageUrl || prev.ogImageUrl),
              navVisibility: {
                ...prev.navVisibility,
                ...(incoming.navVisibility ?? {}),
              },
              socialLinks: {
                ...prev.socialLinks,
                ...(incoming.socialLinks ?? {}),
              },
              pageContent: {
                ...prev.pageContent,
                ...(incoming.pageContent ?? {}),
                navLabels: {
                  ...prev.pageContent.navLabels,
                  ...(incoming.pageContent?.navLabels ?? {}),
                },
              },
            }));
          }
        }
      },
      (error) => console.warn('Firestore portfolio_meta listener info:', error.message)
    );
    return () => unsub();
  }, []);

  const mergedProjects = useMemo(() => {
    if (syncedProjects.length === 0) return PROJECTS;
    const syncedMap = new Map(syncedProjects.map((item) => [item.id, item]));
    const updatedLocal = PROJECTS.map((local) => {
      const dbMatch = syncedMap.get(local.id);
      if (dbMatch) {
        syncedMap.delete(local.id);
        const defaultMediaPath = local.mediaType === 'video' ? local.video : local.image;
        const dbMediaUrl = dbMatch.mediaType === 'video' ? dbMatch.video : dbMatch.image;
        const dbChangedMedia =
          Boolean(dbMediaUrl) &&
          Boolean(defaultMediaPath) &&
          !dbMediaUrl!.endsWith(defaultMediaPath!);

        return {
          ...local,
          ...dbMatch,
          aspectRatio: dbMatch.aspectRatio ?? local.aspectRatio,
          image:
            dbMatch.mediaType === 'image'
              ? dbChangedMedia
                ? dbMatch.image
                : local.image ?? dbMatch.image
              : undefined,
          video:
            dbMatch.mediaType === 'video'
              ? dbChangedMedia
                ? dbMatch.video
                : local.video ?? dbMatch.video
              : undefined,
          syncedToDb: true,
        };
      }
      return local;
    });
    return [...updatedLocal, ...Array.from(syncedMap.values())];
  }, [syncedProjects]);

  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const isAdminRoute = normalizedPath === '/admin' || normalizedPath.startsWith('/admin/');
  const adminSubPath = isAdminRoute ? normalizedPath.replace(/^\/admin\/?/, '') : '';

  const projectDetailSlug = normalizedPath.startsWith('/projects/')
    ? decodeURIComponent(normalizedPath.slice('/projects/'.length))
    : null;

  const matchedDetailProject = projectDetailSlug
    ? mergedProjects.find(
        (p) => p.slug === projectDetailSlug || p.id === projectDetailSlug
      ) ?? null
    : null;

  // Dynamic Document Title & Meta Description per route
  useEffect(() => {
    let title = liveSettings.siteTitle || liveProfile.name;
    let desc = liveSettings.defaultSeoDescription;

    if (isAdminRoute) {
      title = `Studio Admin CMS · ${liveSettings.wordmark}`;
    } else if (normalizedPath === '/about') {
      title = `About · ${liveProfile.name}`;
    } else if (normalizedPath === '/projects') {
      title = `Projects · ${liveProfile.name}`;
    } else if (matchedDetailProject) {
      title = matchedDetailProject.seoTitle || `${matchedDetailProject.title} · ${liveProfile.name}`;
      desc = matchedDetailProject.seoDescription || matchedDetailProject.summary;
    } else if (normalizedPath === '/services') {
      title = `Services · ${liveProfile.name}`;
    } else if (normalizedPath === '/contact') {
      title = `Contact · ${liveProfile.name}`;
    } else if (normalizedPath === '/privacy') {
      title = `Privacy Policy · ${liveProfile.name}`;
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && desc) metaDesc.setAttribute('content', desc);

    const faviconHref = resolveStudioMediaUrl(
      liveSettings.faviconUrl || '/assets/aistudio/Logo_Design_276212aa.jpg'
    );
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (iconLink && faviconHref) iconLink.href = faviconHref;
    const appleLink = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (appleLink && faviconHref) appleLink.href = faviconHref;
  }, [normalizedPath, isAdminRoute, matchedDetailProject, liveSettings, liveProfile]);

  const handleOpenInquiry = (subject = '') => {
    setInquirySubject(subject);
    setInquiryOpen(true);
  };

  const handleFilterProjectsBySkill = (category: ProjectCategory) => {
    setActiveCategory(category);
    setShowAllProjects(true);
    navigate('/projects');
  };

  // Protected Admin Area (/admin & /admin/*)
  if (isAdminRoute) {
    return (
      <AdminPortal
        user={user}
        profile={liveProfile}
        projects={mergedProjects}
        categories={liveCategories}
        services={liveServices}
        mediaAssets={liveMedia}
        settings={liveSettings}
        experience={liveExperience}
        education={liveEducation}
        skills={liveSkills}
        processStages={liveProcess}
        syncedProjectsCount={syncedProjects.length}
        initialSubPath={adminSubPath}
        onExitAdmin={() => navigate('/')}
      />
    );
  }

  // Public Multi-Page Website
  let mainContent: React.ReactNode = null;

  if (normalizedPath === '/') {
    mainContent = (
      <>
        <HeroSection profile={liveProfile} pageContent={liveSettings.pageContent} />
        <AboutSection profile={liveProfile} pageContent={liveSettings.pageContent} />
        <ProjectsSection
          projects={mergedProjects}
          categories={liveCategories}
          activeCategory={activeCategory}
          onSelectCategory={(cat) => {
            setActiveCategory(cat);
            if (cat !== 'All') setShowAllProjects(true);
          }}
          showAllProjects={showAllProjects}
          onToggleShowAll={() => setShowAllProjects((p) => !p)}
          pageContent={liveSettings.pageContent}
        />
        {liveSettings.showServicesOnHome && (
          <ServicesPreviewSection
            services={liveServices}
            pageContent={liveSettings.pageContent}
          />
        )}
        <CredentialsSection
          education={liveEducation}
          skills={liveSkills}
          pageContent={liveSettings.pageContent}
          onFilterProjectsBySkill={handleFilterProjectsBySkill}
        />
        {liveSettings.showProcessOnHome && (
          <ProcessSection
            philosophy={liveProfile.philosophy}
            stages={liveProcess}
            pageContent={liveSettings.pageContent}
          />
        )}
        <ContactSection
          profile={liveProfile}
          pageContent={liveSettings.pageContent}
          onOpenInquiry={() => handleOpenInquiry()}
        />
      </>
    );
  } else if (normalizedPath === '/about') {
    mainContent = (
      <AboutPage
        profile={liveProfile}
        services={liveServices}
        experience={liveExperience}
        education={liveEducation}
        skills={liveSkills}
        pageContent={liveSettings.pageContent}
      />
    );
  } else if (normalizedPath === '/projects') {
    mainContent = (
      <ProjectsSection
        projects={mergedProjects}
        categories={liveCategories}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        showAllProjects
        onToggleShowAll={() => {}}
        isArchivePage
        pageContent={liveSettings.pageContent}
      />
    );
  } else if (projectDetailSlug) {
    mainContent = (
      <ProjectDetailPage project={matchedDetailProject} projects={mergedProjects} />
    );
  } else if (normalizedPath === '/services') {
    mainContent = (
      <ServicesPage services={liveServices} pageContent={liveSettings.pageContent} />
    );
  } else if (normalizedPath === '/contact') {
    mainContent = (
      <ContactPage
        profile={liveProfile}
        services={liveServices}
        settings={liveSettings}
        search={search}
      />
    );
  } else if (normalizedPath === '/privacy') {
    mainContent = (
      <PrivacyPolicyPage profile={liveProfile} pageContent={liveSettings.pageContent} />
    );
  } else {
    mainContent = <NotFoundPage pageContent={liveSettings.pageContent} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body overflow-x-hidden">
      <Header
        profile={liveProfile}
        settings={liveSettings}
        currentPath={normalizedPath}
        isSignedIn={Boolean(user)}
        onOpenInquiry={() => handleOpenInquiry()}
      />

      <main id="top" className="flex-1">
        {mainContent}
      </main>

      <Footer
        profile={liveProfile}
        settings={liveSettings}
        isSignedIn={Boolean(user)}
      />

      <BackToTopButton />

      <InquiryModal
        isOpen={inquiryOpen}
        initialSubject={inquirySubject}
        onClose={() => setInquiryOpen(false)}
      />
    </div>
  );
}
