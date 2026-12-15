import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  UserPlus,
  Search,
  RefreshCw,
  ShieldCheck,
  KeyRound,
  UserCheck,
  UserX,
  PauseCircle,
  Edit3,
  Monitor,
  AlertCircle,
  CheckCircle2,
  X,
  Eye,
  EyeOff,
  Check,
  Trash2,
  Sliders,
  Shield,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AccountStatus, AdminRoleKey, PermissionAction } from '../../types';
import {
  AdminAccountDetailsPayload,
  AdminRoleSummary,
  DepartmentSummary,
  PermissionCategoryMeta,
  RoleDefinitionRecord,
  SuperAdminAccountRecord,
  SuperAdminSessionRecord
} from './types';
import { RolePermissionManager } from './RolePermissionManager';
import { AdminDetailsView } from './AdminDetailsView';

type AdminWorkspaceTab = 'directory' | 'roles_permissions' | 'sessions';

function formatDate(value?: string | number | null): string {
  if (!value) return 'Never';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getPasswordChecks(pwd: string) {
  return {
    length: pwd.length >= 12,
    upper: /[A-Z]/.test(pwd),
    lower: /[a-z]/.test(pwd),
    digit: /[0-9]/.test(pwd),
    symbol: /[^A-Za-z0-9]/.test(pwd)
  };
}

export const AdminManagementView: React.FC = () => {
  const { token, handleSessionExpired, handleUnauthorized, refreshProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminWorkspaceTab>('directory');
  const [admins, setAdmins] = useState<SuperAdminAccountRecord[]>([]);
  const [sessions, setSessions] = useState<SuperAdminSessionRecord[]>([]);
  const [rolesMeta, setRolesMeta] = useState<AdminRoleSummary[]>([]);
  const [roleDefinitions, setRoleDefinitions] = useState<RoleDefinitionRecord[]>([]);
  const [categories, setCategories] = useState<PermissionCategoryMeta[]>([]);
  const [actionsList, setActionsList] = useState<PermissionAction[]>([
    'view',
    'create',
    'edit',
    'delete',
    'approve',
    'publish',
    'export',
    'print',
    'manage'
  ]);
  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);
  const [currentAdminId, setCurrentAdminId] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AccountStatus>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  // Individual Administrator Details View
  const [selectedDetails, setSelectedDetails] = useState<AdminAccountDetailsPayload | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Create Admin Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createEmail, setCreateEmail] = useState('');
  const [createPhone, setCreatePhone] = useState('');
  const [createRole, setCreateRole] = useState<AdminRoleKey>('admin');
  const [createDeptId, setCreateDeptId] = useState('');
  const [createDesignation, setCreateDesignation] = useState('');
  const [createInitialStatus, setCreateInitialStatus] = useState<'active' | 'inactive'>('active');
  const [createPassword, setCreatePassword] = useState('');
  const [createConfirm, setCreateConfirm] = useState('');
  const [showCreatePwd, setShowCreatePwd] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createBusy, setCreateBusy] = useState(false);

  // Edit Profile & Role Modal
  const [editTarget, setEditTarget] = useState<SuperAdminAccountRecord | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState<string>('admin');
  const [editDeptId, setEditDeptId] = useState('');
  const [editDesignation, setEditDesignation] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editPassportUrl, setEditPassportUrl] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [editBusy, setEditBusy] = useState(false);

  // User-Level Granular Permission Override Modal
  const [permTarget, setPermTarget] = useState<SuperAdminAccountRecord | null>(null);
  const [permBaselineSet, setPermBaselineSet] = useState<Set<string>>(new Set());
  const [permCustom, setPermCustom] = useState<string[]>([]);
  const [permDenied, setPermDenied] = useState<string[]>([]);
  const [permBusy, setPermBusy] = useState(false);
  const [permError, setPermError] = useState<string | null>(null);

  // Password Reset & Secure Recovery Modal
  const [pwdTarget, setPwdTarget] = useState<SuperAdminAccountRecord | null>(null);
  const [pwdMode, setPwdMode] = useState<'direct' | 'recovery'>('direct');
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmNewPwd, setConfirmNewPwd] = useState('');
  const [requireChangeNext, setRequireChangeNext] = useState(true);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdBusy, setPwdBusy] = useState(false);
  const [recoveryResult, setRecoveryResult] = useState<{
    email: string;
    maskedEmail: string;
    recoveryCode: string;
    expiresInMinutes: number;
  } | null>(null);

  // Confirmation Dialog (Activate / Deactivate / Suspend / Revoke Session)
  const [confirmAction, setConfirmAction] = useState<
    | {
        type: 'status_change';
        admin: SuperAdminAccountRecord;
        nextStatus: AccountStatus;
      }
    | { type: 'revoke_session'; session: SuperAdminSessionRecord }
    | null
  >(null);
  const [suspendReasonInput, setSuspendReasonInput] = useState('');
  const [confirmBusy, setConfirmBusy] = useState(false);

  const authHeaders = useCallback(
    (withJson = false): HeadersInit | undefined => {
      const headers: Record<string, string> = {};
      if (withJson) headers['Content-Type'] = 'application/json';
      if (token) headers.Authorization = `Bearer ${token}`;
      return Object.keys(headers).length ? headers : undefined;
    },
    [token]
  );

  const loadAdminDetails = useCallback(
    async (adminId: string) => {
      setDetailsLoading(true);
      try {
        const res = await fetch(`/api/super-admin/admins/${encodeURIComponent(adminId)}`, {
          credentials: 'include',
          headers: authHeaders(false)
        });
        if (res.status === 401) {
          handleSessionExpired();
          return;
        }
        if (res.status === 403) {
          handleUnauthorized();
          return;
        }
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(json.error || 'Failed to load administrator profile.');
          return;
        }
        setSelectedDetails(json as AdminAccountDetailsPayload);
      } catch (err: any) {
        setError(err?.message || 'Unable to load administrator profile.');
      } finally {
        setDetailsLoading(false);
      }
    },
    [authHeaders, handleSessionExpired, handleUnauthorized]
  );

  const loadData = useCallback(
    async (isManual = false) => {
      try {
        if (isManual) setRefreshing(true);
        else setLoading(true);

        const [adminsRes, sessionsRes, rolesRes] = await Promise.all([
          fetch('/api/super-admin/admins', {
            credentials: 'include',
            headers: authHeaders(false)
          }),
          fetch('/api/super-admin/sessions', {
            credentials: 'include',
            headers: authHeaders(false)
          }),
          fetch('/api/super-admin/roles', {
            credentials: 'include',
            headers: authHeaders(false)
          })
        ]);

        if (adminsRes.status === 401 || sessionsRes.status === 401 || rolesRes.status === 401) {
          handleSessionExpired();
          return;
        }
        if (adminsRes.status === 403 || sessionsRes.status === 403 || rolesRes.status === 403) {
          handleUnauthorized();
          return;
        }

        const adminsJson = await adminsRes.json().catch(() => ({}));
        const sessionsJson = await sessionsRes.json().catch(() => ({}));
        const rolesJson = await rolesRes.json().catch(() => ({}));

        if (!adminsRes.ok) {
          setError(adminsJson.error || 'Failed to load administrator accounts.');
          return;
        }

        setAdmins(Array.isArray(adminsJson.admins) ? adminsJson.admins : []);
        setCurrentAdminId(adminsJson.currentAdminId || '');
        setDepartments(Array.isArray(adminsJson.departments) ? adminsJson.departments : []);
        setRolesMeta(Array.isArray(adminsJson.roles) ? adminsJson.roles : []);
        setSessions(Array.isArray(sessionsJson.sessions) ? sessionsJson.sessions : []);

        if (rolesRes.ok) {
          setRoleDefinitions(Array.isArray(rolesJson.roles) ? rolesJson.roles : []);
          setCategories(Array.isArray(rolesJson.categories) ? rolesJson.categories : []);
          if (Array.isArray(rolesJson.actions)) setActionsList(rolesJson.actions);
        }

        if (selectedDetails?.admin?.id) {
          await loadAdminDetails(selectedDetails.admin.id);
        }

        setError(null);
      } catch (err: any) {
        setError(err?.message || 'Unable to connect to the backend API.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [authHeaders, handleSessionExpired, handleUnauthorized, loadAdminDetails, selectedDetails?.admin?.id]
  );

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const filteredAdmins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return admins.filter((a) => {
      if (statusFilter !== 'all' && a.accountStatus !== statusFilter) return false;
      if (roleFilter !== 'all' && a.role !== roleFilter) return false;
      if (!q) return true;
      return (
        a.fullName.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        (a.roleDisplayName || a.role).toLowerCase().includes(q) ||
        (a.departmentName || '').toLowerCase().includes(q)
      );
    });
  }, [admins, searchQuery, statusFilter, roleFilter]);

  const activeCount = useMemo(
    () => admins.filter((a) => a.accountStatus === 'active').length,
    [admins]
  );
  const inactiveCount = useMemo(
    () => admins.filter((a) => a.accountStatus === 'inactive').length,
    [admins]
  );
  const suspendedCount = useMemo(
    () => admins.filter((a) => a.accountStatus === 'suspended').length,
    [admins]
  );
  const activeSuperAdminCount = useMemo(
    () => admins.filter((a) => a.role === 'super_admin' && a.accountStatus === 'active').length,
    [admins]
  );

  const createPwdChecks = getPasswordChecks(createPassword);
  const isCreatePwdStrong = Object.values(createPwdChecks).every(Boolean);

  const rotatePwdChecks = getPasswordChecks(newPwd);
  const isRotatePwdStrong = Object.values(rotatePwdChecks).every(Boolean);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    if (createName.trim().length < 3) {
      setCreateError('Full name must be at least 3 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(createEmail.trim())) {
      setCreateError('Enter a valid institutional email address.');
      return;
    }
    if (!isCreatePwdStrong) {
      setCreateError('Password does not meet all security requirements.');
      return;
    }
    if (createPassword !== createConfirm) {
      setCreateError('Password confirmation does not match.');
      return;
    }

    setCreateBusy(true);
    try {
      const res = await fetch('/api/super-admin/admins', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders(true),
        body: JSON.stringify({
          fullName: createName.trim(),
          email: createEmail.trim(),
          phoneNumber: createPhone.trim(),
          role: createRole,
          departmentId: createDeptId || undefined,
          designation: createDesignation.trim() || undefined,
          initialStatus: createInitialStatus,
          password: createPassword
        })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCreateError(json.error || 'Failed to create administrator account.');
        return;
      }

      setCreateOpen(false);
      setCreateName('');
      setCreateEmail('');
      setCreatePhone('');
      setCreateRole('admin');
      setCreateDeptId('');
      setCreateDesignation('');
      setCreateInitialStatus('active');
      setCreatePassword('');
      setCreateConfirm('');
      setFeedback(
        `Created ${json.admin?.roleDisplayName || 'Administrator'} account for ${json.admin?.email}.`
      );
      await loadData(true);
    } catch (err: any) {
      setCreateError(err?.message || 'Network error while creating administrator.');
    } finally {
      setCreateBusy(false);
    }
  };

  const openEditModal = (admin: SuperAdminAccountRecord) => {
    setEditTarget(admin);
    setEditName(admin.fullName);
    setEditPhone(admin.phoneNumber || '');
    setEditRole(admin.role);
    setEditDeptId(admin.departmentId || '');
    setEditDesignation(admin.designation || '');
    setEditAddress(admin.address || '');
    setEditPassportUrl(admin.passportUrl || '');
    setEditError(null);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setEditError(null);

    if (editName.trim().length < 3) {
      setEditError('Full name must be at least 3 characters.');
      return;
    }

    setEditBusy(true);
    try {
      const res = await fetch(`/api/super-admin/admins/${encodeURIComponent(editTarget.id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: authHeaders(true),
        body: JSON.stringify({
          fullName: editName.trim(),
          phoneNumber: editPhone.trim(),
          role: editRole,
          departmentId: editDeptId || '',
          designation: editDesignation.trim(),
          address: editAddress.trim(),
          passportUrl: editPassportUrl.trim()
        })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setEditError(json.error || 'Unable to update administrator profile.');
        return;
      }

      const updatedId = editTarget.id;
      setEditTarget(null);
      setFeedback(`Updated profile and role assignment for ${json.admin?.fullName || 'administrator'}.`);
      await loadData(true);
      if (updatedId === currentAdminId) {
        await refreshProfile();
      }
    } catch (err: any) {
      setEditError(err?.message || 'Network error while updating profile.');
    } finally {
      setEditBusy(false);
    }
  };

  const openUserPermissionsModal = (admin: SuperAdminAccountRecord) => {
    const roleDef = roleDefinitions.find((r) => r.role === admin.role);
    setPermBaselineSet(new Set(roleDef?.permissions || []));
    setPermCustom([...(admin.customPermissions || [])]);
    setPermDenied([...(admin.deniedPermissions || [])]);
    setPermError(null);
    setPermTarget(admin);
  };

  const setOverrideState = (permKey: string, mode: 'inherit' | 'allow' | 'deny') => {
    const inBaseline = permBaselineSet.has(permKey);
    setPermCustom((prev) => {
      const filtered = prev.filter((p) => p !== permKey);
      if (mode === 'allow' && !inBaseline) return [...filtered, permKey];
      return filtered;
    });
    setPermDenied((prev) => {
      const filtered = prev.filter((p) => p !== permKey);
      if (mode === 'deny' && inBaseline) return [...filtered, permKey];
      return filtered;
    });
  };

  const handleSaveUserPermissions = async () => {
    if (!permTarget) return;
    setPermBusy(true);
    setPermError(null);
    try {
      const res = await fetch(`/api/super-admin/admins/${encodeURIComponent(permTarget.id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: authHeaders(true),
        body: JSON.stringify({
          customPermissions: permCustom,
          deniedPermissions: permDenied
        })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPermError(json.error || 'Failed to update administrator permissions.');
        return;
      }

      setPermTarget(null);
      setFeedback(`Updated granular permissions for ${permTarget.fullName}.`);
      await loadData(true);
    } catch (err: any) {
      setPermError(err?.message || 'Network error while updating permissions.');
    } finally {
      setPermBusy(false);
    }
  };

  const openRotateModal = (admin: SuperAdminAccountRecord) => {
    setPwdTarget(admin);
    setPwdMode('direct');
    setCurrentPwd('');
    setNewPwd('');
    setConfirmNewPwd('');
    setRequireChangeNext(true);
    setShowNewPwd(false);
    setPwdError(null);
    setRecoveryResult(null);
  };

  const handleRotatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwdTarget) return;
    setPwdError(null);

    const isSelf = pwdTarget.id === currentAdminId;

    if (!isSelf && pwdMode === 'recovery') {
      setPwdBusy(true);
      try {
        const res = await fetch(
          `/api/super-admin/admins/${encodeURIComponent(pwdTarget.id)}/recovery-token`,
          {
            method: 'POST',
            credentials: 'include',
            headers: authHeaders(true),
            body: JSON.stringify({})
          }
        );
        if (res.status === 401) {
          handleSessionExpired();
          return;
        }
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          setPwdError(json.error || 'Failed to initiate password recovery.');
          return;
        }
        setRecoveryResult(json);
        setFeedback(`Generated secure 15-minute recovery code for ${pwdTarget.email}.`);
        await loadData(true);
      } catch (err: any) {
        setPwdError(err?.message || 'Network error initiating password recovery.');
      } finally {
        setPwdBusy(false);
      }
      return;
    }

    if (isSelf && !currentPwd) {
      setPwdError('Enter your current password to verify identity.');
      return;
    }
    if (!isRotatePwdStrong) {
      setPwdError('New password does not meet all security requirements.');
      return;
    }
    if (newPwd !== confirmNewPwd) {
      setPwdError('New password confirmation does not match.');
      return;
    }

    setPwdBusy(true);
    try {
      const res = await fetch(
        `/api/super-admin/admins/${encodeURIComponent(pwdTarget.id)}/rotate-password`,
        {
          method: 'POST',
          credentials: 'include',
          headers: authHeaders(true),
          body: JSON.stringify({
            currentPassword: isSelf ? currentPwd : undefined,
            newPassword: newPwd,
            requireChangeOnNextLogin: !isSelf && requireChangeNext
          })
        }
      );
      if (res.status === 401 && !isSelf) {
        handleSessionExpired();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPwdError(json.error || 'Failed to update password.');
        return;
      }

      setPwdTarget(null);
      setFeedback(json.message || 'Password updated successfully.');
      await loadData(true);
    } catch (err: any) {
      setPwdError(err?.message || 'Network error while updating password.');
    } finally {
      setPwdBusy(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    setConfirmBusy(true);
    setError(null);

    try {
      if (confirmAction.type === 'status_change') {
        const res = await fetch(
          `/api/super-admin/admins/${encodeURIComponent(confirmAction.admin.id)}`,
          {
            method: 'PATCH',
            credentials: 'include',
            headers: authHeaders(true),
            body: JSON.stringify({
              accountStatus: confirmAction.nextStatus,
              suspensionReason:
                confirmAction.nextStatus === 'suspended' ? suspendReasonInput.trim() : undefined
            })
          }
        );
        if (res.status === 401) {
          handleSessionExpired();
          return;
        }
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(json.error || 'Unable to update administrator status.');
        } else {
          const verb =
            confirmAction.nextStatus === 'active'
              ? confirmAction.admin.accountStatus === 'suspended'
                ? 'reactivated'
                : 'activated'
              : confirmAction.nextStatus === 'inactive'
                ? 'deactivated'
                : 'suspended';
          setFeedback(`${confirmAction.admin.email} has been ${verb}.`);
          await loadData(true);
        }
      } else if (confirmAction.type === 'revoke_session') {
        const res = await fetch(
          `/api/super-admin/sessions/${encodeURIComponent(confirmAction.session.sessionRef)}`,
          {
            method: 'DELETE',
            credentials: 'include',
            headers: authHeaders(false)
          }
        );
        if (res.status === 401) {
          handleSessionExpired();
          return;
        }
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(json.error || 'Failed to revoke session.');
        } else {
          setFeedback(`Terminated session for ${confirmAction.session.email}.`);
          await loadData(true);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Action could not be completed.');
    } finally {
      setConfirmBusy(false);
      setConfirmAction(null);
      setSuspendReasonInput('');
    }
  };

  const handleSaveRolePermissions = async (role: string, permissions: string[]) => {
    try {
      const res = await fetch(`/api/super-admin/roles/${encodeURIComponent(role)}/permissions`, {
        method: 'PATCH',
        credentials: 'include',
        headers: authHeaders(true),
        body: JSON.stringify({ permissions })
      });
      if (res.status === 401) {
        handleSessionExpired();
        return { ok: false, error: 'Session expired' };
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: json.error || 'Failed to save permissions.' };
      }
      await loadData(true);
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Network error saving role permissions.' };
    }
  };

  const currentAdminRecord = admins.find((a) => a.id === currentAdminId) || null;

  if (loading && admins.length === 0) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading administrator accounts">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-xl p-5 h-[96px] animate-pulse space-y-2.5"
            >
              <div className="h-3 w-28 bg-slate-200 rounded" />
              <div className="h-7 w-16 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 animate-pulse">
          <div className="h-5 w-48 bg-slate-200 rounded" />
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-11 bg-slate-100 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-800">
            Access Governance, Roles & Granular Permissions
          </p>
          <h2 className="text-lg font-bold text-slate-900 mt-0.5">
            Administrator & User Access Control
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {currentAdminRecord && (
            <button
              type="button"
              onClick={() => openRotateModal(currentAdminRecord)}
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Change My Password</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCreateError(null);
              setCreateOpen(true);
            }}
            className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create Administrator</span>
          </button>
        </div>
      </div>

      {/* Workspace Navigation Tabs (shown when not inside details page) */}
      {!selectedDetails && (
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-fit">
          {(
            [
              { id: 'directory', label: 'Administrators', icon: Users, count: admins.length },
              {
                id: 'roles_permissions',
                label: 'Roles & Permissions',
                icon: Shield,
                count: roleDefinitions.length
              },
              { id: 'sessions', label: 'Active Sessions', icon: Monitor, count: sessions.length }
            ] as const
          ).map((tab) => {
            const TabIcon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span className="font-mono tabular-nums text-[11px] text-slate-400">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {feedback && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-emerald-700 hover:text-emerald-950 p-1 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => loadData(true)}
            className="underline font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Individual Administrator Details Page */}
      {detailsLoading && (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
          Loading administrator profile and audit history...
        </div>
      )}

      {!detailsLoading && selectedDetails ? (
        <AdminDetailsView
          details={selectedDetails}
          categories={categories}
          currentAdminId={currentAdminId}
          activeSuperAdminCount={activeSuperAdminCount}
          onBack={() => setSelectedDetails(null)}
          onEditProfile={openEditModal}
          onManagePermissions={openUserPermissionsModal}
          onResetPassword={openRotateModal}
          onChangeStatus={(admin, nextStatus) => {
            setSuspendReasonInput('');
            setConfirmAction({ type: 'status_change', admin, nextStatus });
          }}
          onRevokeSession={(session) => setConfirmAction({ type: 'revoke_session', session })}
        />
      ) : null}

      {/* Tab 1: Administrators Directory */}
      {!detailsLoading && !selectedDetails && activeTab === 'directory' && (
        <>
          {/* Summary KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500">Total Administrators</p>
                <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                  {admins.length.toLocaleString()}
                </p>
                <p className="text-[11px] text-slate-500">Across {rolesMeta.length} role tiers</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500">Active Accounts</p>
                <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                  {activeCount.toLocaleString()}
                </p>
                <p className="text-[11px] text-slate-500">
                  {activeSuperAdminCount} active Super Admin
                </p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500">Inactive / Suspended</p>
                <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                  {inactiveCount} / {suspendedCount}
                </p>
                <p className="text-[11px] text-slate-500">Access blocked server-side</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
                <PauseCircle className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500">Active Sessions</p>
                <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                  {sessions.length.toLocaleString()}
                </p>
                <p className="text-[11px] text-slate-500">Server-verified HMAC tokens</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center shrink-0">
                <Monitor className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Admins Directory Table */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
                {(['all', 'active', 'inactive', 'suspended'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === tab
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab === 'all'
                      ? 'All'
                      : tab === 'active'
                        ? 'Active'
                        : tab === 'inactive'
                          ? 'Inactive'
                          : 'Suspended'}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  aria-label="Filter by role"
                  className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                >
                  <option value="all">All Roles</option>
                  {rolesMeta.map((r) => (
                    <option key={r.role} value={r.role}>
                      {r.displayName}
                    </option>
                  ))}
                </select>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, email, role..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                  />
                </div>
              </div>
            </div>

            {filteredAdmins.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">
                  No Matching Administrator Accounts
                </p>
                <p className="text-xs text-slate-500">
                  Adjust your role or status filters, or create a new administrator account.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 px-4 whitespace-nowrap">Administrator</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Role & Department</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Registered</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Last Login</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
                    {filteredAdmins.map((admin) => {
                      const isSelf = admin.id === currentAdminId;
                      const isLastSuper =
                        admin.role === 'super_admin' &&
                        admin.accountStatus === 'active' &&
                        activeSuperAdminCount <= 1;
                      const lockStatus = isSelf || isLastSuper;

                      return (
                        <tr key={admin.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4 min-w-[230px]">
                            <div className="flex items-center gap-2.5">
                              {admin.passportUrl ? (
                                <img
                                  src={admin.passportUrl}
                                  alt={admin.fullName}
                                  className="w-8 h-8 rounded-full object-cover object-top border border-emerald-700/25 shrink-0"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-[11px] font-bold shrink-0">
                                  {admin.fullName
                                    .split(' ')
                                    .filter(Boolean)
                                    .slice(0, 2)
                                    .map((p) => p[0]?.toUpperCase())
                                    .join('')}
                                </div>
                              )}
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() => loadAdminDetails(admin.id)}
                                  className="font-semibold text-slate-900 hover:text-emerald-800 text-left cursor-pointer"
                                >
                                  {admin.fullName}{' '}
                                  {isSelf && (
                                    <span className="text-[11px] font-medium text-emerald-800">
                                      (You)
                                    </span>
                                  )}
                                </button>
                                <div className="text-[11px] text-slate-500 font-mono">
                                  {admin.email}
                                  {admin.phoneNumber ? ` · ${admin.phoneNumber}` : ''}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 min-w-[170px]">
                            <div className="font-semibold text-slate-800">
                              {admin.roleDisplayName || admin.role}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {admin.departmentName || 'Institution-wide'} ·{' '}
                              <span className="font-mono tabular-nums">
                                {admin.effectivePermissionsCount ?? 0} perms
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {admin.accountStatus === 'active' ? (
                              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Active</span>
                              </span>
                            ) : admin.accountStatus === 'suspended' ? (
                              <span className="inline-flex items-center gap-1.5 font-semibold text-red-700">
                                <UserX className="w-3.5 h-3.5" />
                                <span>Suspended</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
                                <PauseCircle className="w-3.5 h-3.5" />
                                <span>Inactive</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono tabular-nums text-[11px] text-slate-500 whitespace-nowrap">
                            {formatDate(admin.createdAt)}
                          </td>
                          <td className="py-3 px-4 font-mono tabular-nums text-[11px] text-slate-500 whitespace-nowrap">
                            {formatDate(admin.lastLogin)}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => loadAdminDetails(admin.id)}
                                className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Details</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => openEditModal(admin)}
                                className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Edit</span>
                              </button>

                              {admin.role !== 'super_admin' && (
                                <button
                                  type="button"
                                  onClick={() => openUserPermissionsModal(admin)}
                                  className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                  title="Assign custom permission overrides"
                                >
                                  <Sliders className="w-3 h-3" />
                                  <span>Perms</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => openRotateModal(admin)}
                                className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <KeyRound className="w-3 h-3" />
                                <span>Reset</span>
                              </button>

                              {admin.accountStatus === 'active' ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={lockStatus}
                                    onClick={() =>
                                      setConfirmAction({
                                        type: 'status_change',
                                        admin,
                                        nextStatus: 'inactive'
                                      })
                                    }
                                    title={
                                      lockStatus
                                        ? 'Cannot deactivate your own account or the last active Super Admin'
                                        : 'Deactivate account'
                                    }
                                    className="px-2 py-1.5 rounded-md border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                  >
                                    <PauseCircle className="w-3 h-3" />
                                    <span>Deactivate</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={lockStatus}
                                    onClick={() => {
                                      setSuspendReasonInput('');
                                      setConfirmAction({
                                        type: 'status_change',
                                        admin,
                                        nextStatus: 'suspended'
                                      });
                                    }}
                                    title={
                                      lockStatus
                                        ? 'Cannot suspend your own account or the last active Super Admin'
                                        : 'Suspend account'
                                    }
                                    className="px-2 py-1.5 rounded-md border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                  >
                                    <UserX className="w-3 h-3" />
                                    <span>Suspend</span>
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmAction({
                                      type: 'status_change',
                                      admin,
                                      nextStatus: 'active'
                                    })
                                  }
                                  className="px-2.5 py-1.5 rounded-md border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <UserCheck className="w-3 h-3" />
                                  <span>
                                    {admin.accountStatus === 'suspended' ? 'Reactivate' : 'Activate'}
                                  </span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {/* Tab 2: Role Management & 16-Category Granular Permission Matrix */}
      {!detailsLoading && !selectedDetails && activeTab === 'roles_permissions' && (
        <RolePermissionManager
          roles={roleDefinitions}
          categories={categories}
          actions={actionsList}
          onSaveRolePermissions={handleSaveRolePermissions}
        />
      )}

      {/* Tab 3: Active Sessions Governance */}
      {!detailsLoading && !selectedDetails && activeTab === 'sessions' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Active Authenticated Sessions</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Live server-verified HMAC sessions across all institutional administrator accounts.
              </p>
            </div>
          </div>

          {sessions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">No active sessions found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 px-4 whitespace-nowrap">Administrator</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Role</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Session Ref</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Client IP</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Issued</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Expires</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
                  {sessions.map((sess) => (
                    <tr key={sess.sessionRef} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-4">
                        <span className="font-semibold text-slate-900">{sess.fullName}</span>
                        <span className="text-slate-500 font-mono text-[11px]">
                          {' '}
                          · {sess.email}
                        </span>
                        {sess.isCurrent && (
                          <span className="ml-2 text-[11px] font-semibold text-emerald-800">
                            (This Session)
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap text-xs font-medium text-slate-700">
                        {sess.roleDisplayName || sess.role}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500">
                        {sess.sessionRef}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-[11px] text-slate-600">{sess.ip}</td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-[11px] text-slate-500 whitespace-nowrap">
                        {formatDate(sess.issuedAt)}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-[11px] text-slate-500 whitespace-nowrap">
                        {formatDate(sess.expiresAt)}
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        {sess.isCurrent ? (
                          <span className="text-[11px] text-slate-400">Active</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({ type: 'revoke_session', session: sess })
                            }
                            className="px-2.5 py-1.5 rounded-md border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Revoke</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Create Administrator Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full shadow-xl overflow-hidden my-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Create Administrator Account</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="p-6 space-y-4">
              {createError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{createError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={createName}
                    onChange={(e) => setCreateName(e.target.value)}
                    placeholder="Mal. Musa Ibrahim"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Institutional Email
                  </label>
                  <input
                    type="email"
                    required
                    value={createEmail}
                    onChange={(e) => setCreateEmail(e.target.value)}
                    placeholder="officer@rgchst.edu.ng"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Administrative Role
                  </label>
                  <select
                    value={createRole}
                    onChange={(e) => setCreateRole(e.target.value as AdminRoleKey)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                  >
                    {rolesMeta
                      .filter((r) => r.role !== 'student')
                      .map((r) => (
                        <option key={r.role} value={r.role}>
                          {r.displayName}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department (Optional)
                  </label>
                  <select
                    value={createDeptId}
                    onChange={(e) => setCreateDeptId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                  >
                    <option value="">Institution-Wide / Central</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={createPhone}
                    onChange={(e) => setCreatePhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Initial Account Status
                  </label>
                  <select
                    value={createInitialStatus}
                    onChange={(e) =>
                      setCreateInitialStatus(e.target.value as 'active' | 'inactive')
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                  >
                    <option value="active">Active (Immediate Access)</option>
                    <option value="inactive">Inactive (Provisioned Only)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Official Designation / Title (Optional)
                </label>
                <input
                  type="text"
                  value={createDesignation}
                  onChange={(e) => setCreateDesignation(e.target.value)}
                  placeholder="e.g., Senior Examination Officer"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Initial Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCreatePwd ? 'text' : 'password'}
                      required
                      value={createPassword}
                      onChange={(e) => setCreatePassword(e.target.value)}
                      placeholder="12+ characters"
                      className="w-full pl-3 pr-9 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCreatePwd((p) => !p)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showCreatePwd ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    value={createConfirm}
                    onChange={(e) => setCreateConfirm(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                  />
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
                {[
                  { ok: createPwdChecks.length, label: '12+ characters' },
                  { ok: createPwdChecks.upper, label: 'Uppercase letter' },
                  { ok: createPwdChecks.lower, label: 'Lowercase letter' },
                  { ok: createPwdChecks.digit, label: 'Numeric digit' },
                  { ok: createPwdChecks.symbol, label: 'Special character' }
                ].map((rule) => (
                  <div
                    key={rule.label}
                    className={`flex items-center gap-1.5 ${
                      rule.ok ? 'text-emerald-800 font-medium' : 'text-slate-500'
                    }`}
                  >
                    <Check className="w-3 h-3 shrink-0" />
                    <span>{rule.label}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createBusy}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  {createBusy ? 'Creating...' : 'Create Administrator'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile & Role Assignment Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Edit Profile & Role Assignment
              </h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              {editError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{editError}</span>
                </div>
              )}

              <div>
                <p className="text-[11px] text-slate-500">Account Email</p>
                <p className="text-xs font-mono font-semibold text-slate-900 mt-0.5">
                  {editTarget.email}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assigned Administrative Role
                </label>
                <select
                  value={editRole}
                  disabled={editTarget.id === currentAdminId}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white disabled:bg-slate-100 disabled:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                >
                  {rolesMeta
                    .filter((r) => r.role !== 'student')
                    .map((r) => (
                      <option key={r.role} value={r.role}>
                        {r.displayName}
                      </option>
                    ))}
                </select>
                {editTarget.id === currentAdminId && (
                  <p className="text-[11px] text-slate-500 mt-1">
                    You cannot change your own active Super Admin role while signed in.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department
                  </label>
                  <select
                    value={editDeptId}
                    onChange={(e) => setEditDeptId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                  >
                    <option value="">Institution-Wide</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Designation / Office Title
                </label>
                <input
                  type="text"
                  value={editDesignation}
                  onChange={(e) => setEditDesignation(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Address
                </label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="Street address, Kano, Nigeria"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Profile Photo URL
                </label>
                <input
                  type="text"
                  value={editPassportUrl}
                  onChange={(e) => setEditPassportUrl(e.target.value)}
                  placeholder="/assets/..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editBusy}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  {editBusy ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User-Level Permission Override Modal */}
      {permTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  User-Level Granular Permission Overrides
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {permTarget.fullName} ({permTarget.roleDisplayName || permTarget.role}) ·
                  Customize beyond baseline role permissions
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPermTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {permError && (
              <div className="mx-6 mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2 shrink-0">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{permError}</span>
              </div>
            )}

            <div className="overflow-y-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-2.5 px-4">Category</th>
                    {actionsList.map((act) => (
                      <th key={act} className="py-2.5 px-3 text-center">
                        {act}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
                  {categories.map((cat) => (
                    <tr key={cat.key}>
                      <td className="py-2.5 px-4 font-medium text-slate-900">{cat.label}</td>
                      {actionsList.map((action) => {
                        const supported = cat.allowedActions.includes(action);
                        if (!supported) {
                          return (
                            <td key={action} className="py-2.5 px-3 text-center text-slate-300">
                              —
                            </td>
                          );
                        }
                        const key = `${cat.key}.${action}`;
                        const reserved = cat.superAdminOnlyActions?.includes(action);
                        const inBase = permBaselineSet.has(key);
                        const isGrantedOverride = permCustom.includes(key);
                        const isDeniedOverride = permDenied.includes(key);
                        const effective = isDeniedOverride
                          ? false
                          : inBase || isGrantedOverride;

                        return (
                          <td key={action} className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              disabled={Boolean(reserved)}
                              onClick={() => {
                                if (reserved) return;
                                if (inBase) {
                                  setOverrideState(key, isDeniedOverride ? 'inherit' : 'deny');
                                } else {
                                  setOverrideState(key, isGrantedOverride ? 'inherit' : 'allow');
                                }
                              }}
                              title={
                                reserved
                                  ? 'Reserved for Super Admin'
                                  : isDeniedOverride
                                    ? 'Explicitly restricted (click to restore role default)'
                                    : isGrantedOverride
                                      ? 'Custom grant (click to revert)'
                                      : inBase
                                        ? 'Granted by role (click to restrict for this user)'
                                        : 'Not in role (click to grant to this user)'
                              }
                              className={`px-2 py-1 rounded text-[11px] font-semibold border transition-colors ${
                                reserved
                                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                                  : effective
                                    ? isGrantedOverride
                                      ? 'bg-emerald-700 border-emerald-700 text-white cursor-pointer'
                                      : 'bg-emerald-50 border-emerald-300 text-emerald-900 cursor-pointer'
                                    : isDeniedOverride
                                      ? 'bg-red-50 border-red-300 text-red-700 cursor-pointer'
                                      : 'bg-white border-slate-200 text-slate-400 hover:border-slate-400 cursor-pointer'
                              }`}
                            >
                              {reserved
                                ? 'Locked'
                                : isDeniedOverride
                                  ? 'Denied'
                                  : isGrantedOverride
                                    ? 'Granted'
                                    : inBase
                                      ? 'Role'
                                      : 'Off'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between gap-3 bg-slate-50 shrink-0">
              <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                +{permCustom.length} custom grants · -{permDenied.length} restrictions
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPermTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveUserPermissions}
                  disabled={permBusy}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  {permBusy ? 'Saving...' : 'Apply Overrides'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Password Reset & Secure Recovery Modal */}
      {pwdTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {pwdTarget.id === currentAdminId
                  ? 'Change My Super Admin Password'
                  : 'Reset Password / Secure Recovery'}
              </h3>
              <button
                type="button"
                onClick={() => setPwdTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRotatePassword} className="p-6 space-y-4">
              {pwdError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{pwdError}</span>
                </div>
              )}

              <div className="text-xs text-slate-600">
                Account:{' '}
                <span className="font-mono font-semibold text-slate-900">{pwdTarget.email}</span>
              </div>

              {pwdTarget.id !== currentAdminId && (
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setPwdMode('direct');
                      setRecoveryResult(null);
                      setPwdError(null);
                    }}
                    className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      pwdMode === 'direct'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Direct Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPwdMode('recovery');
                      setPwdError(null);
                    }}
                    className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      pwdMode === 'recovery'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Recovery Code
                  </button>
                </div>
              )}

              {pwdTarget.id !== currentAdminId && pwdMode === 'recovery' ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Generate a secure, single-use 6-digit recovery verification code valid for 15
                    minutes and terminate any active sessions for this administrator.
                  </p>
                  {recoveryResult && (
                    <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1.5 text-xs text-emerald-950">
                      <p className="font-bold">Recovery Code Issued</p>
                      <p>
                        Target: <span className="font-mono">{recoveryResult.maskedEmail}</span>
                      </p>
                      <p>
                        One-Time Code:{' '}
                        <span className="font-mono text-base font-bold tracking-widest">
                          {recoveryResult.recoveryCode}
                        </span>
                      </p>
                      <p className="text-[11px] text-emerald-800">
                        Expires in {recoveryResult.expiresInMinutes} minutes.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {pwdTarget.id === currentAdminId && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Current Password
                      </label>
                      <input
                        type="password"
                        required
                        value={currentPwd}
                        onChange={(e) => setCurrentPwd(e.target.value)}
                        placeholder="Enter your current password"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      New Strong Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPwd ? 'text' : 'password'}
                        required
                        value={newPwd}
                        onChange={(e) => setNewPwd(e.target.value)}
                        placeholder="Minimum 12 characters"
                        className="w-full pl-3 pr-9 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPwd((p) => !p)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showNewPwd ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmNewPwd}
                      onChange={(e) => setConfirmNewPwd(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
                    />
                  </div>

                  {pwdTarget.id !== currentAdminId && (
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={requireChangeNext}
                        onChange={(e) => setRequireChangeNext(e.target.checked)}
                        className="rounded border-slate-300 accent-[#062E22]"
                      />
                      <span>Flag account as password-reset completed</span>
                    </label>
                  )}

                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-2 gap-1.5 text-[11px]">
                    {[
                      { ok: rotatePwdChecks.length, label: '12+ characters' },
                      { ok: rotatePwdChecks.upper, label: 'Uppercase letter' },
                      { ok: rotatePwdChecks.lower, label: 'Lowercase letter' },
                      { ok: rotatePwdChecks.digit, label: 'Numeric digit' },
                      { ok: rotatePwdChecks.symbol, label: 'Special character' }
                    ].map((rule) => (
                      <div
                        key={rule.label}
                        className={`flex items-center gap-1.5 ${
                          rule.ok ? 'text-emerald-800 font-medium' : 'text-slate-500'
                        }`}
                      >
                        <Check className="w-3 h-3 shrink-0" />
                        <span>{rule.label}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPwdTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={pwdBusy}
                  className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  {pwdBusy
                    ? 'Processing...'
                    : pwdMode === 'recovery' && pwdTarget.id !== currentAdminId
                      ? 'Generate Recovery Code'
                      : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sensitive Action Confirmation Dialog */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full shadow-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              {confirmAction.type === 'status_change'
                ? confirmAction.nextStatus === 'active'
                  ? confirmAction.admin.accountStatus === 'suspended'
                    ? 'Confirm Account Reactivation'
                    : 'Confirm Account Activation'
                  : confirmAction.nextStatus === 'inactive'
                    ? 'Confirm Account Deactivation'
                    : 'Confirm Account Suspension'
                : 'Confirm Session Termination'}
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              {confirmAction.type === 'status_change'
                ? confirmAction.nextStatus === 'active'
                  ? `Restore active administrative access for ${confirmAction.admin.email} (${confirmAction.admin.roleDisplayName || confirmAction.admin.role})?`
                  : confirmAction.nextStatus === 'inactive'
                    ? `Deactivate ${confirmAction.admin.email}? They will no longer be able to sign in and all active sessions will end immediately.`
                    : `Suspend ${confirmAction.admin.email}? All active sessions will be terminated immediately and login attempts will be blocked.`
                : `Terminate active session ${confirmAction.session.sessionRef} for ${confirmAction.session.email}?`}
            </p>

            {confirmAction.type === 'status_change' &&
              confirmAction.nextStatus === 'suspended' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Suspension Reason (Audit Log)
                  </label>
                  <input
                    type="text"
                    value={suspendReasonInput}
                    onChange={(e) => setSuspendReasonInput(e.target.value)}
                    placeholder="e.g., Policy review or role transfer"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                  />
                </div>
              )}

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                disabled={confirmBusy}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                disabled={confirmBusy}
                className={`px-4 py-2 rounded-lg text-white text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                  confirmAction.type === 'status_change' && confirmAction.nextStatus === 'active'
                    ? 'bg-[#062E22] hover:bg-[#0A4030]'
                    : confirmAction.type === 'status_change' &&
                        confirmAction.nextStatus === 'inactive'
                      ? 'bg-amber-700 hover:bg-amber-800'
                      : 'bg-red-700 hover:bg-red-800'
                }`}
              >
                {confirmBusy ? 'Processing...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
