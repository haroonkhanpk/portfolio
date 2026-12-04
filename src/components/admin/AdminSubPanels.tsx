import { FormEvent, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Check, Copy, Edit3, Film, Image as ImageIcon, Plus, Search, Trash2 } from 'lucide-react';
import {
  ActivityLogEntry,
  CategoryItem,
  MediaAssetItem,
  ProjectAspectRatio,
  ProjectItem,
  ServiceItem,
  SiteSettings,
} from '../../data/portfolioData';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { logAdminActivity } from '../../lib/firestoreSync';
import { slugify } from '../../lib/router';
import { ResilientImage } from '../ResilientImage';

/* ============================================================
   1. CATEGORIES MANAGER (/admin/categories)
   ============================================================ */
const FORMAT_PRESETS = [
  'Social Media Post',
  'Insta Post',
  'Banner',
  'Motion Reels',
  'Brand Identity',
  'Flyer Design',
  'YouTube Thumbnail',
  'Story Ad',
  'Packaging',
  '3D Visuals',
];

export function CategoriesManagerPanel({
  user,
  categories,
  projects,
  onStatus,
  onError,
}: {
  user: User;
  categories: CategoryItem[];
  projects: ProjectItem[];
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState(categories.length + 1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const reset = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setSortOrder(categories.length + 1);
  };

  const handleQuickAddPreset = async (presetName: string) => {
    const cleanSlug = slugify(presetName);
    if (
      categories.some(
        (c) => c.name.toLowerCase() === presetName.toLowerCase() || c.slug === cleanSlug
      )
    ) {
      onError(`"${presetName}" filter already exists.`);
      return;
    }
    try {
      await setDoc(doc(db, 'categories', cleanSlug), {
        id: cleanSlug,
        name: presetName,
        slug: cleanSlug,
        description: `${presetName} creative works and studio designs.`,
        sortOrder: categories.length + 1,
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(user.email ?? 'admin', 'Added Filter Tab', 'category', presetName);
      onStatus(`Filter tab "${presetName}" added!`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to add preset.');
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanSlug = slugify(slug.trim() || cleanName);
    if (!cleanName || !cleanSlug) {
      onError('Category name and slug are required.');
      return;
    }

    const duplicate = categories.find(
      (c) =>
        c.id !== editingId &&
        (c.name.toLowerCase() === cleanName.toLowerCase() || c.slug === cleanSlug)
    );
    if (duplicate) {
      onError(`Duplicate filter tab "${cleanName}" already exists.`);
      return;
    }

    const id = editingId ?? cleanSlug;
    try {
      await setDoc(doc(db, 'categories', id), {
        id,
        name: cleanName,
        slug: cleanSlug,
        description: description.trim() || `${cleanName} portfolio works.`,
        sortOrder: Number(sortOrder) || 1,
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(
        user.email ?? 'admin',
        editingId ? 'Updated Filter Tab' : 'Created Filter Tab',
        'category',
        cleanName
      );
      onStatus(`Filter tab "${cleanName}" saved to Firestore.`);
      reset();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `categories/${id}`);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped.message : 'Failed to save category.');
      }
    }
  };

  const handleDelete = async (cat: CategoryItem) => {
    try {
      await deleteDoc(doc(db, 'categories', cat.id));
      await logAdminActivity(user.email ?? 'admin', 'Deleted Filter Tab', 'category', cat.name);
      onStatus(`Filter tab "${cat.name}" deleted.`);
      setConfirmDeleteId(null);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete category.');
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1 border-b border-outline pb-4">
        <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
          Public Portfolio Filter Tabs · /categories
        </span>
        <h1 className="font-display text-4xl uppercase text-on-surface">
          Filter Tabs &amp; Post Types
        </h1>
        <p className="text-xs text-on-surface-variant">
          Create and order the filter buttons shown on your portfolio (e.g., Social Media Post,
          Insta Post, Banner, Motion Reels).
        </p>
      </div>

      {/* 1-Click Popular Format Presets */}
      <div className="p-5 bg-surface-container border border-outline rounded-sm flex flex-col gap-3">
        <span className="text-[11px] font-semibold text-primary uppercase tracking-[1px]">
          Quick 1-Click Presets (Tap to Add Filter Button)
        </span>
        <div className="flex flex-wrap gap-2">
          {FORMAT_PRESETS.map((preset) => {
            const exists = categories.some((c) => c.name.toLowerCase() === preset.toLowerCase());
            return (
              <button
                key={preset}
                type="button"
                disabled={exists}
                onClick={() => void handleQuickAddPreset(preset)}
                className={`px-3 py-1.5 text-xs font-medium uppercase tracking-[0.8px] rounded-sm border transition-colors ${
                  exists
                    ? 'border-primary/40 bg-surface text-primary opacity-70 cursor-default'
                    : 'border-outline bg-surface text-on-surface hover:border-primary hover:text-primary cursor-pointer'
                }`}
              >
                {exists ? `✓ ${preset}` : `+ ${preset}`}
              </button>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4"
      >
        <h2 className="font-title text-base font-semibold uppercase text-on-surface">
          {editingId ? `Edit Filter Tab: ${name}` : 'Add Custom Filter Tab'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Filter Tab Name *
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(slugify(e.target.value));
              }}
              placeholder="e.g., Facebook Cover"
              required
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Display Order
            </span>
            <input
              type="number"
              min={1}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Short Description (Optional)
            </span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short note..."
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
        </div>
        <div className="flex justify-end gap-3">
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="px-4 py-2 border border-outline text-xs uppercase rounded-sm cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="bg-primary text-on-primary px-6 py-2.5 rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer hover:bg-secondary"
          >
            {editingId ? 'Save Changes' : 'Add Filter Tab'}
          </button>
        </div>
      </form>

      <div className="bg-surface-container border border-outline rounded-sm divide-y divide-outline">
        {categories
          .slice()
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((cat) => {
            const usedCount = projects.filter(
              (p) => p.category === cat.name || (p.tags?.includes(cat.name) ?? false)
            ).length;
            const confirming = confirmDeleteId === cat.id;
            return (
              <div
                key={cat.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-3">
                    <span className="font-display text-xl text-primary tabular-nums">
                      #{cat.sortOrder}
                    </span>
                    <span className="font-title text-base font-semibold text-on-surface uppercase">
                      {cat.name}
                    </span>
                    <span className="text-xs text-on-surface-variant">/{cat.slug}</span>
                    <span className="text-xs text-primary tabular-nums">
                      ({usedCount} projects)
                    </span>
                  </div>
                  {cat.description && (
                    <p className="text-xs text-on-surface-variant">{cat.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(cat.id);
                      setName(cat.name);
                      setSlug(cat.slug);
                      setDescription(cat.description);
                      setSortOrder(cat.sortOrder);
                    }}
                    className="p-2 border border-outline bg-surface text-on-surface rounded-sm hover:border-primary hover:text-primary cursor-pointer"
                    title="Edit Category"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {confirming ? (
                    <div className="flex items-center gap-2 bg-surface p-1.5 border border-error rounded-sm">
                      <span className="text-[11px] text-error px-1">
                        {usedCount > 0 ? `Used by ${usedCount} projects!` : 'Confirm delete?'}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDelete(cat)}
                        className="px-2 py-1 bg-error text-white text-[11px] uppercase rounded-sm cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 border border-outline text-[11px] uppercase rounded-sm cursor-pointer"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(cat.id)}
                      className="p-2 border border-outline bg-surface text-on-surface-variant rounded-sm hover:border-error hover:text-error cursor-pointer"
                      title="Delete Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}

/* ============================================================
   2. SERVICES MANAGER (/admin/services)
   ============================================================ */
export function ServicesManagerPanel({
  user,
  services,
  onStatus,
  onError,
}: {
  user: User;
  services: ServiceItem[];
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [engagement, setEngagement] = useState('2–4 Weeks · Request a Quote');
  const [ctaLabel, setCtaLabel] = useState('Discuss a Project');
  const [sortOrder, setSortOrder] = useState(services.length + 1);
  const [status, setStatus] = useState<'published' | 'draft'>('published');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setShortDesc('');
    setFullDesc('');
    setDeliverables('');
    setEngagement('2–4 Weeks · Request a Quote');
    setCtaLabel('Discuss a Project');
    setSortOrder(services.length + 1);
    setStatus('published');
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onError('Service title is required.');
      return;
    }
    const cleanSlug = slugify(slug.trim() || title.trim());
    const id = editingId ?? cleanSlug;
    try {
      await setDoc(doc(db, 'services', id), {
        id,
        title: title.trim(),
        slug: cleanSlug,
        shortDescription: shortDesc.trim(),
        fullDescription: fullDesc.trim() || shortDesc.trim(),
        deliverables: deliverables
          .split(',')
          .map((d) => d.trim())
          .filter(Boolean),
        engagement: engagement.trim(),
        ctaLabel: ctaLabel.trim() || 'Discuss a Project',
        sortOrder: Number(sortOrder) || 1,
        status,
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(
        user.email ?? 'admin',
        editingId ? 'Updated Service' : 'Created Service',
        'service',
        title.trim()
      );
      onStatus(`Service "${title.trim()}" saved to Firestore.`);
      reset();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save service.');
    }
  };

  const handleDelete = async (s: ServiceItem) => {
    try {
      await deleteDoc(doc(db, 'services', s.id));
      await logAdminActivity(user.email ?? 'admin', 'Deleted Service', 'service', s.title);
      onStatus(`Service "${s.title}" deleted.`);
      setConfirmDeleteId(null);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete service.');
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1 border-b border-outline pb-4">
        <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
          Collection · /services
        </span>
        <h1 className="font-display text-4xl uppercase text-on-surface">Services Management</h1>
      </div>

      <form
        onSubmit={handleSave}
        className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4"
      >
        <h2 className="font-title text-base font-semibold uppercase text-on-surface">
          {editingId ? `Editing Service: ${title}` : 'Add Service Offering'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <label className="md:col-span-2 flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Service Title
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!editingId) setSlug(slugify(e.target.value));
              }}
              required
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Visibility Status
            </span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'published' | 'draft')}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="published">Published</option>
              <option value="draft">Draft (Hidden)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Sort Order
            </span>
            <input
              type="number"
              min={1}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Short Description (Home Preview)
            </span>
            <input
              type="text"
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Deliverables (Comma-Separated)
            </span>
            <input
              type="text"
              value={deliverables}
              onChange={(e) => setDeliverables(e.target.value)}
              placeholder="Key Art, Motion Cutdowns, Packaging"
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
            Full Description
          </span>
          <textarea
            rows={2}
            value={fullDesc}
            onChange={(e) => setFullDesc(e.target.value)}
            className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary resize-none"
          />
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Timeline / Pricing Note
            </span>
            <input
              type="text"
              value={engagement}
              onChange={(e) => setEngagement(e.target.value)}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              CTA Button Label
            </span>
            <input
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
        </div>

        <div className="flex justify-end gap-3">
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="px-4 py-2 border border-outline text-xs uppercase rounded-sm cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            className="bg-primary text-on-primary px-6 py-2.5 rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer hover:bg-secondary"
          >
            {editingId ? 'Update Service' : 'Save Service'}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services
          .slice()
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((s) => (
            <div
              key={s.id}
              className="p-5 bg-surface-container border border-outline rounded-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-primary font-semibold uppercase tracking-[1px]">
                    #{s.sortOrder} · {s.status}
                  </span>
                  <span className="text-on-surface-variant">{s.engagement}</span>
                </div>
                <h3 className="font-title text-lg font-semibold text-on-surface uppercase mt-1">
                  {s.title}
                </h3>
                <p className="text-xs text-on-surface-variant mt-1">{s.shortDescription}</p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(s.id);
                    setTitle(s.title);
                    setSlug(s.slug);
                    setShortDesc(s.shortDescription);
                    setFullDesc(s.fullDescription);
                    setDeliverables(s.deliverables.join(', '));
                    setEngagement(s.engagement);
                    setCtaLabel(s.ctaLabel);
                    setSortOrder(s.sortOrder);
                    setStatus(s.status);
                  }}
                  className="p-2 border border-outline bg-surface text-on-surface rounded-sm hover:border-primary hover:text-primary cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                {confirmDeleteId === s.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleDelete(s)}
                      className="px-2.5 py-1 bg-error text-white text-[11px] uppercase rounded-sm cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1 border border-outline text-[11px] uppercase rounded-sm cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(s.id)}
                    className="p-2 border border-outline bg-surface text-on-surface-variant rounded-sm hover:border-error hover:text-error cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

/* ============================================================
   3. MEDIA LIBRARY (/admin/media)
   ============================================================ */
export function MediaLibraryPanel({
  user,
  mediaAssets,
  projects,
  onStatus,
  onError,
}: {
  user: User;
  mediaAssets: MediaAssetItem[];
  projects: ProjectItem[];
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [aspectRatio, setAspectRatio] = useState<ProjectAspectRatio>('4:5');
  const [filterType, setFilterType] = useState<'all' | 'image' | 'video'>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleAddMedia = async (e: FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !url.trim()) {
      onError('Asset label and valid URL are required.');
      return;
    }
    const id = `media_${slugify(label.trim()).slice(0, 30)}_${Date.now().toString().slice(-4)}`;
    try {
      await setDoc(doc(db, 'media_library', id), {
        id,
        label: label.trim(),
        filename: url.trim().split('/').pop() || label.trim(),
        url: url.trim(),
        mediaType,
        aspectRatio,
        source: 'external',
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(user.email ?? 'admin', 'Added Media Asset', 'media', label.trim());
      onStatus(`Media "${label.trim()}" added to Firestore Media Library.`);
      setLabel('');
      setUrl('');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save media asset.');
    }
  };

  const handleDelete = async (asset: MediaAssetItem) => {
    try {
      await deleteDoc(doc(db, 'media_library', asset.id));
      await logAdminActivity(user.email ?? 'admin', 'Removed Media Asset', 'media', asset.label);
      onStatus(`Media "${asset.label}" removed from library.`);
      setConfirmDeleteId(null);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete asset.');
    }
  };

  const filtered = mediaAssets.filter((m) => {
    const matchType = filterType === 'all' || m.mediaType === filterType;
    const matchSearch =
      !search.trim() ||
      m.label.toLowerCase().includes(search.toLowerCase()) ||
      m.filename.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline pb-4">
        <div>
          <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
            Collection · /media_library
          </span>
          <h1 className="font-display text-4xl uppercase text-on-surface mt-1">
            Studio Media Library
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {(['all', 'image', 'video'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 text-xs uppercase tracking-[1px] rounded-sm border cursor-pointer ${
                filterType === t
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container text-on-surface-variant border-outline'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleAddMedia}
        className="p-6 bg-surface-container border border-outline rounded-sm grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
      >
        <label className="md:col-span-2 flex flex-col gap-1.5">
          <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
            Asset Title / Label
          </span>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Campaign Banner v2"
            required
            className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="md:col-span-2 flex flex-col gap-1.5">
          <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
            Hosted Image or Video URL
          </span>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://... or /assets/aistudio/..."
            required
            className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <div className="flex gap-2">
          <select
            value={mediaType}
            onChange={(e) => setMediaType(e.target.value as 'image' | 'video')}
            className="px-2.5 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
          >
            <option value="image">Image</option>
            <option value="video">Video</option>
          </select>
          <select
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value as ProjectAspectRatio)}
            className="px-2.5 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
          >
            <option value="4:5">4:5</option>
            <option value="9:16">9:16</option>
            <option value="1:1">1:1</option>
            <option value="16:9">16:9</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 bg-primary text-on-primary px-4 py-2 rounded-sm text-xs font-semibold uppercase cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </form>

      <div className="relative max-w-sm">
        <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-2.5" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search filename or label..."
          className="w-full pl-9 pr-3 py-2 bg-surface-container border border-outline rounded-sm text-xs text-on-surface focus:outline-none focus:border-primary"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((asset) => {
          const inUseProjects = projects.filter(
            (p) => (p.image && asset.url.endsWith(p.image)) || (p.video && asset.url.endsWith(p.video)) || p.image === asset.url || p.video === asset.url
          );
          return (
            <div
              key={asset.id}
              className="bg-surface-container border border-outline rounded-sm overflow-hidden flex flex-col"
            >
              <div className="aspect-video bg-surface-container-high border-b border-outline relative overflow-hidden flex items-center justify-center">
                {asset.mediaType === 'video' ? (
                  <video src={asset.url} muted playsInline className="w-full h-full object-cover" />
                ) : (
                  <ResilientImage
                    src={asset.url}
                    alt={asset.label}
                    className="w-full h-full object-cover"
                  />
                )}
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 bg-surface/90 border border-outline text-[10px] uppercase text-primary rounded-sm">
                  {asset.mediaType === 'video' ? (
                    <Film className="w-3 h-3" />
                  ) : (
                    <ImageIcon className="w-3 h-3" />
                  )}
                  {asset.mediaType}
                </span>
              </div>
              <div className="p-4 flex flex-col gap-2">
                <span className="font-title text-sm font-semibold text-on-surface truncate">
                  {asset.label}
                </span>
                <span className="text-[11px] text-on-surface-variant truncate">
                  {inUseProjects.length > 0
                    ? `Used by ${inUseProjects.length} project(s)`
                    : 'Unused in projects'}
                </span>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(asset.url);
                      setCopiedId(asset.id);
                      window.setTimeout(() => setCopiedId(null), 1800);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-outline bg-surface text-xs text-on-surface rounded-sm hover:border-primary hover:text-primary cursor-pointer"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-primary" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>

                  {confirmDeleteId === asset.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleDelete(asset)}
                        className="px-2 py-1 bg-error text-white text-[10px] uppercase rounded-sm cursor-pointer"
                      >
                        {inUseProjects.length > 0 ? 'Force Delete' : 'Delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 border border-outline text-[10px] uppercase rounded-sm cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(asset.id)}
                      className="p-1.5 border border-outline bg-surface text-on-surface-variant rounded-sm hover:border-error hover:text-error cursor-pointer"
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
    </div>
  );
}

/* ============================================================
   4. WEBSITE SETTINGS, NAVIGATION & SEO (/admin/settings)
   ============================================================ */
export function WebsiteSettingsPanel({
  user,
  settings,
  onStatus,
  onError,
}: {
  user: User;
  settings: SiteSettings;
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'portfolio_meta', 'settings'), {
        id: 'settings',
        settings: form,
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(
        user.email ?? 'admin',
        'Updated Site Settings',
        'settings',
        form.siteTitle
      );
      onStatus('Website settings, navigation, and SEO defaults saved to Firestore.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-8">
      <div className="flex flex-col gap-1 border-b border-outline pb-4">
        <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
          Global Config · /portfolio_meta/settings
        </span>
        <h1 className="font-display text-4xl uppercase text-on-surface">
          Website Settings, Navigation &amp; SEO
        </h1>
      </div>

      {/* General & Homepage Sections */}
      <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-5">
        <h2 className="font-title text-base font-semibold uppercase text-on-surface">
          General Branding &amp; Navigation
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Site Title
            </span>
            <input
              type="text"
              value={form.siteTitle}
              onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Header Wordmark
            </span>
            <input
              type="text"
              value={form.wordmark}
              onChange={(e) => setForm({ ...form, wordmark: e.target.value })}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Availability Status Label
            </span>
            <input
              type="text"
              value={form.availabilityLabel}
              onChange={(e) => setForm({ ...form, availabilityLabel: e.target.value })}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
            Footer Subtitle
          </span>
          <input
            type="text"
            value={form.footerCopy}
            onChange={(e) => setForm({ ...form, footerCopy: e.target.value })}
            className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
          />
        </label>

        <div className="flex flex-wrap gap-6 pt-2">
          {(['about', 'projects', 'services', 'contact'] as const).map((key) => (
            <label key={key} className="inline-flex items-center gap-2 text-xs uppercase cursor-pointer">
              <input
                type="checkbox"
                checked={form.navVisibility[key]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    navVisibility: { ...form.navVisibility, [key]: e.target.checked },
                  })
                }
                className="accent-[#FF941A]"
              />
              <span>Show {key} in Top Nav</span>
            </label>
          ))}
        </div>
      </div>

      {/* SEO & Social Links */}
      <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-5">
        <h2 className="font-title text-base font-semibold uppercase text-on-surface">
          SEO Metadata &amp; Social Profiles
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Default SEO Title ({form.defaultSeoTitle.length}/60 chars)
            </span>
            <input
              type="text"
              value={form.defaultSeoTitle}
              onChange={(e) => setForm({ ...form, defaultSeoTitle: e.target.value })}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
              Social Share OG Image URL
            </span>
            <input
              type="text"
              value={form.ogImageUrl}
              onChange={(e) => setForm({ ...form, ogImageUrl: e.target.value })}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
            Default Meta Description ({form.defaultSeoDescription.length}/160 chars)
          </span>
          <textarea
            rows={2}
            value={form.defaultSeoDescription}
            onChange={(e) => setForm({ ...form, defaultSeoDescription: e.target.value })}
            className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface resize-none"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(['instagram', 'behance', 'linkedin', 'dribbble'] as const).map((net) => (
            <label key={net} className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                {net} URL
              </span>
              <input
                type="url"
                value={form.socialLinks[net]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, [net]: e.target.value },
                  })
                }
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
              />
            </label>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-primary text-on-primary px-6 py-3 rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer hover:bg-secondary disabled:opacity-60"
          >
            {saving ? 'Saving Settings...' : 'Save Website Settings'}
          </button>
        </div>
      </div>
    </form>
  );
}

/* ============================================================
   5. ACTIVITY LOG (/admin/activity)
   ============================================================ */
export function ActivityLogPanel({ logs }: { logs: ActivityLogEntry[] }) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1 border-b border-outline pb-4">
        <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
          Audit Trail · /activity_logs
        </span>
        <h1 className="font-display text-4xl uppercase text-on-surface">Admin Activity Log</h1>
      </div>

      {logs.length === 0 ? (
        <div className="p-8 bg-surface-container border border-outline rounded-sm text-sm text-on-surface-variant">
          No activity actions recorded yet. Actions like creating projects, updating services, or
          reviewing inquiries will appear here.
        </div>
      ) : (
        <div className="bg-surface-container border border-outline rounded-sm divide-y divide-outline">
          {logs.map((log) => (
            <div
              key={log.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-primary font-semibold uppercase tracking-[0.8px]">
                  {log.action}
                </span>
                <span className="text-on-surface font-medium">{log.entityTitle}</span>
                <span className="text-on-surface-variant uppercase">({log.entityType})</span>
              </div>
              <div className="flex items-center gap-3 text-on-surface-variant">
                <span>{log.actorEmail}</span>
                <span>·</span>
                <span className="tabular-nums">{log.createdAtLabel || 'Recently'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
