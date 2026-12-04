import { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  CATEGORIES_LIST,
  DEFAULT_MEDIA_LIBRARY,
  DEFAULT_SITE_SETTINGS,
  DESIGNER_PROFILE,
  EDUCATION_LIST,
  EXPERIENCE_LIST,
  PROCESS_STAGES,
  ProjectItem,
  SERVICES_LIST,
  SKILLS_LIST,
} from '../data/portfolioData';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface SyncSummary {
  projectsCount: number;
  categoriesCount: number;
  servicesCount: number;
  mediaCount: number;
  metaDocsCount: number;
}

const DEFAULT_STUDIO_ORIGIN = 'https://ais-pre-oup7uihukkrt5o3wyl2c4t-1028530351838.asia-east1.run.app';

export async function logAdminActivity(
  actorEmail: string,
  action: string,
  entityType: string,
  entityTitle: string
): Promise<void> {
  const id = `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  try {
    await setDoc(doc(db, 'activity_logs', id), {
      id,
      actorEmail,
      action,
      entityType,
      entityTitle,
      createdAtLabel: new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Activity log write skipped:', err instanceof Error ? err.message : String(err));
  }
}

export async function pushAllPortfolioCollections(
  user: User | null,
  projects: ProjectItem[],
  customOrigin?: string
): Promise<SyncSummary> {
  const origin =
    customOrigin ?? (typeof window !== 'undefined' ? window.location.origin : DEFAULT_STUDIO_ORIGIN);
  const ownerId = user?.uid ?? 'haroon-khan-91fd0-studio';

  // 1. Projects collection
  for (const project of projects) {
    const rawPath = project.mediaType === 'video' ? project.video : project.image;
    const fullUrl = rawPath?.startsWith('http') ? rawPath : `${origin}${rawPath ?? ''}`;
    const docPath = `projects/${project.id}`;
    try {
      await setDoc(doc(db, 'projects', project.id), {
        id: project.id,
        slug: project.slug || project.id,
        index: project.index,
        title: project.title,
        category: project.category,
        tags: project.tags ?? [project.category],
        summary: project.summary,
        client: project.client,
        year: project.year,
        role: project.role,
        duration: project.duration,
        mediaType: project.mediaType,
        aspectRatio: project.aspectRatio ?? (project.mediaType === 'video' ? '9:16' : '4:5'),
        mediaUrl: fullUrl,
        mediaAlt: project.imageAlt ?? project.title,
        galleryImages: (project.galleryImages ?? []).map((g) =>
          g.startsWith('http') ? g : `${origin}${g}`
        ),
        deliverables: project.deliverables,
        challenge: project.challenge,
        solution: project.solution,
        outcome: project.outcome,
        featured: project.featured,
        status: project.status ?? 'published',
        seoTitle: project.seoTitle ?? `${project.title} — ${project.category}`,
        seoDescription: project.seoDescription ?? project.summary,
        ownerId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, docPath);
    }
  }

  // 2. Categories collection
  for (const cat of CATEGORIES_LIST) {
    try {
      await setDoc(doc(db, 'categories', cat.id), {
        ...cat,
        ownerId,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${cat.id}`);
    }
  }

  // 3. Services collection
  for (const service of SERVICES_LIST) {
    try {
      await setDoc(doc(db, 'services', service.id), {
        ...service,
        ownerId,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `services/${service.id}`);
    }
  }

  // 4. Media Library collection
  for (const asset of DEFAULT_MEDIA_LIBRARY) {
    const fullUrl = asset.url.startsWith('http') ? asset.url : `${origin}${asset.url}`;
    try {
      await setDoc(doc(db, 'media_library', asset.id), {
        ...asset,
        url: fullUrl,
        ownerId,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `media_library/${asset.id}`);
    }
  }

  // 5. Portfolio Meta documents (about, education, skills, process, experience, settings)
  const heroGalleryWithUrls = DESIGNER_PROFILE.heroBackgroundGallery.map((item) => ({
    src: item.src.startsWith('http') ? item.src : `${origin}${item.src}`,
    alt: item.alt,
  }));

  const metaPayloads: Array<{ id: string; data: Record<string, unknown> }> = [
    {
      id: 'about',
      data: {
        id: 'about',
        profile: {
          name: DESIGNER_PROFILE.name,
          displayName: DESIGNER_PROFILE.displayName,
          fullTitle: DESIGNER_PROFILE.fullTitle,
          greeting: DESIGNER_PROFILE.greeting,
          bio: DESIGNER_PROFILE.bio,
          story: DESIGNER_PROFILE.story,
          statement: DESIGNER_PROFILE.statement,
          philosophy: DESIGNER_PROFILE.philosophy,
          portraitUrl: `${origin}${DESIGNER_PROFILE.portraitImage}`,
          laptopMockupUrl: `${origin}${DESIGNER_PROFILE.laptopMockupImage}`,
          heroBackgroundGallery: heroGalleryWithUrls,
          stats: DESIGNER_PROFILE.stats,
          contact: DESIGNER_PROFILE.contact,
        },
        ownerId,
        updatedAt: serverTimestamp(),
      },
    },
    {
      id: 'experience',
      data: {
        id: 'experience',
        items: EXPERIENCE_LIST,
        ownerId,
        updatedAt: serverTimestamp(),
      },
    },
    {
      id: 'education',
      data: {
        id: 'education',
        items: EDUCATION_LIST,
        ownerId,
        updatedAt: serverTimestamp(),
      },
    },
    {
      id: 'skills',
      data: {
        id: 'skills',
        items: SKILLS_LIST,
        ownerId,
        updatedAt: serverTimestamp(),
      },
    },
    {
      id: 'process',
      data: {
        id: 'process',
        items: PROCESS_STAGES,
        ownerId,
        updatedAt: serverTimestamp(),
      },
    },
    {
      id: 'settings',
      data: {
        id: 'settings',
        settings: {
          ...DEFAULT_SITE_SETTINGS,
          ogImageUrl: `${origin}${DEFAULT_SITE_SETTINGS.ogImageUrl}`,
        },
        ownerId,
        updatedAt: serverTimestamp(),
      },
    },
  ];

  for (const meta of metaPayloads) {
    const metaPath = `portfolio_meta/${meta.id}`;
    try {
      await setDoc(doc(db, 'portfolio_meta', meta.id), meta.data);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, metaPath);
    }
  }

  return {
    projectsCount: projects.length,
    categoriesCount: CATEGORIES_LIST.length,
    servicesCount: SERVICES_LIST.length,
    mediaCount: DEFAULT_MEDIA_LIBRARY.length,
    metaDocsCount: metaPayloads.length,
  };
}
