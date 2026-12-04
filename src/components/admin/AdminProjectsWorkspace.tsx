import { FormEvent, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  Check,
  Copy,
  Eye,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  CategoryItem,
  MediaAssetItem,
  ProjectAspectRatio,
  ProjectItem,
  ProjectStatus,
} from '../../data/portfolioData';
import { db } from '../../lib/firebase';
import { logAdminActivity } from '../../lib/firestoreSync';
import { navigate, slugify } from '../../lib/router';

interface AdminProjectsWorkspaceProps {
  user: User;
  projects: ProjectItem[];
  categories: CategoryItem[];
  mediaAssets: MediaAssetItem[];
  onExitAdmin: () => void;
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
}

export function AdminProjectsWorkspace({
  user,
  projects,
  categories,
  mediaAssets,
  onExitAdmin,
  onStatus,
  onError,
}: AdminProjectsWorkspaceProps) {
  // Quick Inline Filter Creator state
  const [quickFilterName, setQuickFilterName] = useState('');
  const [addingFilter, setAddingFilter] = useState(false);

  // Filter & Search bar
  const [activeFilterTab, setActiveFilterTab] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Modal Editor state
  const [modalOpen, setModalOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<'basic' | 'details'>('basic');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [index, setIndex] = useState('');
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [client, setClient] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Social Media Post');
  const [tags, setTags] = useState<string[]>([categories[0]?.name || 'Social Media Post']);
  const [year, setYear] = useState('2026');
  const [role, setRole] = useState('Graphic Designer & Motion Artist');
  const [duration, setDuration] = useState('2 Weeks');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [aspectRatio, setAspectRatio] = useState<ProjectAspectRatio>('4:5');
  const [mediaUrl, setMediaUrl] = useState('');
  const [galleryUrls, setGalleryUrls] = useState('');
  const [summary, setSummary] = useState('');
  const [challenge, setChallenge] = useState('');
  const [solution, setSolution] = useState('');
  const [outcome, setOutcome] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDesc, setSeoDesc] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('published');
  const [featured, setFeatured] = useState(true);
  const [saving, setSaving] = useState(false);

  const allCategoryNames = useMemo(() => {
    const names = categories
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((c) => c.name);
    for (const p of projects) {
      if (!names.includes(p.category)) names.push(p.category);
      for (const t of p.tags ?? []) {
        if (!names.includes(t)) names.push(t);
      }
    }
    return names;
  }, [categories, projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchTab =
        activeFilterTab === 'All' ||
        p.category === activeFilterTab ||
        (p.tags?.includes(activeFilterTab) ?? false);
      const matchStatus = statusFilter === 'all' || (p.status ?? 'published') === statusFilter;
      const matchSearch =
        !search.trim() ||
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.client.toLowerCase().includes(search.toLowerCase()) ||
        (p.tags ?? []).some((t) => t.toLowerCase().includes(search.toLowerCase()));
      return matchTab && matchStatus && matchSearch;
    });
  }, [projects, activeFilterTab, statusFilter, search]);

  const openNewModal = () => {
    const defaultCat = activeFilterTab !== 'All' ? activeFilterTab : allCategoryNames[0] || 'Social Media Post';
    setEditingId(null);
    setEditorTab('basic');
    setIndex(String(projects.length + 1).padStart(2, '0'));
    setTitle('');
    setSlug('');
    setClient('');
    setCategory(defaultCat);
    setTags([defaultCat]);
    setYear('2026');
    setRole('Graphic Designer & Motion Artist');
    setDuration('2 Weeks');
    setMediaType('image');
    setAspectRatio('4:5');
    setMediaUrl('');
    setGalleryUrls('');
    setSummary('');
    setChallenge('');
    setSolution('');
    setOutcome('');
    setDeliverables('');
    setSeoTitle('');
    setSeoDesc('');
    setStatus('published');
    setFeatured(true);
    setModalOpen(true);
  };

  const openEditModal = (item: ProjectItem) => {
    setEditingId(item.id);
    setEditorTab('basic');
    setIndex(item.index);
    setTitle(item.title);
    setSlug(item.slug || item.id);
    setClient(item.client);
    setCategory(item.category);
    setTags(item.tags && item.tags.length > 0 ? item.tags : [item.category]);
    setYear(item.year);
    setRole(item.role);
    setDuration(item.duration);
    setMediaType(item.mediaType);
    setAspectRatio(item.aspectRatio ?? (item.mediaType === 'video' ? '9:16' : '4:5'));
    setMediaUrl((item.mediaType === 'video' ? item.video : item.image) ?? '');
    setGalleryUrls((item.galleryImages ?? []).join(', '));
    setSummary(item.summary);
    setChallenge(item.challenge);
    setSolution(item.solution);
    setOutcome(item.outcome);
    setDeliverables(item.deliverables.join(', '));
    setSeoTitle(item.seoTitle ?? '');
    setSeoDesc(item.seoDescription ?? '');
    setStatus(item.status ?? 'published');
    setFeatured(item.featured);
    setModalOpen(true);
  };

  // 1-Click Quick Add New Public Filter Tab
  const handleQuickAddFilter = async (e: FormEvent) => {
    e.preventDefault();
    const clean = quickFilterName.trim();
    if (!clean) return;
    const cleanSlug = slugify(clean);
    if (allCategoryNames.some((n) => n.toLowerCase() === clean.toLowerCase())) {
      onError(`Filter "${clean}" already exists.`);
      return;
    }
    setAddingFilter(true);
    try {
      await setDoc(doc(db, 'categories', cleanSlug), {
        id: cleanSlug,
        name: clean,
        slug: cleanSlug,
        description: `${clean} portfolio designs and creatives.`,
        sortOrder: categories.length + 1,
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(user.email ?? 'admin', 'Created Filter Tab', 'category', clean);
      setQuickFilterName('');
      onStatus(`Added new filter button "${clean}". Click any project's "+ ${clean}" chip to assign it!`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to create filter.');
    } finally {
      setAddingFilter(false);
    }
  };

  // Instant 1-Click Tag Toggle right on a card
  const handleToggleCardTag = async (item: ProjectItem, tagName: string) => {
    const currentTags = new Set(item.tags && item.tags.length > 0 ? item.tags : [item.category]);
    if (currentTags.has(tagName)) {
      if (currentTags.size === 1) {
        onError('Keep at least one active format tag on a project.');
        return;
      }
      currentTags.delete(tagName);
    } else {
      currentTags.add(tagName);
    }
    const nextTags = Array.from(currentTags);
    const nextPrimaryCategory = nextTags.includes(item.category) ? item.category : nextTags[0];

    try {
      await updateDoc(doc(db, 'projects', item.id), {
        category: nextPrimaryCategory,
        tags: nextTags,
        updatedAt: serverTimestamp(),
      });
      onStatus(`Updated filters on "${item.title}" → ${nextTags.join(', ')}`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to update tags. Push collections to DB first if not synced yet.');
    }
  };

  // Instant 1-Click Publish / Draft / Featured toggle
  const handleQuickPatch = async (
    item: ProjectItem,
    patch: Partial<{ status: ProjectStatus; featured: boolean; category: string }>
  ) => {
    try {
      await updateDoc(doc(db, 'projects', item.id), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
      onStatus(`Updated "${item.title}".`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDuplicate = async (item: ProjectItem) => {
    const newId = `${item.id}-copy-${Date.now().toString().slice(-4)}`;
    const origin = window.location.origin;
    const raw = (item.mediaType === 'video' ? item.video : item.image) ?? '';
    const fullUrl = raw.startsWith('http') ? raw : `${origin}${raw}`;
    try {
      await setDoc(doc(db, 'projects', newId), {
        id: newId,
        slug: `${item.slug || item.id}-copy-${Date.now().toString().slice(-4)}`,
        index: String(projects.length + 1).padStart(2, '0'),
        title: `${item.title} (Copy)`,
        category: item.category,
        tags: item.tags ?? [item.category],
        summary: item.summary,
        client: item.client,
        year: item.year,
        role: item.role,
        duration: item.duration,
        mediaType: item.mediaType,
        aspectRatio: item.aspectRatio ?? '4:5',
        mediaUrl: fullUrl,
        mediaAlt: item.imageAlt ?? item.title,
        galleryImages: item.galleryImages ?? [],
        deliverables: item.deliverables,
        challenge: item.challenge,
        solution: item.solution,
        outcome: item.outcome,
        featured: false,
        status: 'draft',
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(user.email ?? 'admin', 'Duplicated Project', 'project', item.title);
      onStatus(`Duplicated "${item.title}" as Draft.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to duplicate project.');
    }
  };

  const handleDelete = async (item: ProjectItem) => {
    try {
      await deleteDoc(doc(db, 'projects', item.id));
      await logAdminActivity(user.email ?? 'admin', 'Deleted Project', 'project', item.title);
      setConfirmDeleteId(null);
      onStatus(`Deleted "${item.title}".`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete project.');
    }
  };

  const handleSaveModal = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !mediaUrl.trim()) {
      onError('Project title and image/video link are required.');
      return;
    }

    setSaving(true);
    const cleanTags = tags.length > 0 ? tags : [category];
    const primaryCat = cleanTags.includes(category) ? category : cleanTags[0];
    const cleanSlug = slugify(slug.trim() || title.trim());
    const id = editingId ?? `${cleanSlug.slice(0, 50)}-${Date.now().toString().slice(-4)}`;

    const origin = window.location.origin;
    const resolvedMediaUrl = mediaUrl.trim().startsWith('http')
      ? mediaUrl.trim()
      : `${origin}${mediaUrl.trim().startsWith('/') ? '' : '/'}${mediaUrl.trim()}`;

    const payload = {
      id,
      slug: cleanSlug || id,
      index: index.trim() || String(projects.length + 1).padStart(2, '0'),
      title: title.trim(),
      category: primaryCat,
      tags: cleanTags,
      summary: summary.trim() || `${primaryCat} work created for ${client.trim() || 'Studio Client'}.`,
      client: client.trim() || 'Studio Client',
      year: year.trim() || '2026',
      role: role.trim() || 'Graphic Designer',
      duration: duration.trim() || '2 Weeks',
      mediaType,
      aspectRatio,
      mediaUrl: resolvedMediaUrl,
      mediaAlt: title.trim(),
      galleryImages: galleryUrls.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 12),
      deliverables: deliverables.split(',').map((s) => s.trim()).filter(Boolean).length > 0
        ? deliverables.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 12)
        : cleanTags,
      challenge: challenge.trim() || 'Deliver standout creative aligned with campaign objectives.',
      solution: solution.trim() || 'Built clean visual hierarchy, typography, and finishing.',
      outcome: outcome.trim() || 'Published across primary brand and social channels.',
      seoTitle: seoTitle.trim() || `${title.trim()} — ${primaryCat}`,
      seoDescription: seoDesc.trim() || summary.trim() || `${primaryCat} showcase`,
      status,
      featured,
      ownerId: user.uid,
      updatedAt: serverTimestamp(),
    };

    const docRef = doc(db, 'projects', id);
    const isSyncedExisting =
      editingId !== null && projects.some((p) => p.id === editingId && p.syncedToDb);

    try {
      if (isSyncedExisting) {
        await updateDoc(docRef, payload);
      } else {
        await setDoc(docRef, { ...payload, createdAt: serverTimestamp() });
      }
      await logAdminActivity(
        user.email ?? 'admin',
        editingId ? 'Updated Work' : 'Added Work',
        'project',
        payload.title
      );
      onStatus(`Saved "${payload.title}" under [${cleanTags.join(', ')}]!`);
      setModalOpen(false);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save work.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline pb-5">
        <div>
          <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
            Easy Visual Manager · /projects
          </span>
          <h1 className="font-display text-4xl uppercase text-on-surface mt-0.5">
            Portfolio Works &amp; Post Filters
          </h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Tap any tag chip on a card (Social Media Post, Insta Post, Banner, etc.) to instantly
            control which tab displays that work.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          className="inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase cursor-pointer hover:bg-secondary shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Post / Banner / Reel</span>
        </button>
      </div>

      {/* Quick Inline Add Filter Tab Bar */}
      <div className="p-4 bg-surface-container border border-outline rounded-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...allCategoryNames].map((tab) => {
            const count =
              tab === 'All'
                ? projects.length
                : projects.filter(
                    (p) => p.category === tab || (p.tags?.includes(tab) ?? false)
                  ).length;
            const active = activeFilterTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilterTab(tab)}
                className={`px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.8px] rounded-sm border cursor-pointer transition-colors ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface text-on-surface-variant border-outline hover:border-primary hover:text-on-surface'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>

        <form onSubmit={handleQuickAddFilter} className="flex items-center gap-2 shrink-0">
          <input
            type="text"
            value={quickFilterName}
            onChange={(e) => setQuickFilterName(e.target.value)}
            placeholder="New filter (e.g. Flyer, Logo)..."
            className="px-3 py-1.5 bg-surface border border-outline rounded-sm text-xs text-on-surface focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            disabled={addingFilter}
            className="px-3.5 py-1.5 border border-primary text-primary text-xs font-semibold uppercase rounded-sm cursor-pointer hover:bg-primary hover:text-on-primary transition-colors"
          >
            + Add Filter
          </button>
        </form>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-2.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, client, or tag..."
            className="w-full pl-9 pr-3 py-2 bg-surface-container border border-outline rounded-sm text-xs text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex items-center gap-2">
          {(['all', 'published', 'draft', 'archived'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-[11px] uppercase rounded-sm border cursor-pointer ${
                statusFilter === st
                  ? 'border-primary text-primary bg-surface-container'
                  : 'border-outline text-on-surface-variant bg-surface'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Clean Visual Cards with Instant 1-Click Tag & Category Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {filteredProjects.map((item) => {
          const activeTags = item.tags && item.tags.length > 0 ? item.tags : [item.category];
          const isPublished = (item.status ?? 'published') === 'published';

          return (
            <div
              key={item.id}
              className="p-4 bg-surface-container border border-outline rounded-sm flex flex-col gap-4 hover:border-primary/60 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="w-24 h-28 shrink-0 bg-surface border border-outline rounded-sm overflow-hidden flex items-center justify-center">
                  {item.mediaType === 'video' && item.video ? (
                    <video src={item.video} muted className="w-full h-full object-cover" />
                  ) : item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className={`w-full h-full ${item.isVectorMark ? 'object-contain p-2 bg-[#F5F5F0]' : 'object-cover'}`}
                    />
                  ) : null}
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-primary uppercase tracking-[1px]">
                      #{item.index} · {item.aspectRatio ?? '4:5'} · {item.mediaType}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleQuickPatch(item, { featured: !item.featured })}
                        title="Toggle Featured on Homepage"
                        className={`inline-flex items-center gap-1 px-2 py-0.5 border rounded-sm text-[10px] uppercase cursor-pointer ${
                          item.featured
                            ? 'border-primary text-primary bg-surface'
                            : 'border-outline text-on-surface-variant bg-surface'
                        }`}
                      >
                        <Star className={`w-3 h-3 ${item.featured ? 'fill-current' : ''}`} />
                        <span>{item.featured ? 'Featured' : 'Standard'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickPatch(item, {
                            status: isPublished ? 'draft' : 'published',
                          })
                        }
                        className={`px-2 py-0.5 border rounded-sm text-[10px] font-semibold uppercase cursor-pointer ${
                          isPublished
                            ? 'border-primary bg-primary/15 text-primary'
                            : 'border-outline bg-surface text-on-surface-variant'
                        }`}
                      >
                        {isPublished ? 'Published' : item.status ?? 'Draft'}
                      </button>
                    </div>
                  </div>

                  <h3 className="font-title text-base font-semibold text-on-surface uppercase truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant truncate">
                    {item.client} · {item.year}
                  </p>
                </div>
              </div>

              {/* 1-Click Assign to Filter Tabs (Social Media Post, Insta Post, Banner, etc.) */}
              <div className="border-t border-outline pt-3 flex flex-col gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[1px] text-on-surface-variant">
                  Show Under These Filter Buttons (Click to Toggle):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {allCategoryNames.map((catName) => {
                    const selected = activeTags.includes(catName);
                    return (
                      <button
                        key={catName}
                        type="button"
                        onClick={() => void handleToggleCardTag(item, catName)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.6px] rounded-sm border cursor-pointer transition-colors ${
                          selected
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface text-on-surface-variant border-outline hover:border-primary hover:text-on-surface'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                        <span>{catName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Card Bottom Actions */}
              <div className="border-t border-outline pt-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-outline bg-surface text-on-surface rounded-sm text-xs font-medium uppercase hover:border-primary hover:text-primary cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Full Edit</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onExitAdmin();
                      navigate(`/projects/${item.slug || item.id}`);
                    }}
                    title="View on Public Site"
                    className="p-2 border border-outline bg-surface text-on-surface rounded-sm hover:border-primary hover:text-primary cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDuplicate(item)}
                    title="Duplicate"
                    className="p-2 border border-outline bg-surface text-on-surface rounded-sm hover:border-primary hover:text-primary cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {confirmDeleteId === item.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        className="px-2.5 py-1 bg-error text-white text-[10px] uppercase rounded-sm cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 border border-outline text-[10px] uppercase rounded-sm cursor-pointer"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      title="Delete"
                      className="p-2 border border-outline bg-surface text-on-surface-variant rounded-sm hover:border-error hover:text-error cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* CLEAN FOCUSED ADD / EDIT MODAL */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-4xl max-h-[92vh] bg-surface border border-outline rounded-sm overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-surface-container border-b border-outline flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] text-primary font-semibold uppercase tracking-[1px]">
                  {editingId ? 'Edit Work' : 'Quick Upload New Work'}
                </span>
                <h2 className="font-display text-2xl text-on-surface uppercase">
                  {editingId ? title || 'Edit Project' : 'Add Post, Banner or Reel'}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditorTab('basic')}
                  className={`px-3 py-1.5 text-xs uppercase rounded-sm border cursor-pointer ${
                    editorTab === 'basic'
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface-variant border-outline'
                  }`}
                >
                  1. Essential Media &amp; Filters
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTab('details')}
                  className={`px-3 py-1.5 text-xs uppercase rounded-sm border cursor-pointer ${
                    editorTab === 'details'
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface-variant border-outline'
                  }`}
                >
                  2. Case Study &amp; SEO
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  className="ml-2 p-2 border border-outline bg-surface text-on-surface rounded-sm hover:border-primary cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveModal} className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              {editorTab === 'basic' ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Left Form Controls */}
                  <div className="md:col-span-8 flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <label className="sm:col-span-2 flex flex-col gap-1.5">
                        <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                          Title *
                        </span>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => {
                            setTitle(e.target.value);
                            if (!editingId) setSlug(slugify(e.target.value));
                          }}
                          placeholder="e.g., Summer Sale Insta Carousel"
                          required
                          className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-sm text-on-surface"
                        />
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                          Client / Brand
                        </span>
                        <input
                          type="text"
                          value={client}
                          onChange={(e) => setClient(e.target.value)}
                          placeholder="e.g., Banks Beer"
                          className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-sm text-on-surface"
                        />
                      </label>
                    </div>

                    {/* Multi-select Show Under These Filter Buttons */}
                    <div className="flex flex-col gap-2 p-4 bg-surface-container border border-outline rounded-sm">
                      <span className="text-[11px] font-semibold text-primary uppercase tracking-[1px]">
                        Select Which Filter Buttons Should Show This Work *
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {allCategoryNames.map((catName) => {
                          const selected = tags.includes(catName);
                          return (
                            <button
                              key={catName}
                              type="button"
                              onClick={() => {
                                const next = selected
                                  ? tags.filter((t) => t !== catName)
                                  : [...tags, catName];
                                setTags(next.length > 0 ? next : [catName]);
                                if (!selected && !tags.includes(category)) {
                                  setCategory(catName);
                                }
                              }}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase rounded-sm border cursor-pointer ${
                                selected
                                  ? 'bg-primary text-on-primary border-primary'
                                  : 'bg-surface text-on-surface-variant border-outline hover:border-primary'
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                              <span>{catName}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <label className="sm:col-span-2 flex flex-col gap-1.5">
                        <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                          Image or Video URL *
                        </span>
                        <input
                          type="text"
                          value={mediaUrl}
                          onChange={(e) => setMediaUrl(e.target.value)}
                          placeholder="https://... or /assets/aistudio/..."
                          required
                          className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-sm text-on-surface"
                        />
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                          Or Pick from Library
                        </span>
                        <select
                          value=""
                          onChange={(e) => {
                            const m = mediaAssets.find((x) => x.id === e.target.value);
                            if (m) {
                              setMediaUrl(m.url);
                              setMediaType(m.mediaType);
                              if (m.aspectRatio) setAspectRatio(m.aspectRatio);
                            }
                          }}
                          className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-xs text-on-surface"
                        >
                          <option value="">Choose asset...</option>
                          {mediaAssets.map((m) => (
                            <option key={m.id} value={m.id}>
                              [{m.mediaType}] {m.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] text-on-surface-variant uppercase">Type</span>
                        <select
                          value={mediaType}
                          onChange={(e) => setMediaType(e.target.value as 'image' | 'video')}
                          className="px-2.5 py-2 bg-surface-container border border-outline rounded-sm text-xs"
                        >
                          <option value="image">Image</option>
                          <option value="video">Video</option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] text-on-surface-variant uppercase">Size Ratio</span>
                        <select
                          value={aspectRatio}
                          onChange={(e) => setAspectRatio(e.target.value as ProjectAspectRatio)}
                          className="px-2.5 py-2 bg-surface-container border border-outline rounded-sm text-xs"
                        >
                          <option value="4:5">4:5 Insta Poster</option>
                          <option value="1:1">1:1 Square Post</option>
                          <option value="9:16">9:16 Vertical Reel</option>
                          <option value="3:4">3:4 Portrait Banner</option>
                          <option value="16:9">16:9 Wide Banner</option>
                          <option value="4:3">4:3 Logo / Mark</option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] text-on-surface-variant uppercase">Status</span>
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                          className="px-2.5 py-2 bg-surface-container border border-outline rounded-sm text-xs"
                        >
                          <option value="published">Published</option>
                          <option value="draft">Draft</option>
                          <option value="archived">Archived</option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] text-on-surface-variant uppercase">Order #</span>
                        <input
                          type="text"
                          value={index}
                          onChange={(e) => setIndex(e.target.value)}
                          className="px-2.5 py-2 bg-surface-container border border-outline rounded-sm text-xs"
                        />
                      </label>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={featured}
                        onChange={(e) => setFeatured(e.target.checked)}
                        className="accent-[#FF941A]"
                      />
                      <span>Feature on Homepage Selected Projects grid</span>
                    </label>
                  </div>

                  {/* Right Live Preview Box */}
                  <div className="md:col-span-4 flex flex-col gap-2">
                    <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                      Live Preview
                    </span>
                    <div className="aspect-[4/5] bg-surface-container border border-outline rounded-sm overflow-hidden flex items-center justify-center p-2">
                      {mediaUrl ? (
                        mediaType === 'video' ? (
                          <video src={mediaUrl} controls muted className="w-full h-full object-contain" />
                        ) : (
                          <img src={mediaUrl} alt="Preview" className="w-full h-full object-contain" />
                        )
                      ) : (
                        <span className="text-xs text-on-surface-variant text-center px-4">
                          Paste an image/video URL or pick from library to preview
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[11px] text-on-surface-variant uppercase">URL Slug</span>
                      <input
                        type="text"
                        value={slug}
                        onChange={(e) => setSlug(slugify(e.target.value))}
                        className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[11px] text-on-surface-variant uppercase">Year</span>
                      <input
                        type="text"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[11px] text-on-surface-variant uppercase">Role</span>
                      <input
                        type="text"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-sm"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[11px] text-on-surface-variant uppercase">Short Summary</span>
                    <input
                      type="text"
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="1-line description shown on project card..."
                      className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-sm"
                    />
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[11px] text-on-surface-variant uppercase">Challenge</span>
                      <textarea
                        rows={2}
                        value={challenge}
                        onChange={(e) => setChallenge(e.target.value)}
                        className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-sm resize-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[11px] text-on-surface-variant uppercase">Strategy &amp; Solution</span>
                      <textarea
                        rows={2}
                        value={solution}
                        onChange={(e) => setSolution(e.target.value)}
                        className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-sm resize-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[11px] text-on-surface-variant uppercase">Outcome</span>
                      <textarea
                        rows={2}
                        value={outcome}
                        onChange={(e) => setOutcome(e.target.value)}
                        className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-sm resize-none"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[11px] text-on-surface-variant uppercase">
                        Deliverables (Comma-Separated)
                      </span>
                      <input
                        type="text"
                        value={deliverables}
                        onChange={(e) => setDeliverables(e.target.value)}
                        className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[11px] text-on-surface-variant uppercase">
                        Extra Gallery URLs (Comma-Separated)
                      </span>
                      <input
                        type="text"
                        value={galleryUrls}
                        onChange={(e) => setGalleryUrls(e.target.value)}
                        className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-sm"
                      />
                    </label>
                  </div>
                </div>
              )}

              <div className="border-t border-outline pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 border border-outline text-xs uppercase rounded-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-primary text-on-primary px-7 py-2.5 rounded-sm text-xs font-semibold uppercase tracking-[1.2px] cursor-pointer hover:bg-secondary disabled:opacity-60"
                >
                  {saving ? 'Saving to Firestore...' : editingId ? 'Save Changes' : 'Publish Work Now'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
