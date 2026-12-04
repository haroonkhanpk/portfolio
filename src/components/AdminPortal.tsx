import { FormEvent, useEffect, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Activity,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  CloudUpload,
  Eye,
  EyeOff,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Tags,
  Trash2,
  UserCog,
  Users,
} from 'lucide-react';
import {
  ActivityLogEntry,
  CategoryItem,
  DesignerProfile,
  EducationItem,
  ExperienceItem,
  MediaAssetItem,
  ProcessStage,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  SkillItem,
  UserAccountRecord,
  UserAccountStatus,
  UserRole,
} from '../data/portfolioData';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { logAdminActivity, pushAllPortfolioCollections } from '../lib/firestoreSync';
import { navigate } from '../lib/router';
import { AdminProjectsWorkspace } from './admin/AdminProjectsWorkspace';
import {
  ActivityLogPanel,
  CategoriesManagerPanel,
  MediaLibraryPanel,
  ServicesManagerPanel,
  WebsiteSettingsPanel,
} from './admin/AdminSubPanels';
import { UsersRolesPanel } from './admin/UsersRolesPanel';
import { PageEditorPanel } from './admin/PageEditorPanel';

const OWNER_SUPER_ADMIN_EMAIL = 'haroonlegi@gmail.com';

export type AdminPage =
  | 'overview'
  | 'pages'
  | 'projects'
  | 'categories'
  | 'services'
  | 'profile'
  | 'credentials'
  | 'messages'
  | 'media'
  | 'settings'
  | 'activity'
  | 'users';

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  company?: string;
  budget?: string;
  discipline: string;
  timeline: string;
  message: string;
  status: 'new' | 'in_progress' | 'replied' | 'reviewed' | 'archived';
  read: boolean;
  adminNotes: string;
}

interface AdminPortalProps {
  user: User | null;
  profile: DesignerProfile;
  projects: ProjectItem[];
  categories: CategoryItem[];
  services: ServiceItem[];
  mediaAssets: MediaAssetItem[];
  settings: SiteSettings;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  processStages: ProcessStage[];
  syncedProjectsCount: number;
  initialSubPath?: string;
  onExitAdmin: () => void;
}

const ADMIN_GROUPS: Array<{
  group: string;
  superAdminOnly?: boolean;
  items: Array<{ id: AdminPage; path: string; label: string; icon: typeof LayoutDashboard }>;
}> = [
  {
    group: 'Overview',
    items: [
      { id: 'overview', path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'pages', path: '/admin/pages', label: 'Page Studio (All Pages)', icon: LayoutTemplate },
    ],
  },
  {
    group: 'Content',
    items: [
      { id: 'projects', path: '/admin/projects', label: 'Projects', icon: FolderKanban },
      { id: 'categories', path: '/admin/categories', label: 'Categories', icon: Tags },
      { id: 'services', path: '/admin/services', label: 'Services', icon: Briefcase },
      { id: 'profile', path: '/admin/about', label: 'Profile & About', icon: UserCog },
      { id: 'credentials', path: '/admin/credentials', label: 'Skills & Process', icon: Layers },
    ],
  },
  {
    group: 'Inbox & Assets',
    items: [
      { id: 'messages', path: '/admin/messages', label: 'Contact Messages', icon: Inbox },
      { id: 'media', path: '/admin/media', label: 'Media Library', icon: ImageIcon },
    ],
  },
  {
    group: 'Super Admin',
    superAdminOnly: true,
    items: [{ id: 'users', path: '/admin/users', label: 'Users & Admins', icon: Users }],
  },
  {
    group: 'Settings',
    items: [
      { id: 'settings', path: '/admin/settings', label: 'Website & SEO', icon: Settings },
      { id: 'activity', path: '/admin/activity', label: 'Activity Log', icon: Activity },
    ],
  },
];

function resolveAdminPage(subPath?: string): AdminPage {
  switch (subPath) {
    case 'pages':
      return 'pages';
    case 'projects':
      return 'projects';
    case 'categories':
      return 'categories';
    case 'services':
      return 'services';
    case 'about':
      return 'profile';
    case 'credentials':
      return 'credentials';
    case 'messages':
    case 'inquiries':
      return 'messages';
    case 'media':
      return 'media';
    case 'users':
      return 'users';
    case 'settings':
    case 'seo':
    case 'navigation':
      return 'settings';
    case 'activity':
      return 'activity';
    default:
      return 'overview';
  }
}

