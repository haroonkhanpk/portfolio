import { FormEvent, useMemo, useState } from 'react';
import { deleteApp, initializeApp } from 'firebase/app';
import { createUserWithEmailAndPassword, getAuth, signOut, User } from 'firebase/auth';
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { UserAccountRecord, UserAccountStatus, UserRole } from '../../data/portfolioData';
import { db, firebaseConfig, handleFirestoreError, OperationType } from '../../lib/firebase';
import { logAdminActivity } from '../../lib/firestoreSync';

interface UsersRolesPanelProps {
  currentUser: User;
  usersList: UserAccountRecord[];
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  user: 'Standard User',
};

const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  super_admin: 'Full CMS + Can Add, Edit & Delete Users & Admins',
  admin: 'Can manage Projects, Categories, Services, About & Inbox',
  user: 'No Admin Access (Blocked from Admin Dashboard)',
};

export function UsersRolesPanel({
  currentUser,
  usersList,
  onStatus,
  onError,
}: UsersRolesPanelProps) {
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [search, setSearch] = useState('');
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);

  // Modal state (Add or Edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [createMethod, setCreateMethod] = useState<'auth_and_db' | 'existing_uid'>('auth_and_db');

  const [targetUid, setTargetUid] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>('admin');
  const [status, setStatus] = useState<UserAccountStatus>('active');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const counts = useMemo(() => {
    return {
      total: usersList.length,
      superAdmins: usersList.filter((u) => u.role === 'super_admin').length,
      admins: usersList.filter((u) => u.role === 'admin').length,
      users: usersList.filter((u) => u.role === 'user').length,
      suspended: usersList.filter((u) => u.status === 'suspended').length,
    };
  }, [usersList]);

  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const matchRole = roleFilter === 'all' || u.role === roleFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        u.email.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q);
      return matchRole && matchSearch;
    });
  }, [usersList, roleFilter, search]);

  const openCreateModal = (defaultRole: UserRole = 'admin') => {
    setModalMode('create');
    setCreateMethod('auth_and_db');
    setTargetUid('');
    setDisplayName('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setRole(defaultRole);
    setStatus('active');
    setNotes('');
    setModalOpen(true);
  };

  const openEditModal = (record: UserAccountRecord) => {
    setModalMode('edit');
    setTargetUid(record.uid);
    setDisplayName(record.displayName);
    setEmail(record.email);
    setPassword('');
    setRole(record.role);
    setStatus(record.status);
    setNotes(record.notes ?? '');
    setModalOpen(true);
  };

  const handleSaveUser = async (event: FormEvent) => {
    event.preventDefault();
    onError('');
    onStatus('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = displayName.trim() || cleanEmail.split('@')[0] || 'Studio Member';

    if (!cleanEmail) {
      onError('Email address is required.');
      return;
    }

    setSaving(true);
    try {
      if (modalMode === 'edit') {
        if (!targetUid) throw new Error('Missing user ID.');
        const isSelf = targetUid === currentUser.uid;
        const safeRole = isSelf ? 'super_admin' : role;
        const safeStatus = isSelf ? 'active' : status;

        await updateDoc(doc(db, 'users', targetUid), {
          displayName: cleanName.slice(0, 120),
          role: safeRole,
          status: safeStatus,
          notes: notes.trim().slice(0, 200),
          updatedAt: serverTimestamp(),
        });

        await logAdminActivity(
          currentUser.email ?? 'super_admin',
          `Updated Role (${safeRole})`,
          'user',
          cleanEmail
        );
        onStatus(`Updated "${cleanEmail}" to ${ROLE_LABELS[safeRole]} (${safeStatus}).`);
        setModalOpen(false);
        return;
      }

      // Create Mode
      const duplicateEmail = usersList.find((u) => u.email.toLowerCase() === cleanEmail);
      if (duplicateEmail) {
        onError(
          `User "${cleanEmail}" already exists in DB. Use Edit on their card to change role.`
        );
        setSaving(false);
        return;
      }

      let newUid = targetUid.trim();

      if (createMethod === 'auth_and_db') {
        if (password.length < 6) {
          onError('Password must be at least 6 characters when creating a new login account.');
          setSaving(false);
          return;
        }

        const secondaryApp = initializeApp(
          firebaseConfig,
          `studio-user-provision-${Date.now()}`
        );
        const secondaryAuth = getAuth(secondaryApp);
        try {
          const cred = await createUserWithEmailAndPassword(secondaryAuth, cleanEmail, password);
          newUid = cred.user.uid;
          await signOut(secondaryAuth);
        } finally {
          await deleteApp(secondaryApp);
        }
      } else {
        if (!newUid || !/^[a-zA-Z0-9_-]{4,128}$/.test(newUid)) {
          onError('Valid Firebase Auth UID is required (letters, numbers, _ or -).');
          setSaving(false);
          return;
        }
      }

      await setDoc(doc(db, 'users', newUid), {
        uid: newUid,
        email: cleanEmail,
        displayName: cleanName.slice(0, 120),
        role,
        status,
        notes: notes.trim().slice(0, 200),
        createdBy: currentUser.email ?? currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await logAdminActivity(
        currentUser.email ?? 'super_admin',
        `Added ${ROLE_LABELS[role]}`,
        'user',
        cleanEmail
      );
      onStatus(
        `Added "${cleanEmail}" as ${ROLE_LABELS[role]} (${status}). They can sign in now.`
      );
      setModalOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save user.';
      if (msg.includes('auth/email-already-in-use')) {
        onError(
          'This email already exists in Firebase Authentication. Switch to "Link Existing UID" mode or sign in once with that email so its UID appears.'
        );
      } else {
        onError(msg);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleQuickRoleChange = async (record: UserAccountRecord, nextRole: UserRole) => {
    if (record.uid === currentUser.uid) {
      onError('You cannot change your own Super Admin role while signed in.');
      return;
    }
    try {
      await updateDoc(doc(db, 'users', record.uid), {
        role: nextRole,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(
        currentUser.email ?? 'super_admin',
        `Changed Role -> ${nextRole}`,
        'user',
        record.email
      );
      onStatus(`Changed "${record.email}" role to ${ROLE_LABELS[nextRole]}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${record.uid}`);
    }
  };

  const handleToggleStatus = async (record: UserAccountRecord) => {
    if (record.uid === currentUser.uid) {
      onError('You cannot suspend your own Super Admin account.');
      return;
    }
    const nextStatus: UserAccountStatus = record.status === 'active' ? 'suspended' : 'active';
    try {
      await updateDoc(doc(db, 'users', record.uid), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(
        currentUser.email ?? 'super_admin',
        `Set Status ${nextStatus}`,
        'user',
        record.email
      );
      onStatus(`Account "${record.email}" is now ${nextStatus}.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update account status.');
    }
  };

  const handleDeleteUser = async (record: UserAccountRecord) => {
    if (record.uid === currentUser.uid) {
      onError('Self-deletion is disabled to protect Super Admin access.');
      return;
    }
    try {
      await deleteDoc(doc(db, 'users', record.uid));
      await logAdminActivity(
        currentUser.email ?? 'super_admin',
        'Deleted User Role Record',
        'user',
        record.email
      );
      setConfirmDeleteUid(null);
      onStatus(`Deleted "${record.email}" from database roles. Admin access revoked immediately.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete user.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline pb-4">
        <div>
          <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
            Super Admin Control · /users Collection
          </span>
          <h1 className="font-display text-4xl uppercase text-on-surface mt-1">
            Users &amp; Admin Roles ({counts.total})
          </h1>
          <p className="text-xs text-on-surface-variant mt-1 max-w-2xl">
            Only accounts with <strong className="text-primary">super_admin</strong> or{' '}
            <strong className="text-on-surface">admin</strong> role and{' '}
            <strong className="text-on-surface">active</strong> status can open the Admin App.
            Only Super Admin can add, edit, or delete admins and users.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openCreateModal('admin')}
            className="inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-3 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase cursor-pointer hover:bg-secondary"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Add Admin / User</span>
          </button>
        </div>
      </div>

      {/* Role Summary Strip */}
      <dl className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="p-4 bg-surface-container border border-outline rounded-sm">
          <dt className="text-[10px] text-on-surface-variant uppercase tracking-[1.1px]">
            Total DB Accounts
          </dt>
          <dd className="font-display text-3xl text-on-surface tabular-nums mt-1">
            {counts.total}
          </dd>
        </div>
        <div className="p-4 bg-surface-container border border-primary/50 rounded-sm">
          <dt className="text-[10px] text-primary uppercase tracking-[1.1px]">Super Admins</dt>
          <dd className="font-display text-3xl text-primary tabular-nums mt-1">
            {counts.superAdmins}
          </dd>
        </div>
        <div className="p-4 bg-surface-container border border-outline rounded-sm">
          <dt className="text-[10px] text-on-surface-variant uppercase tracking-[1.1px]">Admins</dt>
          <dd className="font-display text-3xl text-on-surface tabular-nums mt-1">
            {counts.admins}
          </dd>
        </div>
        <div className="p-4 bg-surface-container border border-outline rounded-sm">
          <dt className="text-[10px] text-on-surface-variant uppercase tracking-[1.1px]">
            Standard Users
          </dt>
          <dd className="font-display text-3xl text-on-surface-variant tabular-nums mt-1">
            {counts.users}
          </dd>
        </div>
        <div className="p-4 bg-surface-container border border-outline rounded-sm">
          <dt className="text-[10px] text-on-surface-variant uppercase tracking-[1.1px]">
            Suspended
          </dt>
          <dd className="font-display text-3xl text-error tabular-nums mt-1">
            {counts.suspended}
          </dd>
        </div>
      </dl>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'super_admin', 'admin', 'user'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.8px] rounded-sm border cursor-pointer ${
                roleFilter === r
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container text-on-surface-variant border-outline hover:text-on-surface'
              }`}
            >
              {r === 'all' ? `All (${counts.total})` : ROLE_LABELS[r]}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-2.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email, name, or UID..."
            className="w-full pl-9 pr-3 py-2 bg-surface-container border border-outline rounded-sm text-xs text-on-surface focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Users Cards Grid */}
      {filteredUsers.length === 0 ? (
        <div className="p-8 bg-surface-container border border-outline rounded-sm text-sm text-on-surface-variant flex items-center gap-3">
          <Users className="w-5 h-5 text-primary shrink-0" />
          <span>No user accounts match the current filter.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredUsers.map((record) => {
            const isSelf = record.uid === currentUser.uid;
            const RoleIcon =
              record.role === 'super_admin'
                ? ShieldCheck
                : record.role === 'admin'
                ? Shield
                : UserCheck;

            return (
              <div
                key={record.uid}
                className={`p-5 bg-surface-container border rounded-sm flex flex-col gap-4 ${
                  record.role === 'super_admin' ? 'border-primary/60' : 'border-outline'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[1px]">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 border rounded-sm font-semibold ${
                          record.role === 'super_admin'
                            ? 'bg-primary text-on-primary border-primary'
                            : record.role === 'admin'
                            ? 'bg-surface text-primary border-primary/50'
                            : 'bg-surface text-on-surface-variant border-outline'
                        }`}
                      >
                        <RoleIcon className="w-3 h-3" />
                        <span>{ROLE_LABELS[record.role]}</span>
                      </span>

                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => void handleToggleStatus(record)}
                        className={`px-2 py-0.5 border rounded-sm uppercase cursor-pointer disabled:cursor-default ${
                          record.status === 'active'
                            ? 'border-outline text-on-surface hover:border-primary'
                            : 'border-error text-error bg-error/10'
                        }`}
                      >
                        {record.status}
                      </button>

                      {isSelf && (
                        <span className="text-primary font-semibold">(You · Current Session)</span>
                      )}
                    </div>

                    <h3 className="font-title text-base font-semibold text-on-surface mt-2 truncate">
                      {record.displayName || record.email}
                    </h3>
                    <p className="text-xs text-primary truncate">{record.email}</p>
                    <p className="text-[11px] text-on-surface-variant mt-1 truncate">
                      UID: <span className="font-mono">{record.uid}</span>
                    </p>
                    {record.notes && (
                      <p className="text-xs text-on-surface-variant mt-1.5 italic">
                        {record.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Role Switcher & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-outline">
                  <label className="flex items-center gap-2 text-[11px] text-on-surface-variant uppercase">
                    <span>DB Role:</span>
                    <select
                      value={record.role}
                      disabled={isSelf}
                      onChange={(e) =>
                        void handleQuickRoleChange(record, e.target.value as UserRole)
                      }
                      className="px-2.5 py-1.5 bg-surface border border-outline rounded-sm text-xs text-on-surface disabled:opacity-60 cursor-pointer"
                    >
                      <option value="super_admin">super_admin</option>
                      <option value="admin">admin</option>
                      <option value="user">user (No Admin Access)</option>
                    </select>
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(record)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-outline bg-surface text-xs text-on-surface rounded-sm hover:border-primary hover:text-primary cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {!isSelf &&
                      (confirmDeleteUid === record.uid ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDeleteUser(record)}
                            className="px-2.5 py-1.5 bg-error text-white text-[10px] uppercase rounded-sm cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteUid(null)}
                            className="px-2.5 py-1.5 border border-outline text-[10px] uppercase rounded-sm cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteUid(record.uid)}
                          title="Delete User & Revoke Role"
                          className="p-1.5 border border-outline bg-surface text-on-surface-variant rounded-sm hover:border-error hover:text-error cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit User Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-modal-title"
        >
          <div className="w-full max-w-lg bg-surface-container border border-outline rounded-sm p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-outline pb-3">
              <div>
                <span className="text-[10px] font-semibold tracking-[1.2px] text-primary uppercase">
                  {modalMode === 'create' ? 'New Role Account' : 'Modify Account & Role'}
                </span>
                <h2
                  id="user-modal-title"
                  className="font-display text-2xl uppercase text-on-surface mt-0.5"
                >
                  {modalMode === 'create' ? 'Add User or Admin' : `Edit: ${email}`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 border border-outline rounded-sm text-on-surface-variant hover:text-primary cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalMode === 'create' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCreateMethod('auth_and_db')}
                  className={`py-2 px-3 text-[11px] font-semibold uppercase rounded-sm border cursor-pointer ${
                    createMethod === 'auth_and_db'
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface-variant border-outline'
                  }`}
                >
                  Create New Login + Role
                </button>
                <button
                  type="button"
                  onClick={() => setCreateMethod('existing_uid')}
                  className={`py-2 px-3 text-[11px] font-semibold uppercase rounded-sm border cursor-pointer ${
                    createMethod === 'existing_uid'
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface-variant border-outline'
                  }`}
                >
                  Link Existing Auth UID
                </button>
              </div>
            )}

            <form onSubmit={handleSaveUser} className="flex flex-col gap-4">
              {modalMode === 'create' && createMethod === 'existing_uid' && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Firebase Auth UID *
                  </span>
                  <input
                    type="text"
                    value={targetUid}
                    onChange={(e) => setTargetUid(e.target.value)}
                    placeholder="Paste Firebase UID"
                    required
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface font-mono"
                  />
                </label>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Full Name *
                  </span>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ali Raza"
                    required
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Email Address *
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={modalMode === 'edit'}
                    placeholder="admin@studio.com"
                    required
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface disabled:opacity-60"
                  />
                </label>
              </div>

              {modalMode === 'create' && createMethod === 'auth_and_db' && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Login Password * (Min 6 chars)
                  </span>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={6}
                      required
                      placeholder="Set initial password for this user"
                      className="w-full px-3 pr-10 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-3 top-2.5 text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Database Role *
                  </span>
                  <select
                    value={role}
                    disabled={modalMode === 'edit' && targetUid === currentUser.uid}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface disabled:opacity-60"
                  >
                    <option value="super_admin">super_admin (Full Control)</option>
                    <option value="admin">admin (CMS Access Only)</option>
                    <option value="user">user (Blocked from Admin)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                    Account Status
                  </span>
                  <select
                    value={status}
                    disabled={modalMode === 'edit' && targetUid === currentUser.uid}
                    onChange={(e) => setStatus(e.target.value as UserAccountStatus)}
                    className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface disabled:opacity-60"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended (Blocked)</option>
                  </select>
                </label>
              </div>

              <div className="p-3 bg-surface border border-outline rounded-sm flex items-start gap-2.5 text-xs text-on-surface-variant">
                {role === 'super_admin' ? (
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                ) : role === 'admin' ? (
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-error shrink-0 mt-0.5" />
                )}
                <span>{ROLE_DESCRIPTIONS[role]}</span>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] text-on-surface-variant uppercase tracking-[1px]">
                  Note / Department (Optional)
                </span>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Motion Editor or Client Reviewer"
                  className="px-3 py-2 bg-surface border border-outline rounded-sm text-sm text-on-surface"
                />
              </label>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-outline">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 border border-outline text-xs uppercase rounded-sm cursor-pointer hover:border-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-2.5 rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer hover:bg-secondary disabled:opacity-60"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {saving
                      ? 'Saving...'
                      : modalMode === 'create'
                      ? 'Save User to DB'
                      : 'Update Role & Account'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
