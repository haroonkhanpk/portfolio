import { FormEvent, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  ExternalLink,
  FileText,
  FolderKanban,
  Home,
  Image as ImageIcon,
  Layers,
  Mail,
  Plus,
  Save,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import {
  DesignerProfile,
  MediaAssetItem,
  PageContentConfig,
  resolveStudioMediaUrl,
  SiteSettings,
} from '../../data/portfolioData';
import { db } from '../../lib/firebase';
import { logAdminActivity } from '../../lib/firestoreSync';
import { navigate } from '../../lib/router';
import { ResilientImage } from '../ResilientImage';

interface PageEditorPanelProps {
  user: User;
  profile: DesignerProfile;
  settings: SiteSettings;
  mediaAssets: MediaAssetItem[];
  onExitAdmin: () => void;
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
}

type EditorTab =
  | 'hero'
  | 'about'
  | 'projects_services'
  | 'credentials_process'
  | 'contact'
  | 'header_footer_privacy';

const PAGE_TABS: Array<{
  id: EditorTab;
  label: string;
  previewPath: string;
  icon: typeof Home;
}> = [
  { id: 'hero', label: '1. Hero Section', previewPath: '/', icon: Home },
  { id: 'about', label: '2. About & Bio', previewPath: '/about', icon: UserIcon },
  {
    id: 'projects_services',
    label: '3. Projects & Services',
    previewPath: '/projects',
    icon: FolderKanban,
  },
  {
    id: 'credentials_process',
    label: '4. Skills & Process',
    previewPath: '/#process',
    icon: Layers,
  },
  { id: 'contact', label: '5. Contact & Mockup', previewPath: '/contact', icon: Mail },
  {
    id: 'header_footer_privacy',
    label: '6. Nav, Footer & Privacy',
    previewPath: '/privacy',
    icon: FileText,
  },
];

export function PageEditorPanel({
  user,
  profile,
  settings,
  mediaAssets,
  onExitAdmin,
  onStatus,
  onError,
}: PageEditorPanelProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('hero');
  const [saving, setSaving] = useState(false);

  // Local editable drafts synced with live Firestore profile & settings
  const [profileDraft, setProfileDraft] = useState<DesignerProfile>(profile);
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(settings);

  // Add Hero slide input
  const [newSlideUrl, setNewSlideUrl] = useState('');
  const [newSlideAlt, setNewSlideAlt] = useState('');

  useEffect(() => {
    setProfileDraft(profile);
  }, [profile]);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  const pc = settingsDraft.pageContent;

  const updatePageContent = <K extends keyof PageContentConfig>(
    key: K,
    value: PageContentConfig[K]
  ) => {
    setSettingsDraft((prev) => ({
      ...prev,
      pageContent: {
        ...prev.pageContent,
        [key]: value,
      },
    }));
  };

  const imageAssets = mediaAssets.filter((m) => m.mediaType === 'image');
  const activeTabMeta = PAGE_TABS.find((t) => t.id === activeTab) ?? PAGE_TABS[0];

  const handleMoveSlide = (index: number, dir: -1 | 1) => {
    const next = [...profileDraft.heroBackgroundGallery];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    setProfileDraft({ ...profileDraft, heroBackgroundGallery: next });
  };

  const handleAddSlide = () => {
    if (!newSlideUrl.trim()) return;
    setProfileDraft({
      ...profileDraft,
      heroBackgroundGallery: [
        ...profileDraft.heroBackgroundGallery,
        {
          src: newSlideUrl.trim(),
          alt: newSlideAlt.trim() || 'Designer studio showcase frame',
        },
      ],
    });
    setNewSlideUrl('');
    setNewSlideAlt('');
  };

  const handleSaveAll = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    onError('');
    onStatus('');

    try {
      const cleanName = profileDraft.name.trim() || profile.name;
      await setDoc(doc(db, 'portfolio_meta', 'about'), {
        id: 'about',
        profile: {
          name: cleanName,
          displayName: (profileDraft.displayName || cleanName).toUpperCase(),
          fullTitle: profileDraft.fullTitle.trim(),
          greeting: pc.heroGreeting.trim(),
          bio: profileDraft.bio.trim(),
          story: profileDraft.story.trim(),
          statement: profileDraft.statement.trim(),
          philosophy: profileDraft.philosophy.trim(),
          portraitUrl: resolveStudioMediaUrl(profileDraft.portraitImage),
          portraitAlt: profileDraft.portraitAlt,
          laptopMockupUrl: resolveStudioMediaUrl(profileDraft.laptopMockupImage),
          laptopMockupAlt: profileDraft.laptopMockupAlt,
          heroBackgroundGallery: profileDraft.heroBackgroundGallery.map((frame) => ({
            src: resolveStudioMediaUrl(frame.src),
            alt: frame.alt,
          })),
          stats: profileDraft.stats,
          contact: profileDraft.contact,
        },
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'portfolio_meta', 'settings'), {
        id: 'settings',
        settings: settingsDraft,
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });

      await logAdminActivity(
        user.email ?? 'admin',
        'Updated All Pages Content',
        'pages',
        activeTabMeta.label
      );

      onStatus('All page headings, Hero visuals, buttons, and copy saved live to Firestore!');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save page changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveAll} className="flex flex-col gap-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline pb-4">
        <div>
          <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
            Visual Page Studio · Edit Every Page &amp; Section
          </span>
          <h1 className="font-display text-4xl uppercase text-on-surface mt-1">
            All Website Pages Editor
          </h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Choose any page or section below, edit headings, text, buttons, or images, and click{' '}
            <strong className="text-on-surface">Save &amp; Publish Live</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onExitAdmin();
              navigate(activeTabMeta.previewPath);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-outline bg-surface-container text-on-surface rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer hover:border-primary hover:text-primary"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Preview {activeTabMeta.previewPath}</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-sm text-xs font-semibold uppercase tracking-[1.2px] cursor-pointer hover:bg-secondary disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Publishing...' : 'Save & Publish Live'}</span>
          </button>
        </div>
      </div>

      {/* Section / Page Switcher Pills */}
      <div className="flex flex-wrap gap-2">
        {PAGE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-sm text-xs font-semibold uppercase tracking-[0.8px] border cursor-pointer transition-colors ${
                active
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container text-on-surface-variant border-outline hover:border-primary hover:text-on-surface'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: HERO SECTION */}
      {activeTab === 'hero' && (
        <div className="flex flex-col gap-6">
          <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-5">
            <h2 className="font-title text-base font-semibold uppercase text-on-surface border-b border-outline pb-3">
              Hero Text, Masthead &amp; Call-to-Action Buttons
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-primary uppercase tracking-[1px] font-semibold">
                  Big Masthead Headline
                </span>
                <input
                  type="text"
                  value={pc.heroMasthead}
                  onChange={(e) => updatePageContent('heroMasthead', e.target.value)}
                  placeholder="PORTFOLIO"
                  className="px-3 py-2 bg-surface border border-outline rounded-sm font-display text-xl text-primary uppercase"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Greeting Label
                </span>
                <input
                  type="text"
                  value={pc.heroGreeting}
                  onChange={(e) => {
                    updatePageContent('heroGreeting', e.target.value);
                    setProfileDraft({ ...profileDraft, greeting: e.target.value });
                  }}
                  placeholder="Hello, I'm"
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Hero Big Name (H1)
                </span>
                <input
                  type="text"
                  value={profileDraft.displayName}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      displayName: e.target.value.toUpperCase(),
                      name: e.target.value,
                    })
                  }
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface font-semibold uppercase"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                Designer Role / Tagline
              </span>
              <input
                type="text"
                value={profileDraft.fullTitle}
                onChange={(e) => setProfileDraft({ ...profileDraft, fullTitle: e.target.value })}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                Hero Introduction Paragraph
              </span>
              <textarea
                rows={3}
                value={profileDraft.bio}
                onChange={(e) => setProfileDraft({ ...profileDraft, bio: e.target.value })}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface resize-none"
              />
            </label>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-outline pt-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-primary uppercase tracking-[1px]">
                  Primary Orange Button
                </span>
                <input
                  type="text"
                  value={pc.heroPrimaryCta}
                  onChange={(e) => updatePageContent('heroPrimaryCta', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Secondary Button
                </span>
                <input
                  type="text"
                  value={pc.heroSecondaryCta}
                  onChange={(e) => updatePageContent('heroSecondaryCta', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Third Outline Button
                </span>
                <input
                  type="text"
                  value={pc.heroTertiaryCta}
                  onChange={(e) => updatePageContent('heroTertiaryCta', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>
          </div>

          {/* Hero Auto-Scrolling Background Filmstrip Images */}
          <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-outline pb-3">
              <div>
                <h2 className="font-title text-base font-semibold uppercase text-on-surface">
                  Hero Auto-Scrolling Background Slides ({profileDraft.heroBackgroundGallery.length})
                </h2>
                <p className="text-xs text-on-surface-variant">
                  These images scroll left-to-right behind the Hero section. Add, reorder, or replace any slide.
                </p>
              </div>
              <ImageIcon className="w-5 h-5 text-primary shrink-0" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profileDraft.heroBackgroundGallery.map((frame, idx) => (
                <div
                  key={`${frame.src}-${idx}`}
                  className="p-3 bg-surface border border-outline rounded-sm flex gap-3 items-start"
                >
                  <div className="w-24 h-20 shrink-0 border border-outline rounded-sm overflow-hidden bg-surface-container">
                    <ResilientImage
                      src={frame.src}
                      alt={frame.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <input
                      type="text"
                      value={frame.src}
                      onChange={(e) => {
                        const next = [...profileDraft.heroBackgroundGallery];
                        next[idx] = { ...frame, src: e.target.value };
                        setProfileDraft({ ...profileDraft, heroBackgroundGallery: next });
                      }}
                      placeholder="Image URL"
                      className="px-2 py-1 bg-surface-container border border-outline rounded-sm text-xs text-on-surface"
                    />
                    <input
                      type="text"
                      value={frame.alt}
                      onChange={(e) => {
                        const next = [...profileDraft.heroBackgroundGallery];
                        next[idx] = { ...frame, alt: e.target.value };
                        setProfileDraft({ ...profileDraft, heroBackgroundGallery: next });
                      }}
                      placeholder="Alt description"
                      className="px-2 py-1 bg-surface-container border border-outline rounded-sm text-[11px] text-on-surface-variant"
                    />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleMoveSlide(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 border border-outline rounded-sm text-on-surface-variant hover:text-primary disabled:opacity-30 cursor-pointer"
                        title="Move Left"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveSlide(idx, 1)}
                        disabled={idx === profileDraft.heroBackgroundGallery.length - 1}
                        className="p-1 border border-outline rounded-sm text-on-surface-variant hover:text-primary disabled:opacity-30 cursor-pointer"
                        title="Move Right"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {profileDraft.heroBackgroundGallery.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setProfileDraft({
                              ...profileDraft,
                              heroBackgroundGallery: profileDraft.heroBackgroundGallery.filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                          className="ml-auto p-1 border border-outline rounded-sm text-on-surface-variant hover:border-error hover:text-error cursor-pointer"
                          title="Remove Slide"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add New Hero Slide */}
            <div className="p-4 bg-surface border border-outline rounded-sm flex flex-col gap-3">
              <span className="text-[11px] font-semibold text-primary uppercase tracking-[1px]">
                + Add Background Slide
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={newSlideUrl}
                  onChange={(e) => setNewSlideUrl(e.target.value)}
                  placeholder="Paste image URL or pick from Media Library..."
                  className="md:col-span-2 px-3 py-2 bg-surface-container border border-outline rounded-sm text-xs text-on-surface"
                />
                <select
                  value=""
                  onChange={(e) => {
                    const picked = imageAssets.find((m) => m.id === e.target.value);
                    if (picked) {
                      setNewSlideUrl(picked.url);
                      if (!newSlideAlt) setNewSlideAlt(picked.label);
                    }
                  }}
                  className="px-3 py-2 bg-surface-container border border-outline rounded-sm text-xs text-on-surface"
                >
                  <option value="">Pick from Media Library...</option>
                  {imageAssets.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-3">
                <input
                  type="text"
                  value={newSlideAlt}
                  onChange={(e) => setNewSlideAlt(e.target.value)}
                  placeholder="Slide description (optional)"
                  className="flex-1 min-w-[200px] px-3 py-2 bg-surface-container border border-outline rounded-sm text-xs text-on-surface"
                />
                <button
                  type="button"
                  onClick={handleAddSlide}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-primary text-primary text-xs font-semibold uppercase rounded-sm cursor-pointer hover:bg-primary hover:text-on-primary"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Slide</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ABOUT SECTION & /about PAGE */}
      {activeTab === 'about' && (
        <div className="flex flex-col gap-6">
          <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-5">
            <h2 className="font-title text-base font-semibold uppercase text-on-surface border-b border-outline pb-3">
              Home About Section &amp; Studio Portrait
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Home Eyebrow
                </span>
                <input
                  type="text"
                  value={pc.aboutEyebrow}
                  onChange={(e) => updatePageContent('aboutEyebrow', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Home Section Heading
                </span>
                <input
                  type="text"
                  value={pc.aboutHeading}
                  onChange={(e) => updatePageContent('aboutHeading', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Portrait Caption Label
                </span>
                <input
                  type="text"
                  value={pc.aboutPortraitCaption}
                  onChange={(e) => updatePageContent('aboutPortraitCaption', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center border-t border-outline pt-4">
              <div className="md:col-span-3">
                <div className="aspect-[3/4] max-w-[160px] bg-surface border border-outline rounded-sm overflow-hidden">
                  <ResilientImage
                    src={profileDraft.portraitImage}
                    alt={profileDraft.portraitAlt}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
              <div className="md:col-span-9 flex flex-col gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Portrait Photo URL
                  </span>
                  <input
                    type="text"
                    value={profileDraft.portraitImage}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, portraitImage: e.target.value })
                    }
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                  />
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    const picked = imageAssets.find((m) => m.id === e.target.value);
                    if (picked) {
                      setProfileDraft({ ...profileDraft, portraitImage: picked.url });
                    }
                  }}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface max-w-sm"
                >
                  <option value="">Swap portrait from Media Library...</option>
                  {imageAssets.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                Main Statement Headline
              </span>
              <input
                type="text"
                value={profileDraft.statement}
                onChange={(e) => setProfileDraft({ ...profileDraft, statement: e.target.value })}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                Extended Designer Story (Shown in About &amp; /about Page)
              </span>
              <textarea
                rows={4}
                value={profileDraft.story}
                onChange={(e) => setProfileDraft({ ...profileDraft, story: e.target.value })}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface resize-none"
              />
            </label>

            {/* Key Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-outline pt-4">
              {profileDraft.stats.map((stat, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-surface border border-outline rounded-sm flex flex-col gap-2"
                >
                  <span className="text-[10px] text-primary uppercase tracking-[1px]">
                    Stat #{idx + 1}
                  </span>
                  <input
                    type="text"
                    value={stat.value}
                    onChange={(e) => {
                      const next = [...profileDraft.stats];
                      next[idx] = { ...stat, value: e.target.value };
                      setProfileDraft({ ...profileDraft, stats: next });
                    }}
                    className="px-2 py-1 bg-surface-container border border-outline rounded-sm font-display text-2xl text-primary"
                  />
                  <input
                    type="text"
                    value={stat.label}
                    onChange={(e) => {
                      const next = [...profileDraft.stats];
                      next[idx] = { ...stat, label: e.target.value };
                      setProfileDraft({ ...profileDraft, stats: next });
                    }}
                    className="px-2 py-1 bg-surface-container border border-outline rounded-sm text-xs text-on-surface"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Top Read Story Button
                </span>
                <input
                  type="text"
                  value={pc.aboutReadMoreLabel}
                  onChange={(e) => updatePageContent('aboutReadMoreLabel', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Full Bio CTA Button
                </span>
                <input
                  type="text"
                  value={pc.aboutBioCta}
                  onChange={(e) => updatePageContent('aboutBioCta', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Services Button Label
                </span>
                <input
                  type="text"
                  value={pc.aboutServicesCta}
                  onChange={(e) => updatePageContent('aboutServicesCta', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>
          </div>

          <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold uppercase text-on-surface border-b border-outline pb-3">
              Dedicated /about Page Section Headings
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">Page Eyebrow</span>
                <input
                  type="text"
                  value={pc.aboutPageEyebrow}
                  onChange={(e) => updatePageContent('aboutPageEyebrow', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Page Main Headline (H1)
                </span>
                <input
                  type="text"
                  value={pc.aboutPageHeading}
                  onChange={(e) => updatePageContent('aboutPageHeading', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  What I Do Heading
                </span>
                <input
                  type="text"
                  value={pc.aboutPageCapabilitiesHeading}
                  onChange={(e) =>
                    updatePageContent('aboutPageCapabilitiesHeading', e.target.value)
                  }
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Experience Heading
                </span>
                <input
                  type="text"
                  value={pc.aboutPageExperienceHeading}
                  onChange={(e) => updatePageContent('aboutPageExperienceHeading', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PROJECTS & SERVICES */}
      {activeTab === 'projects_services' && (
        <div className="flex flex-col gap-6">
          <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold uppercase text-on-surface border-b border-outline pb-3">
              Projects Section (Home &amp; /projects Archive Page)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Home Projects Eyebrow
                </span>
                <input
                  type="text"
                  value={pc.projectsHomeEyebrow}
                  onChange={(e) => updatePageContent('projectsHomeEyebrow', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Home Projects Heading
                </span>
                <input
                  type="text"
                  value={pc.projectsHomeHeading}
                  onChange={(e) => updatePageContent('projectsHomeHeading', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Archive Page Eyebrow
                </span>
                <input
                  type="text"
                  value={pc.projectsArchiveEyebrow}
                  onChange={(e) => updatePageContent('projectsArchiveEyebrow', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Archive Page Heading (H1)
                </span>
                <input
                  type="text"
                  value={pc.projectsArchiveHeading}
                  onChange={(e) => updatePageContent('projectsArchiveHeading', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">
                /projects Archive Intro Paragraph
              </span>
              <textarea
                rows={2}
                value={pc.projectsArchiveDescription}
                onChange={(e) => updatePageContent('projectsArchiveDescription', e.target.value)}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface resize-none"
              />
            </label>
          </div>

          <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline pb-3">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary" />
                <h2 className="font-title text-base font-semibold uppercase text-on-surface">
                  Services Section (Home Preview &amp; /services Page)
                </h2>
              </div>
              <label className="inline-flex items-center gap-2 text-xs uppercase cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.showServicesOnHome}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, showServicesOnHome: e.target.checked })
                  }
                  className="accent-[#FF941A]"
                />
                <span>Show Services on Home Page</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Home Preview Eyebrow
                </span>
                <input
                  type="text"
                  value={pc.servicesHomeEyebrow}
                  onChange={(e) => updatePageContent('servicesHomeEyebrow', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Home Preview Heading
                </span>
                <input
                  type="text"
                  value={pc.servicesHomeHeading}
                  onChange={(e) => updatePageContent('servicesHomeHeading', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Home Preview Button
                </span>
                <input
                  type="text"
                  value={pc.servicesHomeCta}
                  onChange={(e) => updatePageContent('servicesHomeCta', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-outline">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  /services Page Eyebrow
                </span>
                <input
                  type="text"
                  value={pc.servicesPageEyebrow}
                  onChange={(e) => updatePageContent('servicesPageEyebrow', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  /services Page Heading (H1)
                </span>
                <input
                  type="text"
                  value={pc.servicesPageHeading}
                  onChange={(e) => updatePageContent('servicesPageHeading', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  /services Primary Button
                </span>
                <input
                  type="text"
                  value={pc.servicesPageCta}
                  onChange={(e) => updatePageContent('servicesPageCta', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">
                /services Page Intro Paragraph
              </span>
              <textarea
                rows={2}
                value={pc.servicesPageDescription}
                onChange={(e) => updatePageContent('servicesPageDescription', e.target.value)}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface resize-none"
              />
            </label>
          </div>
        </div>
      )}

      {/* TAB 4: CREDENTIALS & PROCESS */}
      {activeTab === 'credentials_process' && (
        <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline pb-3">
            <h2 className="font-title text-base font-semibold uppercase text-on-surface">
              Education, Skills &amp; Work Process Section Headings
            </h2>
            <label className="inline-flex items-center gap-2 text-xs uppercase cursor-pointer">
              <input
                type="checkbox"
                checked={settingsDraft.showProcessOnHome}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, showProcessOnHome: e.target.checked })
                }
                className="accent-[#FF941A]"
              />
              <span>Show Work Process on Home Page</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">
                Education Eyebrow
              </span>
              <input
                type="text"
                value={pc.educationEyebrow}
                onChange={(e) => updatePageContent('educationEyebrow', e.target.value)}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">
                Education Heading
              </span>
              <input
                type="text"
                value={pc.educationHeading}
                onChange={(e) => updatePageContent('educationHeading', e.target.value)}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">Skills Eyebrow</span>
              <input
                type="text"
                value={pc.skillsEyebrow}
                onChange={(e) => updatePageContent('skillsEyebrow', e.target.value)}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">Skills Heading</span>
              <input
                type="text"
                value={pc.skillsHeading}
                onChange={(e) => updatePageContent('skillsHeading', e.target.value)}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">
                Work Process Eyebrow
              </span>
              <input
                type="text"
                value={pc.processEyebrow}
                onChange={(e) => updatePageContent('processEyebrow', e.target.value)}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">
                Work Process Heading
              </span>
              <input
                type="text"
                value={pc.processHeading}
                onChange={(e) => updatePageContent('processHeading', e.target.value)}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-outline pt-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">
                Philosophy Card Label
              </span>
              <input
                type="text"
                value={pc.philosophyLabel}
                onChange={(e) => updatePageContent('philosophyLabel', e.target.value)}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
              />
            </label>
            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">
                Creative Philosophy Quote
              </span>
              <input
                type="text"
                value={profileDraft.philosophy}
                onChange={(e) => setProfileDraft({ ...profileDraft, philosophy: e.target.value })}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
              />
            </label>
          </div>
        </div>
      )}

      {/* TAB 5: CONTACT SECTION, /contact PAGE & LAPTOP MOCKUP */}
      {activeTab === 'contact' && (
        <div className="flex flex-col gap-6">
          <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-5">
            <h2 className="font-title text-base font-semibold uppercase text-on-surface border-b border-outline pb-3">
              Home Contact Section &amp; Showcase Mockup
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Home Contact Eyebrow
                </span>
                <input
                  type="text"
                  value={pc.contactHomeEyebrow}
                  onChange={(e) => updatePageContent('contactHomeEyebrow', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Home Contact Heading
                </span>
                <input
                  type="text"
                  value={pc.contactHomeHeading}
                  onChange={(e) => updatePageContent('contactHomeHeading', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">
                Home Contact Description
              </span>
              <textarea
                rows={2}
                value={pc.contactHomeDescription}
                onChange={(e) => updatePageContent('contactHomeDescription', e.target.value)}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface resize-none"
              />
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Primary Button Label
                </span>
                <input
                  type="text"
                  value={pc.contactHomeCta}
                  onChange={(e) => updatePageContent('contactHomeCta', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Secondary Brief Button Label
                </span>
                <input
                  type="text"
                  value={pc.contactHomeSecondaryCta}
                  onChange={(e) => updatePageContent('contactHomeSecondaryCta', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>

            {/* Laptop Mockup Image */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center border-t border-outline pt-4">
              <div className="md:col-span-4">
                <div className="aspect-video bg-surface border border-outline rounded-sm overflow-hidden">
                  <ResilientImage
                    src={profileDraft.laptopMockupImage}
                    alt={profileDraft.laptopMockupAlt}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="md:col-span-8 flex flex-col gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Contact Showcase Mockup Image URL
                  </span>
                  <input
                    type="text"
                    value={profileDraft.laptopMockupImage}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, laptopMockupImage: e.target.value })
                    }
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                  />
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    const picked = imageAssets.find((m) => m.id === e.target.value);
                    if (picked) {
                      setProfileDraft({ ...profileDraft, laptopMockupImage: picked.url });
                    }
                  }}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface max-w-sm"
                >
                  <option value="">Pick mockup image from Media Library...</option>
                  {imageAssets.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Contact Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-outline pt-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">Email</span>
                <input
                  type="email"
                  value={profileDraft.contact.email}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      contact: { ...profileDraft.contact, email: e.target.value },
                    })
                  }
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">Website</span>
                <input
                  type="text"
                  value={profileDraft.contact.website}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      contact: { ...profileDraft.contact, website: e.target.value },
                    })
                  }
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">Phone</span>
                <input
                  type="text"
                  value={profileDraft.contact.phone}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      contact: { ...profileDraft.contact, phone: e.target.value },
                    })
                  }
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">Location</span>
                <input
                  type="text"
                  value={profileDraft.contact.location}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      contact: { ...profileDraft.contact, location: e.target.value },
                    })
                  }
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>
          </div>

          <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold uppercase text-on-surface border-b border-outline pb-3">
              Dedicated /contact Page Headings
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  /contact Eyebrow
                </span>
                <input
                  type="text"
                  value={pc.contactPageEyebrow}
                  onChange={(e) => updatePageContent('contactPageEyebrow', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  /contact Heading (H1)
                </span>
                <input
                  type="text"
                  value={pc.contactPageHeading}
                  onChange={(e) => updatePageContent('contactPageHeading', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">
                /contact Intro Description
              </span>
              <textarea
                rows={2}
                value={pc.contactPageDescription}
                onChange={(e) => updatePageContent('contactPageDescription', e.target.value)}
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface resize-none"
              />
            </label>
          </div>
        </div>
      )}

      {/* TAB 6: HEADER NAV, FOOTER, PRIVACY & 404 */}
      {activeTab === 'header_footer_privacy' && (
        <div className="flex flex-col gap-6">
          <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-5">
            <h2 className="font-title text-base font-semibold uppercase text-on-surface border-b border-outline pb-3">
              Header Wordmark, Navbar Links &amp; Footer Copy
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Header Wordmark / Brand
                </span>
                <input
                  type="text"
                  value={settingsDraft.wordmark}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, wordmark: e.target.value })
                  }
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Top Right Status Badge
                </span>
                <input
                  type="text"
                  value={settingsDraft.availabilityLabel}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, availabilityLabel: e.target.value })
                  }
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Browser Tab Site Title
                </span>
                <input
                  type="text"
                  value={settingsDraft.siteTitle}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, siteTitle: e.target.value })
                  }
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-outline pt-4">
              <div className="flex items-center gap-3">
                <img
                  src={resolveStudioMediaUrl(
                    settingsDraft.logoUrl || '/assets/aistudio/Logo_Design_276212aa.jpg'
                  )}
                  alt="Brand Logo Preview"
                  className="w-12 h-12 rounded-sm border border-outline object-cover shrink-0"
                />
                <label className="flex-1 flex flex-col gap-1">
                  <span className="text-[11px] text-on-surface-variant uppercase">
                    Brand Logo Image URL
                  </span>
                  <input
                    type="text"
                    value={settingsDraft.logoUrl || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, logoUrl: e.target.value })
                    }
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                  />
                </label>
              </div>
              <div className="flex items-center gap-3">
                <img
                  src={resolveStudioMediaUrl(
                    settingsDraft.faviconUrl || '/assets/aistudio/Logo_Design_276212aa.jpg'
                  )}
                  alt="Favicon Preview"
                  className="w-12 h-12 rounded-sm border border-outline object-cover shrink-0"
                />
                <label className="flex-1 flex flex-col gap-1">
                  <span className="text-[11px] text-on-surface-variant uppercase">
                    Browser Favicon URL
                  </span>
                  <input
                    type="text"
                    value={settingsDraft.faviconUrl || ''}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, faviconUrl: e.target.value })
                    }
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 border-t border-outline pt-4">
              {(['home', 'about', 'projects', 'services', 'contact'] as const).map((key) => (
                <div key={key} className="flex flex-col gap-1.5">
                  <span className="text-[10px] text-on-surface-variant uppercase">
                    Nav Label ({key})
                  </span>
                  <input
                    type="text"
                    value={pc.navLabels[key]}
                    onChange={(e) =>
                      updatePageContent('navLabels', {
                        ...pc.navLabels,
                        [key]: e.target.value,
                      })
                    }
                    className="px-2.5 py-1.5 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                  />
                  {key !== 'home' && (
                    <label className="inline-flex items-center gap-1.5 text-[10px] text-on-surface-variant cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settingsDraft.navVisibility[key]}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            navVisibility: {
                              ...settingsDraft.navVisibility,
                              [key]: e.target.checked,
                            },
                          })
                        }
                        className="accent-[#FF941A]"
                      />
                      <span>Visible</span>
                    </label>
                  )}
                </div>
              ))}
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] text-on-surface-variant uppercase">
                Footer Description Line
              </span>
              <input
                type="text"
                value={settingsDraft.footerCopy}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, footerCopy: e.target.value })
                }
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
              />
            </label>
          </div>

          <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4">
            <h2 className="font-title text-base font-semibold uppercase text-on-surface border-b border-outline pb-3">
              Privacy Policy (/privacy) &amp; 404 Page
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Privacy Eyebrow
                </span>
                <input
                  type="text"
                  value={pc.privacyEyebrow}
                  onChange={(e) => updatePageContent('privacyEyebrow', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  Privacy Heading
                </span>
                <input
                  type="text"
                  value={pc.privacyHeading}
                  onChange={(e) => updatePageContent('privacyHeading', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>
            <textarea
              rows={2}
              value={pc.privacyParagraph1}
              onChange={(e) => updatePageContent('privacyParagraph1', e.target.value)}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface resize-none"
            />
            <textarea
              rows={2}
              value={pc.privacyParagraph2}
              onChange={(e) => updatePageContent('privacyParagraph2', e.target.value)}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface resize-none"
            />
            <textarea
              rows={2}
              value={pc.privacyParagraph3}
              onChange={(e) => updatePageContent('privacyParagraph3', e.target.value)}
              className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface resize-none"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-outline pt-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  404 Heading
                </span>
                <input
                  type="text"
                  value={pc.notFoundHeading}
                  onChange={(e) => updatePageContent('notFoundHeading', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase">
                  404 Message
                </span>
                <input
                  type="text"
                  value={pc.notFoundMessage}
                  onChange={(e) => updatePageContent('notFoundMessage', e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Save Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-surface-container border border-outline rounded-sm">
        <div className="flex items-center gap-2 text-xs text-on-surface-variant">
          <Check className="w-4 h-4 text-primary shrink-0" />
          <span>Changes publish immediately to Firestore and update all live public pages.</span>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-sm text-xs font-semibold uppercase tracking-[1.2px] cursor-pointer hover:bg-secondary disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Publishing...' : 'Save & Publish Live'}</span>
        </button>
      </div>
    </form>
  );
}