export function AdminPortal({
  user,
  profile,
  projects,
  categories,
  services,
  mediaAssets,
  settings,
  experience,
  education,
  skills,
  processStages,
  syncedProjectsCount,
  initialSubPath,
  onExitAdmin,
}: AdminPortalProps) {
  const [activePage, setActivePage] = useState<AdminPage>(() => resolveAdminPage(initialSubPath));

  useEffect(() => {
    setActivePage(resolveAdminPage(initialSubPath));
  }, [initialSubPath]);

  // Auth form state
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState(profile.contact.email || 'haroonlegi@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState('Haroon Khan');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  // Status feedback
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [syncingAll, setSyncingAll] = useState(false);

  // Inquiries & Activity state
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [inquiriesError, setInquiriesError] = useState('');
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(null);
  const [inquiryFilter, setInquiryFilter] = useState<string>('all');
  const [inquirySearch, setInquirySearch] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [confirmDeleteInqId, setConfirmDeleteInqId] = useState<string | null>(null);

  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);

  // DB Role-Based Access Control (RBAC) state
  const [currentAccount, setCurrentAccount] = useState<UserAccountRecord | null>(null);
  const [roleLoading, setRoleLoading] = useState<boolean>(false);
  const [usersList, setUsersList] = useState<UserAccountRecord[]>([]);

  // Profile & Experience state
  const [profName, setProfName] = useState(profile.name);
  const [profTitle, setProfTitle] = useState(profile.fullTitle);
  const [profGreeting, setProfGreeting] = useState(profile.greeting);
  const [profBio, setProfBio] = useState(profile.bio);
  const [profStory, setProfStory] = useState(profile.story);
  const [profStatement, setProfStatement] = useState(profile.statement);
  const [profPhilosophy, setProfPhilosophy] = useState(profile.philosophy);
  const [profPortraitUrl, setProfPortraitUrl] = useState(profile.portraitImage);
  const [profEmail, setProfEmail] = useState(profile.contact.email);
  const [profWebsite, setProfWebsite] = useState(profile.contact.website);
  const [profPhone, setProfPhone] = useState(profile.contact.phone);
  const [profLocation, setProfLocation] = useState(profile.contact.location);
  const [profStats, setProfStats] = useState(profile.stats);
  const [expItems, setExpItems] = useState<ExperienceItem[]>(experience);
  const [newExpRole, setNewExpRole] = useState('');
  const [newExpOrg, setNewExpOrg] = useState('');
  const [newExpPeriod, setNewExpPeriod] = useState('2025 — Present');
  const [newExpDesc, setNewExpDesc] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Credentials editor state
  const [eduItems, setEduItems] = useState<EducationItem[]>(education);
  const [newEduDegree, setNewEduDegree] = useState('');
  const [newEduInst, setNewEduInst] = useState('');
  const [newEduYear, setNewEduYear] = useState('2025');
  const [newEduFocus, setNewEduFocus] = useState('');

  const [skillItems, setSkillItems] = useState<SkillItem[]>(skills);
  const [newSkillLabel, setNewSkillLabel] = useState('');
  const [newSkillProf, setNewSkillProf] = useState('Expert · Daily Workflow');
  const [newSkillSummary, setNewSkillSummary] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState(categories[0]?.name || 'Social Media Post');

  const [processItems, setProcessItems] = useState<ProcessStage[]>(processStages);
  const [savingCredentials, setSavingCredentials] = useState(false);

  useEffect(() => {
    setProfName(profile.name);
    setProfTitle(profile.fullTitle);
    setProfGreeting(profile.greeting);
    setProfBio(profile.bio);
    setProfStory(profile.story);
    setProfStatement(profile.statement);
    setProfPhilosophy(profile.philosophy);
    setProfPortraitUrl(profile.portraitImage);
    setProfEmail(profile.contact.email);
    setProfWebsite(profile.contact.website);
    setProfPhone(profile.contact.phone);
    setProfLocation(profile.contact.location);
    setProfStats(profile.stats);
  }, [profile]);

  useEffect(() => setExpItems(experience), [experience]);
  useEffect(() => setEduItems(education), [education]);
  useEffect(() => setSkillItems(skills), [skills]);
  useEffect(() => setProcessItems(processStages), [processStages]);

  // Subscribe to current signed-in user's DB role record
  useEffect(() => {
    if (!user) {
      setCurrentAccount(null);
      setRoleLoading(false);
      setUsersList([]);
      return;
    }

    setRoleLoading(true);
    const userEmail = (user.email ?? '').toLowerCase();
    const isOwner = userEmail === OWNER_SUPER_ADMIN_EMAIL;
    const userRef = doc(db, 'users', user.uid);

    const unsubUser = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const dbRole: UserRole =
            data.role === 'super_admin' || data.role === 'admin' ? data.role : 'user';
          const dbStatus: UserAccountStatus = data.status === 'suspended' ? 'suspended' : 'active';
          setCurrentAccount({
            uid: String(data.uid ?? user.uid),
            email: String(data.email ?? user.email ?? ''),
            displayName: String(data.displayName ?? user.displayName ?? 'Studio Member'),
            role: isOwner ? 'super_admin' : dbRole,
            status: isOwner ? 'active' : dbStatus,
            notes: data.notes ? String(data.notes) : '',
          });
          setRoleLoading(false);

          if (isOwner && (data.role !== 'super_admin' || data.status !== 'active')) {
            void updateDoc(userRef, {
              role: 'super_admin',
              status: 'active',
              updatedAt: serverTimestamp(),
            }).catch(() => {});
          }
        } else {
          const initialRole: UserRole = isOwner ? 'super_admin' : 'user';
          const fallbackRecord: UserAccountRecord = {
            uid: user.uid,
            email: userEmail || user.email || '',
            displayName: user.displayName || (isOwner ? 'Haroon Khan' : 'Registered User'),
            role: initialRole,
            status: 'active',
            notes: isOwner ? 'Primary Owner' : 'Self-registered account',
          };
          setCurrentAccount(fallbackRecord);
          setRoleLoading(false);

          void setDoc(userRef, {
            uid: user.uid,
            email: fallbackRecord.email,
            displayName: fallbackRecord.displayName,
            role: initialRole,
            status: 'active',
            notes: fallbackRecord.notes,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
      },
      () => {
        setCurrentAccount({
          uid: user.uid,
          email: user.email ?? '',
          displayName: user.displayName ?? 'User',
          role: isOwner ? 'super_admin' : 'user',
          status: 'active',
        });
        setRoleLoading(false);
      }
    );

    return () => unsubUser();
  }, [user]);

  const isOwnerEmail = Boolean(user && (user.email ?? '').toLowerCase() === OWNER_SUPER_ADMIN_EMAIL);
  const resolvedRole: UserRole = currentAccount?.role ?? (isOwnerEmail ? 'super_admin' : 'user');
  const resolvedStatus: UserAccountStatus = currentAccount?.status ?? 'active';
  const hasAdminAccess =
    Boolean(user) &&
    resolvedStatus === 'active' &&
    (resolvedRole === 'super_admin' || resolvedRole === 'admin');
  const isSuperAdmin = Boolean(user) && resolvedStatus === 'active' && resolvedRole === 'super_admin';

  // Subscribe to protected collections ONLY when DB role grants Admin/Super Admin access
  useEffect(() => {
    if (!user || !hasAdminAccess) {
      setInquiries([]);
      setActivityLogs([]);
      setUsersList([]);
      return;
    }

    const qInq = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
    const unsubInq = onSnapshot(
      qInq,
      (snapshot) => {
        setInquiriesError('');
        const rows: InquiryRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name ?? ''),
            email: String(data.email ?? ''),
            company: data.company ? String(data.company) : '',
            budget: data.budget ? String(data.budget) : '',
            discipline: String(data.discipline ?? ''),
            timeline: String(data.timeline ?? ''),
            message: String(data.message ?? ''),
            status:
              data.status === 'in_progress' ||
              data.status === 'replied' ||
              data.status === 'reviewed' ||
              data.status === 'archived'
                ? data.status
                : 'new',
            read: Boolean(data.read),
            adminNotes: String(data.adminNotes ?? ''),
          };
        });
        setInquiries(rows);
      },
      (err) => setInquiriesError(err.message)
    );

    const qLogs = query(collection(db, 'activity_logs'), orderBy('createdAt', 'desc'), limit(40));
    const unsubLogs = onSnapshot(
      qLogs,
      (snap) => {
        setActivityLogs(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              actorEmail: String(data.actorEmail ?? ''),
              action: String(data.action ?? ''),
              entityType: String(data.entityType ?? ''),
              entityTitle: String(data.entityTitle ?? ''),
              createdAtLabel: String(data.createdAtLabel ?? ''),
            };
          })
        );
      },
      () => {}
    );

    let unsubUsers = () => {};
    if (isSuperAdmin) {
      const qUsers = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
      unsubUsers = onSnapshot(
        qUsers,
        (snap) => {
          setUsersList(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                uid: String(data.uid ?? d.id),
                email: String(data.email ?? ''),
                displayName: String(data.displayName ?? ''),
                role:
                  data.role === 'super_admin' || data.role === 'admin' ? data.role : 'user',
                status: data.status === 'suspended' ? 'suspended' : 'active',
                notes: data.notes ? String(data.notes) : '',
                createdBy: data.createdBy ? String(data.createdBy) : '',
              };
            })
          );
        },
        () => {}
      );
    }

    return () => {
      unsubInq();
      unsubLogs();
      unsubUsers();
    };
  }, [user, hasAdminAccess, isSuperAdmin]);

  const selectedInquiry = inquiries.find((i) => i.id === selectedInquiryId) ?? inquiries[0] ?? null;

  useEffect(() => {
    if (selectedInquiry) {
      setNoteDraft(selectedInquiry.adminNotes || '');
    }
  }, [selectedInquiry?.id]);

  const handleAuthSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError('');
    setAuthNotice('');

    if (authMode === 'reset') {
      if (!email.trim()) {
        setAuthError('Please enter your account email address.');
        return;
      }
      setAuthLoading(true);
      try {
        await sendPasswordResetEmail(auth, email.trim());
        setAuthNotice(`Password reset email sent to ${email.trim()}.`);
        setAuthMode('login');
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Unable to send reset email.');
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (!email.trim() || !password.trim()) {
      setAuthError('Please enter both email and password.');
      return;
    }

    setAuthLoading(true);
    try {
      let activeUser: User;
      if (authMode === 'login') {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        activeUser = cred.user;
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        activeUser = cred.user;
        const regEmail = (cred.user.email ?? email.trim()).toLowerCase();
        const assignedRole: UserRole =
          regEmail === OWNER_SUPER_ADMIN_EMAIL ? 'super_admin' : 'user';
        try {
          await setDoc(doc(db, 'users', cred.user.uid), {
            uid: cred.user.uid,
            email: regEmail,
            displayName: displayName.trim() || 'Studio Member',
            role: assignedRole,
            status: 'active',
            notes: assignedRole === 'super_admin' ? 'Primary Owner' : 'Self-registered',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${cred.user.uid}`);
        }
      }
      setPassword('');
      await logAdminActivity(activeUser.email ?? 'user', 'Signed In', 'auth', 'Studio CMS');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      if (msg.includes('auth/operation-not-allowed')) {
        setAuthError(
          'Email/Password sign-in is disabled in Firebase Console. Enable it under Authentication > Sign-in method.'
        );
      } else if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
        setAuthError('Invalid email or password. Use Create Account or Forgot Password.');
      } else {
        setAuthError(msg);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePushAllCollections = async () => {
    if (!user) return;
    setSyncingAll(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const summary = await pushAllPortfolioCollections(user, projects);
      await logAdminActivity(
        user.email ?? 'admin',
        'Full DB Sync',
        'collections',
        `${summary.projectsCount} projects, ${summary.servicesCount} services`
      );
      setStatusMsg(
        `Synced Firestore collections: ${summary.projectsCount} projects, ${summary.categoriesCount} categories, ${summary.servicesCount} services, ${summary.mediaCount} media assets, and ${summary.metaDocsCount} meta records.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to push collections.');
    } finally {
      setSyncingAll(false);
    }
  };

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    setErrorMsg('');
    setStatusMsg('');

    try {
      await setDoc(doc(db, 'portfolio_meta', 'about'), {
        id: 'about',
        profile: {
          name: profName.trim(),
          displayName: profName.trim().toUpperCase(),
          fullTitle: profTitle.trim(),
          greeting: profGreeting.trim(),
          bio: profBio.trim(),
          story: profStory.trim(),
          statement: profStatement.trim(),
          philosophy: profPhilosophy.trim(),
          portraitUrl: profPortraitUrl.trim(),
          portraitAlt: profile.portraitAlt,
          laptopMockupUrl: profile.laptopMockupImage,
          laptopMockupAlt: profile.laptopMockupAlt,
          heroBackgroundGallery: profile.heroBackgroundGallery,
          stats: profStats,
          contact: {
            email: profEmail.trim(),
            website: profWebsite.trim(),
            phone: profPhone.trim(),
            location: profLocation.trim(),
          },
        },
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'portfolio_meta', 'experience'), {
        id: 'experience',
        items: expItems,
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(user.email ?? 'admin', 'Updated Profile & Experience', 'about', profName);
      setStatusMsg('Profile, Story & Experience updated in Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveCredentials = async () => {
    if (!user) return;
    setSavingCredentials(true);
    setErrorMsg('');
    setStatusMsg('');

    try {
      await setDoc(doc(db, 'portfolio_meta', 'education'), {
        id: 'education',
        items: eduItems,
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'portfolio_meta', 'skills'), {
        id: 'skills',
        items: skillItems,
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'portfolio_meta', 'process'), {
        id: 'process',
        items: processItems,
        ownerId: user.uid,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(user.email ?? 'admin', 'Updated Skills & Process', 'credentials', 'CMS');
      setStatusMsg('Education, Skills & Process collections updated in Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save credentials.');
    } finally {
      setSavingCredentials(false);
    }
  };

  const handleUpdateInquiry = async (
    inquiryId: string,
    patch: Partial<Pick<InquiryRecord, 'status' | 'read' | 'adminNotes'>>
  ) => {
    try {
      await updateDoc(doc(db, 'inquiries', inquiryId), patch);
      if (user) {
        await logAdminActivity(
          user.email ?? 'admin',
          'Updated Inquiry',
          'inquiry',
          inquiryId
        );
      }
      setStatusMsg('Inquiry record updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update inquiry.');
    }
  };

  const handleDeleteInquiry = async (inquiryId: string) => {
    try {
      await deleteDoc(doc(db, 'inquiries', inquiryId));
      setConfirmDeleteInqId(null);
      if (selectedInquiryId === inquiryId) setSelectedInquiryId(null);
      setStatusMsg('Inquiry deleted.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete inquiry.');
    }
  };

  const switchTab = (tab: AdminPage, path: string) => {
    setActivePage(tab);
    setStatusMsg('');
    setErrorMsg('');
    navigate(path, { replace: true });
  };

  // Unauthenticated View -> /admin/login
  if (!user) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex flex-col">
        <header className="w-full border-b border-outline bg-surface-container px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={settings.logoUrl || '/assets/aistudio/Logo_Design_276212aa.jpg'}
              alt={settings.wordmark || profile.displayName}
              className="w-8 h-8 rounded-sm border border-outline object-cover shrink-0"
            />
            <span className="font-display text-xl tracking-wider uppercase text-on-surface">
              STUDIO CMS · {settings.wordmark || profile.displayName}
            </span>
          </div>
          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex items-center gap-2 px-4 py-2 border border-outline bg-surface text-on-surface rounded-sm text-xs font-semibold tracking-[1px] uppercase cursor-pointer hover:border-primary hover:text-primary"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 md:p-8">
          <div className="w-full max-w-md bg-surface-container border border-outline rounded-sm p-8 flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <span className="font-body text-[11px] font-semibold tracking-[1.2px] text-primary uppercase">
                Protected Admin Area · haroon-khan-91fd0
              </span>
              <h1 className="font-display text-3xl uppercase text-on-surface">
                {authMode === 'reset' ? 'Reset Password' : 'Studio Admin Access'}
              </h1>
              <p className="font-body text-xs leading-relaxed text-on-surface-variant">
                Sign in with Email &amp; Password. Only accounts with an active{' '}
                <strong className="text-on-surface">super_admin</strong> or{' '}
                <strong className="text-on-surface">admin</strong> role in Firestore can enter Studio CMS.
              </p>
            </div>

            <div className="flex items-center gap-2 border-b border-outline pb-4">
              {(['login', 'register', 'reset'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setAuthMode(mode);
                    setAuthError('');
                    setAuthNotice('');
                  }}
                  className={`flex-1 py-2 text-[11px] font-semibold tracking-[0.8px] uppercase rounded-sm border cursor-pointer ${
                    authMode === mode
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface-variant border-outline hover:text-on-surface'
                  }`}
                >
                  {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Register' : 'Forgot'}
                </button>
              ))}
            </div>

            {authNotice && (
              <div className="p-3 border border-primary bg-surface text-primary text-xs rounded-sm">
                {authNotice}
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="p-3 border border-error bg-surface text-error text-xs rounded-sm break-words"
              >
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
              {authMode === 'register' && (
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Display Name
                  </span>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="px-3 py-2.5 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Email Address
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="px-3 py-2.5 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              {authMode !== 'reset' && (
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Password
                  </span>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3 pr-10 py-2.5 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-2.5 text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-primary text-on-primary py-3 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase cursor-pointer hover:bg-secondary disabled:opacity-60"
              >
                {authLoading
                  ? 'Please Wait...'
                  : authMode === 'login'
                  ? 'Sign In to Studio CMS'
                  : authMode === 'register'
                  ? 'Register Account (Standard User)'
                  : 'Send Password Reset Email'}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  // Role Verification Loading Gate
  if (roleLoading) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface-container border border-outline rounded-sm p-8 flex flex-col items-center text-center gap-3">
          <ShieldCheck className="w-8 h-8 text-primary animate-pulse" />
          <h1 className="font-display text-2xl uppercase text-on-surface">
            Verifying Database Role...
          </h1>
          <p className="text-xs text-on-surface-variant">
            Checking permissions in Firestore for <strong className="text-on-surface">{user.email}</strong>.
          </p>
        </div>
      </div>
    );
  }

  // Strictly Block Non-Admin / Suspended Users
  if (!hasAdminAccess) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex flex-col">
        <header className="w-full border-b border-outline bg-surface-container px-6 py-4 flex items-center justify-between">
          <span className="font-display text-xl tracking-wider uppercase text-on-surface">
            STUDIO CMS · ACCESS RESTRICTED
          </span>
          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex items-center gap-2 px-4 py-2 border border-outline bg-surface text-on-surface rounded-sm text-xs font-semibold tracking-[1px] uppercase cursor-pointer hover:border-primary hover:text-primary"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-surface-container border border-error/60 rounded-sm p-8 flex flex-col gap-5">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-8 h-8 text-error shrink-0" />
              <div>
                <span className="text-[11px] font-semibold tracking-[1.2px] text-error uppercase">
                  Access Denied · DB Role Gate
                </span>
                <h1 className="font-display text-3xl uppercase text-on-surface mt-1">
                  Admin Role Required
                </h1>
              </div>
            </div>

            <div className="p-4 bg-surface border border-outline rounded-sm text-xs flex flex-col gap-1.5">
              <p className="text-on-surface-variant">
                Signed-in Email: <strong className="text-on-surface">{user.email}</strong>
              </p>
              <p className="text-on-surface-variant">
                Database Role:{' '}
                <strong className="text-primary uppercase">{resolvedRole}</strong> · Status:{' '}
                <strong className="text-error uppercase">{resolvedStatus}</strong>
              </p>
            </div>

            <p className="text-xs leading-relaxed text-on-surface-variant">
              Only accounts with an active <strong className="text-on-surface">super_admin</strong>{' '}
              or <strong className="text-on-surface">admin</strong> role in Firestore can access
              this dashboard. Please ask your Super Admin to assign your role under{' '}
              <strong className="text-on-surface">Users &amp; Admins</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onExitAdmin}
                className="flex-1 px-4 py-3 border border-outline bg-surface text-on-surface rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer hover:border-primary"
              >
                Back to Public Site
              </button>
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-4 py-3 rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer hover:bg-secondary"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const publishedCount = projects.filter((p) => (p.status ?? 'published') === 'published').length;
  const draftCount = projects.filter((p) => p.status === 'draft').length;
  const unreadInquiries = inquiries.filter((i) => !i.read || i.status === 'new').length;

  const filteredInquiries = inquiries.filter((inq) => {
    const matchFilter = inquiryFilter === 'all' || inq.status === inquiryFilter;
    const matchSearch =
      !inquirySearch.trim() ||
      inq.name.toLowerCase().includes(inquirySearch.toLowerCase()) ||
      inq.email.toLowerCase().includes(inquirySearch.toLowerCase()) ||
      inq.discipline.toLowerCase().includes(inquirySearch.toLowerCase());
    return matchFilter && matchSearch;
  });

  const visibleAdminGroups = ADMIN_GROUPS.filter(
    (grp) => !grp.superAdminOnly || isSuperAdmin
  );

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col lg:flex-row">
      {/* Structured Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-outline bg-surface-container flex flex-col justify-between">
        <div className="p-6 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5 border-b border-outline pb-4">
            <div className="flex items-center gap-2.5">
              <img
                src={settings.logoUrl || '/assets/aistudio/Logo_Design_276212aa.jpg'}
                alt={settings.wordmark || profile.displayName}
                className="w-9 h-9 rounded-sm border border-outline object-cover shrink-0"
              />
              <div className="min-w-0 flex flex-col">
                <span className="font-body text-[10px] font-semibold tracking-[1.2px] text-primary uppercase">
                  Studio Admin CMS
                </span>
                <span className="font-display text-xl tracking-wider text-on-surface uppercase truncate">
                  {settings.wordmark || profile.displayName}
                </span>
              </div>
            </div>
            <span className="font-body text-xs text-on-surface-variant truncate">{user.email}</span>
            <div className="pt-1">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[10px] font-semibold tracking-[1px] uppercase border ${
                  isSuperAdmin
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface text-primary border-primary/50'
                }`}
              >
                {isSuperAdmin ? (
                  <ShieldCheck className="w-3 h-3" />
                ) : (
                  <Shield className="w-3 h-3" />
                )}
                <span>{isSuperAdmin ? 'super_admin' : 'admin'}</span>
              </span>
            </div>
          </div>

          <nav aria-label="Admin Navigation" className="flex lg:flex-col gap-4 overflow-x-auto">
            {visibleAdminGroups.map((grp) => (
              <div key={grp.group} className="flex lg:flex-col gap-1 shrink-0">
                <span className="hidden lg:block px-3 text-[10px] font-semibold tracking-[1.2px] text-on-surface-variant/70 uppercase mb-1">
                  {grp.group}
                </span>
                {grp.items.map((tab) => {
                  const Icon = tab.icon;
                  const active = activePage === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => switchTab(tab.id, tab.path)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-sm text-xs font-semibold tracking-[0.8px] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface-variant hover:bg-surface hover:text-on-surface'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{tab.label}</span>
                      {tab.id === 'messages' && unreadInquiries > 0 && (
                        <span className="ml-auto tabular-nums text-[11px] opacity-90">
                          ({unreadInquiries})
                        </span>
                      )}
                      {tab.id === 'users' && usersList.length > 0 && (
                        <span className="ml-auto tabular-nums text-[11px] opacity-90">
                          ({usersList.length})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="p-6 border-t border-outline flex lg:flex-col gap-3">
          <button
            type="button"
            onClick={onExitAdmin}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-outline bg-surface text-on-surface rounded-sm text-xs font-semibold tracking-[1px] uppercase cursor-pointer hover:border-primary hover:text-primary"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Public Site</span>
          </button>

          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-outline bg-surface text-on-surface-variant rounded-sm text-xs font-semibold tracking-[1px] uppercase cursor-pointer hover:border-error hover:text-error"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Canvas */}
      <main className="flex-1 min-w-0 p-6 md:p-10 flex flex-col gap-8">
        {statusMsg && (
          <div className="p-4 border border-primary bg-surface-container rounded-sm text-xs text-on-surface flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>{statusMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div
            role="alert"
            className="p-4 border border-error bg-surface-container rounded-sm text-xs text-error break-words"
          >
            {errorMsg}
          </div>
        )}

        {/* 1. OVERVIEW */}
        {activePage === 'overview' && (
          <div className="flex flex-col gap-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline pb-4">
              <div className="flex flex-col gap-1">
                <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                  Dashboard · haroon-khan-91fd0
                </span>
                <h1 className="font-display text-4xl uppercase text-on-surface">
                  Studio Overview &amp; Sync
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => switchTab('pages', '/admin/pages')}
                  className="inline-flex items-center gap-2 border border-primary bg-surface-container text-primary px-4 py-3 rounded-sm font-body text-xs font-semibold tracking-[1px] uppercase cursor-pointer hover:bg-primary hover:text-on-primary transition-colors"
                >
                  <LayoutTemplate className="w-4 h-4" />
                  <span>Edit Every Page (Hero → Privacy)</span>
                </button>

                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => switchTab('users', '/admin/users')}
                    className="inline-flex items-center gap-2 border border-outline bg-surface-container text-on-surface px-4 py-3 rounded-sm font-body text-xs font-semibold tracking-[1px] uppercase cursor-pointer hover:border-primary hover:text-primary transition-colors"
                  >
                    <Users className="w-4 h-4" />
                    <span>Manage Users &amp; Admins</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handlePushAllCollections}
                  disabled={syncingAll}
                  className="inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-3 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase cursor-pointer hover:bg-secondary disabled:opacity-60"
                >
                  <CloudUpload className="w-4 h-4" />
                  <span>{syncingAll ? 'Syncing DB...' : 'Push All Collections to DB'}</span>
                </button>
              </div>
            </div>

            <dl className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="p-5 bg-surface-container border border-outline rounded-sm">
                <dt className="text-[11px] text-on-surface-variant uppercase tracking-[1.2px]">
                  Published Projects
                </dt>
                <dd className="font-display text-4xl text-primary tabular-nums mt-2">
                  {publishedCount}
                </dd>
              </div>
              <div className="p-5 bg-surface-container border border-outline rounded-sm">
                <dt className="text-[11px] text-on-surface-variant uppercase tracking-[1.2px]">
                  Draft Projects
                </dt>
                <dd className="font-display text-4xl text-on-surface tabular-nums mt-2">
                  {draftCount}
                </dd>
              </div>
              <div className="p-5 bg-surface-container border border-outline rounded-sm">
                <dt className="text-[11px] text-on-surface-variant uppercase tracking-[1.2px]">
                  Services Active
                </dt>
                <dd className="font-display text-4xl text-on-surface tabular-nums mt-2">
                  {services.length}
                </dd>
              </div>
              <div className="p-5 bg-surface-container border border-outline rounded-sm">
                <dt className="text-[11px] text-on-surface-variant uppercase tracking-[1.2px]">
                  Unread Inquiries
                </dt>
                <dd className="font-display text-4xl text-primary tabular-nums mt-2">
                  {unreadInquiries}
                </dd>
              </div>
              <div className="p-5 bg-surface-container border border-outline rounded-sm">
                <dt className="text-[11px] text-on-surface-variant uppercase tracking-[1.2px]">
                  Media Assets
                </dt>
                <dd className="font-display text-4xl text-on-surface tabular-nums mt-2">
                  {mediaAssets.length}
                </dd>
              </div>
            </dl>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-outline pb-3">
                  <h2 className="font-title text-sm font-semibold uppercase text-on-surface">
                    Recent Portfolio Works ({syncedProjectsCount} synced)
                  </h2>
                  <button
                    type="button"
                    onClick={() => switchTab('projects', '/admin/projects')}
                    className="text-xs text-primary uppercase hover:underline cursor-pointer"
                  >
                    Manage All →
                  </button>
                </div>
                <div className="divide-y divide-outline">
                  {projects.slice(0, 5).map((p) => (
                    <div key={p.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="text-on-surface font-medium truncate">{p.title}</p>
                        <p className="text-on-surface-variant">
                          {p.category} · {p.status ?? 'published'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => switchTab('projects', '/admin/projects')}
                        className="px-2.5 py-1 border border-outline rounded-sm text-on-surface-variant hover:border-primary hover:text-primary cursor-pointer"
                      >
                        Manage
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-outline pb-3">
                  <h2 className="font-title text-sm font-semibold uppercase text-on-surface">
                    Latest Client Messages
                  </h2>
                  <button
                    type="button"
                    onClick={() => switchTab('messages', '/admin/messages')}
                    className="text-xs text-primary uppercase hover:underline cursor-pointer"
                  >
                    Open Inbox →
                  </button>
                </div>
                {inquiries.length === 0 ? (
                  <p className="text-xs text-on-surface-variant">No client inquiries yet.</p>
                ) : (
                  <div className="divide-y divide-outline">
                    {inquiries.slice(0, 5).map((inq) => (
                      <button
                        key={inq.id}
                        type="button"
                        onClick={() => {
                          setSelectedInquiryId(inq.id);
                          switchTab('messages', '/admin/messages');
                        }}
                        className="w-full py-3 text-left flex items-center justify-between gap-3 text-xs hover:text-primary cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-on-surface font-medium truncate">
                            {inq.name} · {inq.discipline}
                          </p>
                          <p className="text-on-surface-variant truncate">{inq.message}</p>
                        </div>
                        <span className="text-[11px] uppercase text-primary shrink-0">
                          {inq.status}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 1B. PAGE STUDIO (ALL WEBSITE PAGES) */}
        {activePage === 'pages' && (
          <PageEditorPanel
            user={user}
            profile={profile}
            settings={settings}
            mediaAssets={mediaAssets}
            onExitAdmin={onExitAdmin}
            onStatus={(m) => {
              setErrorMsg('');
              setStatusMsg(m);
            }}
            onError={(m) => {
              setStatusMsg('');
              setErrorMsg(m);
            }}
          />
        )}

        {/* 2. PROJECTS MANAGEMENT */}
        {activePage === 'projects' && (
          <AdminProjectsWorkspace
            user={user}
            projects={projects}
            categories={categories}
            mediaAssets={mediaAssets}
            onExitAdmin={onExitAdmin}
            onStatus={(m) => {
              setErrorMsg('');
              setStatusMsg(m);
            }}
            onError={(m) => {
              setStatusMsg('');
              setErrorMsg(m);
            }}
          />
        )}

        {/* 3. CATEGORIES */}
        {activePage === 'categories' && (
          <CategoriesManagerPanel
            user={user}
            categories={categories}
            projects={projects}
            onStatus={(m) => {
              setErrorMsg('');
              setStatusMsg(m);
            }}
            onError={(m) => {
              setStatusMsg('');
              setErrorMsg(m);
            }}
          />
        )}

        {/* 4. SERVICES */}
        {activePage === 'services' && (
          <ServicesManagerPanel
            user={user}
            services={services}
            onStatus={(m) => {
              setErrorMsg('');
              setStatusMsg(m);
            }}
            onError={(m) => {
              setStatusMsg('');
              setErrorMsg(m);
            }}
          />
        )}

        {/* 5. PROFILE, STORY & EXPERIENCE (/admin/about) */}
        {activePage === 'profile' && (
          <form onSubmit={handleSaveProfile} className="flex flex-col gap-6">
            <div className="flex flex-col gap-1 border-b border-outline pb-4">
              <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                Collection · /portfolio_meta/about &amp; experience
              </span>
              <h1 className="font-display text-4xl uppercase text-on-surface">
                Profile, About Story &amp; Experience
              </h1>
            </div>

            <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Designer Name
                  </span>
                  <input
                    type="text"
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Role / Title
                  </span>
                  <input
                    type="text"
                    value={profTitle}
                    onChange={(e) => setProfTitle(e.target.value)}
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  About Section Statement
                </span>
                <input
                  type="text"
                  value={profStatement}
                  onChange={(e) => setProfStatement(e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Hero Introduction Bio
                </span>
                <textarea
                  rows={2}
                  value={profBio}
                  onChange={(e) => setProfBio(e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface resize-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Extended My Story (/about Page)
                </span>
                <textarea
                  rows={3}
                  value={profStory}
                  onChange={(e) => setProfStory(e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface resize-none"
                />
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Portrait Image URL
                  </span>
                  <input
                    type="text"
                    value={profPortraitUrl}
                    onChange={(e) => setProfPortraitUrl(e.target.value)}
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Creative Philosophy Quote
                  </span>
                  <input
                    type="text"
                    value={profPhilosophy}
                    onChange={(e) => setProfPhilosophy(e.target.value)}
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-outline pt-4">
                {profStats.map((stat, idx) => (
                  <div key={stat.label} className="p-3 bg-surface border border-outline rounded-sm flex flex-col gap-2">
                    <input
                      type="text"
                      value={stat.value}
                      onChange={(e) => {
                        const next = [...profStats];
                        next[idx] = { ...stat, value: e.target.value };
                        setProfStats(next);
                      }}
                      className="px-2 py-1 bg-surface-container border border-outline rounded-sm font-display text-2xl text-primary"
                    />
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => {
                        const next = [...profStats];
                        next[idx] = { ...stat, label: e.target.value };
                        setProfStats(next);
                      }}
                      className="px-2 py-1 bg-surface-container border border-outline rounded-sm text-xs text-on-surface"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 border-t border-outline pt-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Public Email
                  </span>
                  <input
                    type="email"
                    value={profEmail}
                    onChange={(e) => setProfEmail(e.target.value)}
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Website
                  </span>
                  <input
                    type="text"
                    value={profWebsite}
                    onChange={(e) => setProfWebsite(e.target.value)}
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Phone
                  </span>
                  <input
                    type="text"
                    value={profPhone}
                    onChange={(e) => setProfPhone(e.target.value)}
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Location
                  </span>
                  <input
                    type="text"
                    value={profLocation}
                    onChange={(e) => setProfLocation(e.target.value)}
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                  />
                </label>
              </div>
            </div>

            {/* Experience Timeline Editor */}
            <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4">
              <h2 className="font-title text-base font-semibold uppercase text-on-surface">
                Experience Timeline Entries
              </h2>
              <div className="divide-y divide-outline">
                {expItems.map((exp, idx) => (
                  <div key={exp.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-on-surface">
                        {exp.role} · <span className="text-primary">{exp.period}</span>
                      </p>
                      <p className="text-xs text-on-surface-variant">{exp.organization}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpItems(expItems.filter((_, i) => i !== idx))}
                      className="p-1.5 border border-outline rounded-sm text-on-surface-variant hover:text-error cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-outline">
                <input
                  type="text"
                  value={newExpRole}
                  onChange={(e) => setNewExpRole(e.target.value)}
                  placeholder="Role Title"
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                />
                <input
                  type="text"
                  value={newExpOrg}
                  onChange={(e) => setNewExpOrg(e.target.value)}
                  placeholder="Studio / Client"
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newExpPeriod}
                    onChange={(e) => setNewExpPeriod(e.target.value)}
                    placeholder="2024 — Present"
                    className="flex-1 px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newExpRole.trim() || !newExpOrg.trim()) return;
                      setExpItems([
                        {
                          id: `exp-${Date.now()}`,
                          role: newExpRole.trim(),
                          organization: newExpOrg.trim(),
                          period: newExpPeriod.trim(),
                          description: newExpDesc.trim() || 'Commercial design and motion execution.',
                        },
                        ...expItems,
                      ]);
                      setNewExpRole('');
                      setNewExpOrg('');
                      setNewExpDesc('');
                    }}
                    className="px-4 py-2 border border-primary text-primary text-xs uppercase rounded-sm cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={newExpDesc}
                onChange={(e) => setNewExpDesc(e.target.value)}
                placeholder="Role highlights (optional)"
                className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
              />

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="bg-primary text-on-primary px-6 py-3 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase cursor-pointer hover:bg-secondary disabled:opacity-60"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile & Experience'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* 6. CREDENTIALS (EDUCATION, SKILLS, PROCESS) */}
        {activePage === 'credentials' && (
          <div className="flex flex-col gap-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline pb-4">
              <div className="flex flex-col gap-1">
                <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                  Collection · /portfolio_meta
                </span>
                <h1 className="font-display text-4xl uppercase text-on-surface">
                  Education, Skills &amp; Process
                </h1>
              </div>

              <button
                type="button"
                onClick={handleSaveCredentials}
                disabled={savingCredentials}
                className="bg-primary text-on-primary px-6 py-3 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase cursor-pointer hover:bg-secondary disabled:opacity-60"
              >
                {savingCredentials ? 'Saving...' : 'Save All to Firestore'}
              </button>
            </div>

            <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4">
              <h2 className="font-title text-base font-semibold uppercase text-on-surface">
                Education ({eduItems.length})
              </h2>
              <div className="divide-y divide-outline">
                {eduItems.map((edu, idx) => (
                  <div key={edu.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-on-surface">{edu.degree}</p>
                      <p className="text-xs text-on-surface-variant">
                        {edu.institution} · {edu.year}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEduItems(eduItems.filter((_, i) => i !== idx))}
                      className="p-1.5 border border-outline rounded-sm text-on-surface-variant hover:text-error cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2 border-t border-outline">
                <input
                  type="text"
                  value={newEduDegree}
                  onChange={(e) => setNewEduDegree(e.target.value)}
                  placeholder="Degree / Certificate"
                  className="md:col-span-2 px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                />
                <input
                  type="text"
                  value={newEduInst}
                  onChange={(e) => setNewEduInst(e.target.value)}
                  placeholder="Institution"
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newEduYear}
                    onChange={(e) => setNewEduYear(e.target.value)}
                    placeholder="Year"
                    className="w-20 px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newEduDegree.trim() || !newEduInst.trim()) return;
                      setEduItems([
                        ...eduItems,
                        {
                          id: `edu-${Date.now()}`,
                          degree: newEduDegree.trim(),
                          institution: newEduInst.trim(),
                          year: newEduYear.trim() || '2025',
                          focus: newEduFocus.trim() || 'Visual design & typography.',
                        },
                      ]);
                      setNewEduDegree('');
                      setNewEduInst('');
                      setNewEduFocus('');
                    }}
                    className="flex-1 px-3 py-2 border border-primary text-primary text-xs uppercase rounded-sm cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4">
              <h2 className="font-title text-base font-semibold uppercase text-on-surface">
                Skills ({skillItems.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                {skillItems.map((sk, idx) => (
                  <div
                    key={sk.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-surface border border-outline rounded-sm text-xs"
                  >
                    <span>{sk.label}</span>
                    <button
                      type="button"
                      onClick={() => setSkillItems(skillItems.filter((_, i) => i !== idx))}
                      className="text-on-surface-variant hover:text-error cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2 border-t border-outline">
                <input
                  type="text"
                  value={newSkillLabel}
                  onChange={(e) => setNewSkillLabel(e.target.value)}
                  placeholder="Skill (e.g., Cinema 4D)"
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                />
                <input
                  type="text"
                  value={newSkillProf}
                  onChange={(e) => setNewSkillProf(e.target.value)}
                  placeholder="Proficiency"
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                />
                <select
                  value={newSkillCategory}
                  onChange={(e) => setNewSkillCategory(e.target.value)}
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (!newSkillLabel.trim()) return;
                    setSkillItems([
                      ...skillItems,
                      {
                        id: `skill-${Date.now()}`,
                        label: newSkillLabel.trim(),
                        proficiency: newSkillProf.trim() || 'Expert',
                        summary: newSkillSummary.trim() || 'Applied in commercial design production.',
                        relatedCategory: newSkillCategory,
                      },
                    ]);
                    setNewSkillLabel('');
                    setNewSkillSummary('');
                  }}
                  className="px-4 py-2 border border-primary text-primary text-xs uppercase rounded-sm cursor-pointer"
                >
                  + Add Skill
                </button>
              </div>
            </div>

            <div className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-4">
              <h2 className="font-title text-base font-semibold uppercase text-on-surface">
                Work Process Stages
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {processItems.map((stage, idx) => (
                  <div
                    key={stage.id}
                    className="p-4 bg-surface border border-outline rounded-sm flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xl text-primary">{stage.step}</span>
                      <input
                        type="text"
                        value={stage.duration}
                        onChange={(e) => {
                          const next = [...processItems];
                          next[idx] = { ...stage, duration: e.target.value };
                          setProcessItems(next);
                        }}
                        className="w-28 px-2 py-1 bg-surface-container border border-outline rounded-sm text-xs text-right"
                      />
                    </div>
                    <input
                      type="text"
                      value={stage.title}
                      onChange={(e) => {
                        const next = [...processItems];
                        next[idx] = { ...stage, title: e.target.value };
                        setProcessItems(next);
                      }}
                      className="px-2 py-1 bg-surface-container border border-outline rounded-sm font-title text-sm font-semibold uppercase"
                    />
                    <textarea
                      rows={2}
                      value={stage.description}
                      onChange={(e) => {
                        const next = [...processItems];
                        next[idx] = { ...stage, description: e.target.value };
                        setProcessItems(next);
                      }}
                      className="px-2 py-1 bg-surface-container border border-outline rounded-sm text-xs text-on-surface-variant resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 7. CONTACT MESSAGES INBOX (/admin/messages) */}
        {activePage === 'messages' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline pb-4">
              <div>
                <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                  Collection · /inquiries
                </span>
                <h1 className="font-display text-4xl uppercase text-on-surface mt-1">
                  Contact Messages Inbox ({inquiries.length})
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  value={inquirySearch}
                  onChange={(e) => setInquirySearch(e.target.value)}
                  placeholder="Search sender..."
                  className="px-3 py-1.5 bg-surface-container border border-outline rounded-sm text-xs text-on-surface"
                />
                {(['all', 'new', 'in_progress', 'replied', 'archived'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setInquiryFilter(st)}
                    className={`px-3 py-1.5 text-[11px] uppercase rounded-sm border cursor-pointer ${
                      inquiryFilter === st
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container text-on-surface-variant border-outline'
                    }`}
                  >
                    {st.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {inquiriesError && (
              <div className="p-4 border border-outline bg-surface-container rounded-sm text-xs text-on-surface-variant">
                Note reading inquiries: {inquiriesError}
              </div>
            )}

            {filteredInquiries.length === 0 ? (
              <div className="p-8 bg-surface-container border border-outline rounded-sm text-sm text-on-surface-variant">
                No messages match the current filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Message List */}
                <div className="lg:col-span-5 bg-surface-container border border-outline rounded-sm divide-y divide-outline max-h-[68vh] overflow-y-auto">
                  {filteredInquiries.map((inq) => {
                    const active = selectedInquiry?.id === inq.id;
                    return (
                      <button
                        key={inq.id}
                        type="button"
                        onClick={() => {
                          setSelectedInquiryId(inq.id);
                          setNoteDraft(inq.adminNotes || '');
                          if (!inq.read) {
                            void handleUpdateInquiry(inq.id, { read: true });
                          }
                        }}
                        className={`w-full p-4 text-left flex flex-col gap-1 cursor-pointer transition-colors ${
                          active ? 'bg-surface border-l-2 border-l-primary' : 'hover:bg-surface/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] uppercase">
                          <span className="text-primary font-semibold">
                            {inq.status.replace('_', ' ')} {!inq.read && '· UNREAD'}
                          </span>
                          <span className="text-on-surface-variant">{inq.discipline}</span>
                        </div>
                        <span className="font-title text-sm font-semibold text-on-surface">
                          {inq.name} {inq.company ? `(${inq.company})` : ''}
                        </span>
                        <span className="text-xs text-on-surface-variant truncate">{inq.message}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Message Detail Pane */}
                {selectedInquiry && (
                  <div className="lg:col-span-7 p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-5">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-outline pb-4">
                      <div>
                        <span className="text-[11px] font-semibold text-primary uppercase tracking-[1px]">
                          {selectedInquiry.discipline} · {selectedInquiry.timeline}
                        </span>
                        <h2 className="font-display text-3xl text-on-surface uppercase mt-1">
                          {selectedInquiry.name}
                        </h2>
                        <p className="text-xs text-on-surface-variant mt-1">
                          {selectedInquiry.email}
                          {selectedInquiry.company ? ` · ${selectedInquiry.company}` : ''}
                          {selectedInquiry.budget ? ` · Budget: ${selectedInquiry.budget}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={selectedInquiry.status}
                          onChange={(e) =>
                            void handleUpdateInquiry(selectedInquiry.id, {
                              status: e.target.value as InquiryRecord['status'],
                            })
                          }
                          className="px-3 py-1.5 bg-surface border border-outline rounded-sm text-xs text-on-surface"
                        >
                          <option value="new">New</option>
                          <option value="in_progress">In Progress</option>
                          <option value="replied">Replied</option>
                          <option value="archived">Archived</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateInquiry(selectedInquiry.id, {
                              read: !selectedInquiry.read,
                            })
                          }
                          className="px-3 py-1.5 border border-outline bg-surface text-xs uppercase rounded-sm cursor-pointer"
                        >
                          {selectedInquiry.read ? 'Mark Unread' : 'Mark Read'}
                        </button>
                      </div>
                    </div>

                    <div className="p-4 bg-surface border border-outline rounded-sm">
                      <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-[1px] block mb-2">
                        Client Project Message
                      </span>
                      <p className="text-sm leading-relaxed text-on-surface whitespace-pre-wrap">
                        {selectedInquiry.message}
                      </p>
                    </div>

                    {/* Private Admin-Only Internal Notes */}
                    <div className="flex flex-col gap-2">
                      <span className="text-[11px] font-semibold text-primary uppercase tracking-[1px]">
                        Internal Admin Notes (Private — Never Shown Publicly)
                      </span>
                      <textarea
                        rows={3}
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Add quote follow-up, call notes, or scope reminders..."
                        className="p-3 bg-surface border border-outline rounded-sm text-xs text-on-surface resize-none"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-2">
                          <a
                            href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                              `Re: ${selectedInquiry.discipline} Inquiry`
                            )}`}
                            className="px-4 py-2 border border-primary text-primary rounded-sm text-xs font-semibold uppercase tracking-[1px]"
                          >
                            Reply via Email
                          </a>
                          {confirmDeleteInqId === selectedInquiry.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleDeleteInquiry(selectedInquiry.id)}
                                className="px-3 py-2 bg-error text-white text-xs uppercase rounded-sm cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteInqId(null)}
                                className="px-3 py-2 border border-outline text-xs uppercase rounded-sm cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteInqId(selectedInquiry.id)}
                              className="px-3 py-2 border border-outline text-on-surface-variant hover:border-error hover:text-error text-xs uppercase rounded-sm cursor-pointer"
                            >
                              Delete
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateInquiry(selectedInquiry.id, { adminNotes: noteDraft })
                          }
                          className="bg-primary text-on-primary px-5 py-2 rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer"
                        >
                          Save Internal Note
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 8. MEDIA LIBRARY */}
        {activePage === 'media' && (
          <MediaLibraryPanel
            user={user}
            mediaAssets={mediaAssets}
            projects={projects}
            onStatus={(m) => {
              setErrorMsg('');
              setStatusMsg(m);
            }}
            onError={(m) => {
              setStatusMsg('');
              setErrorMsg(m);
            }}
          />
        )}

        {/* 9. WEBSITE SETTINGS & SEO */}
        {activePage === 'settings' && (
          <WebsiteSettingsPanel
            user={user}
            settings={settings}
            onStatus={(m) => {
              setErrorMsg('');
              setStatusMsg(m);
            }}
            onError={(m) => {
              setStatusMsg('');
              setErrorMsg(m);
            }}
          />
        )}

        {/* 10. ACTIVITY LOG */}
        {activePage === 'activity' && <ActivityLogPanel logs={activityLogs} />}

        {/* 11. SUPER ADMIN: USERS & ADMINS MANAGEMENT (/admin/users) */}
        {activePage === 'users' &&
          (isSuperAdmin ? (
            <UsersRolesPanel
              currentUser={user}
              usersList={usersList}
              onStatus={(m) => {
                setErrorMsg('');
                setStatusMsg(m);
              }}
              onError={(m) => {
                setStatusMsg('');
                setErrorMsg(m);
              }}
            />
          ) : (
            <div className="p-8 bg-surface-container border border-error/60 rounded-sm flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-error shrink-0" />
              <div>
                <h2 className="font-display text-2xl uppercase text-on-surface">
                  Super Admin Access Required
                </h2>
                <p className="text-xs text-on-surface-variant mt-1">
                  Only accounts with the <strong className="text-primary">super_admin</strong> role
                  can add, edit, or delete users and admins.
                </p>
              </div>
            </div>
          ))}
      </main>
    </div>
  );
}
