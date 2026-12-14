import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Edit3,
  KeyRound,
  Sliders,
  UserCheck,
  UserX,
  PauseCircle,
  Monitor,
  Trash2,
  ShieldCheck,
  Clock,
  AlertCircle,
  Check
} from 'lucide-react';
import {
  AdminAccountDetailsPayload,
  PermissionCategoryMeta,
  SuperAdminAccountRecord,
  SuperAdminSessionRecord
} from './types';

interface AdminDetailsViewProps {
  details: AdminAccountDetailsPayload;
  categories: PermissionCategoryMeta[];
  currentAdminId: string;
  activeSuperAdminCount: number;
  onBack: () => void;
  onEditProfile: (admin: SuperAdminAccountRecord) => void;
  onManagePermissions: (admin: SuperAdminAccountRecord) => void;
  onResetPassword: (admin: SuperAdminAccountRecord) => void;
  onChangeStatus: (
    admin: SuperAdminAccountRecord,
    nextStatus: 'active' | 'inactive' | 'suspended'
  ) => void;
  onRevokeSession: (session: SuperAdminSessionRecord) => void;
}

type HistoryFilter = 'all' | 'logins' | 'profile_role' | 'permissions' | 'status' | 'actions';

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

function classifyHistoryCategory(action: string, moduleName: string): HistoryFilter {
  const a = (action || '').toLowerCase();
  const m = (moduleName || '').toLowerCase();
  if (a.includes('login') || a.includes('logout') || m === 'authentication') return 'logins';
  if (a.includes('permission') || m.includes('permission')) return 'permissions';
  if (
    a.includes('suspend') ||
    a.includes('deactivate') ||
    a.includes('activate') ||
    a.includes('session')
  ) {
    return 'status';
  }
  if (a.includes('profile') || a.includes('role') || a.includes('created') || a.includes('password')) {
    return 'profile_role';
  }
  return 'actions';
}

export const AdminDetailsView: React.FC<AdminDetailsViewProps> = ({
  details,
  categories,
  currentAdminId,
  activeSuperAdminCount,
  onBack,
  onEditProfile,
  onManagePermissions,
  onResetPassword,
  onChangeStatus,
  onRevokeSession
}) => {
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');
  const { admin, baselinePermissions, effectivePermissions, sessions, activityHistory } = details;

  const isSelf = admin.id === currentAdminId;
  const isLastActiveSuperAdmin =
    admin.role === 'super_admin' &&
    admin.accountStatus === 'active' &&
    activeSuperAdminCount <= 1;
  const lockStatusChange = isSelf || isLastActiveSuperAdmin;

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'all') return activityHistory;
    return activityHistory.filter(
      (item) => classifyHistoryCategory(item.action, item.module) === historyFilter
    );
  }, [activityHistory, historyFilter]);

  const effectiveSet = useMemo(() => new Set(effectivePermissions), [effectivePermissions]);
  const baselineSet = useMemo(() => new Set(baselinePermissions), [baselinePermissions]);

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to List</span>
          </button>

          {admin.passportUrl && (
            <img
              src={admin.passportUrl}
              alt={admin.fullName}
              className="w-11 h-11 rounded-full object-cover object-top border border-emerald-700/30 shrink-0"
            />
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{admin.roleDisplayName || admin.role}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-semibold ${
                  admin.accountStatus === 'active'
                    ? 'text-emerald-800'
                    : admin.accountStatus === 'suspended'
                      ? 'text-red-700'
                      : 'text-amber-700'
                }`}
              >
                {admin.accountStatus === 'active'
                  ? 'Active'
                  : admin.accountStatus === 'suspended'
                    ? 'Suspended'
                    : 'Inactive'}
              </span>
              {isSelf && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-emerald-800">Current Signed-In Account</span>
                </>
              )}
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5 truncate">
              {admin.fullName}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEditProfile(admin)}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile & Role</span>
          </button>

          {admin.role !== 'super_admin' && (
            <button
              type="button"
              onClick={() => onManagePermissions(admin)}
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>User Permissions</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onResetPassword(admin)}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{isSelf ? 'Change Password' : 'Reset / Recovery'}</span>
          </button>

          {admin.accountStatus !== 'active' && (
            <button
              type="button"
              onClick={() => onChangeStatus(admin, 'active')}
              className="px-3 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{admin.accountStatus === 'suspended' ? 'Reactivate' : 'Activate'}</span>
            </button>
          )}

          {admin.accountStatus === 'active' && (
            <>
              <button
                type="button"
                disabled={lockStatusChange}
                onClick={() => onChangeStatus(admin, 'inactive')}
                className="px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <PauseCircle className="w-3.5 h-3.5" />
                <span>Deactivate</span>
              </button>
              <button
                type="button"
                disabled={lockStatusChange}
                onClick={() => onChangeStatus(admin, 'suspended')}
                className="px-3 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <UserX className="w-3.5 h-3.5" />
                <span>Suspend</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Suspension Notice if suspended */}
      {admin.accountStatus === 'suspended' && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Account Suspended</p>
            <p className="mt-0.5">
              Reason: {admin.suspensionReason || 'Suspended by Super Administrator'} · Suspended on{' '}
              <span className="font-mono">{formatDate(admin.suspendedAt)}</span>
              {admin.suspendedBy ? ` by ${admin.suspendedBy}` : ''}.
            </p>
          </div>
        </div>
      )}

      {/* Account Metadata & Security Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-200">
            Administrator Profile & Account Dates
          </h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mt-4 text-xs">
            <div>
              <dt className="text-[11px] font-semibold text-slate-500">Institutional Email</dt>
              <dd className="font-mono text-slate-900 mt-0.5">{admin.email}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-slate-500">Account Identifier</dt>
              <dd className="font-mono text-slate-900 mt-0.5">{admin.id}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-slate-500">Assigned Role</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">
                {admin.roleDisplayName || admin.role}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-slate-500">Department / Designation</dt>
              <dd className="text-slate-900 mt-0.5">
                {admin.departmentName || 'Central Institution'}
                {admin.designation ? ` · ${admin.designation}` : ''}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-slate-500">Phone Contact</dt>
              <dd className="font-mono text-slate-900 mt-0.5">{admin.phoneNumber || 'Not provided'}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[11px] font-semibold text-slate-500">Contact Address</dt>
              <dd className="text-slate-900 mt-0.5">{admin.address || 'Not provided'}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-slate-500">Registration Date</dt>
              <dd className="font-mono tabular-nums text-slate-900 mt-0.5">
                {formatDate(admin.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-slate-500">Last Login</dt>
              <dd className="font-mono tabular-nums text-slate-900 mt-0.5">
                {formatDate(admin.lastLogin)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-slate-500">Last Updated / Password Reset</dt>
              <dd className="font-mono tabular-nums text-slate-900 mt-0.5">
                {formatDate(admin.lastPasswordResetAt || admin.updatedAt)}
              </dd>
            </div>
          </dl>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-200">
              Access & Active Sessions
            </h3>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Effective Permissions</span>
                <span className="font-mono font-bold tabular-nums text-slate-900">
                  {effectivePermissions.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Custom User Grants</span>
                <span className="font-mono tabular-nums text-emerald-800 font-semibold">
                  +{admin.customPermissions?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">User Restrictions</span>
                <span className="font-mono tabular-nums text-red-700 font-semibold">
                  -{admin.deniedPermissions?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Credential Store</span>
                <span className="font-medium text-slate-900">
                  {admin.hasProvisionedPassword ? 'Scrypt Hash' : 'Not Provisioned'}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200">
            <p className="text-[11px] font-semibold text-slate-500 mb-2">
              Live Sessions ({sessions.length})
            </p>
            {sessions.length === 0 ? (
              <p className="text-xs text-slate-400">No active sessions for this user.</p>
            ) : (
              <div className="space-y-2">
                {sessions.map((sess) => (
                  <div
                    key={sess.sessionRef}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-[11px]"
                  >
                    <div className="min-w-0">
                      <div className="font-mono font-semibold text-slate-800 truncate flex items-center gap-1.5">
                        <Monitor className="w-3 h-3 text-emerald-700 shrink-0" />
                        <span>{sess.sessionRef}</span>
                      </div>
                      <div className="text-slate-500 font-mono truncate">
                        {sess.ip} · Exp {formatDate(sess.expiresAt)}
                      </div>
                    </div>
                    {sess.isCurrent ? (
                      <span className="text-emerald-800 font-semibold shrink-0">Current</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRevokeSession(sess)}
                        className="p-1.5 text-red-700 hover:bg-red-100 rounded-md cursor-pointer shrink-0"
                        title="Revoke session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Effective Permissions Summary */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Effective Permissions Scope</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Resolved permissions combining role baseline and user-level overrides.
            </p>
          </div>
          {admin.role !== 'super_admin' && (
            <button
              type="button"
              onClick={() => onManagePermissions(admin)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Customize Overrides</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200">
          {categories.map((cat) => {
            const catActions = cat.allowedActions.filter((a) =>
              effectiveSet.has(`${cat.key}.${a}`)
            );
            return (
              <div key={cat.key} className="bg-white p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">{cat.label}</span>
                  {catActions.length > 0 ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  ) : null}
                </div>
                {catActions.length === 0 ? (
                  <p className="text-[11px] text-slate-400">No access</p>
                ) : (
                  <p className="text-[11px] text-slate-600 capitalize">
                    {catActions
                      .map((act) => {
                        const key = `${cat.key}.${act}`;
                        const isCustom = !baselineSet.has(key) && effectiveSet.has(key);
                        return isCustom ? `${act} (custom)` : act;
                      })
                      .join(' · ')}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Authentic Admin Activity History */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Administrator Activity History</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified audit events for creation, logins, profile edits, permission updates, and suspensions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'logins', label: 'Logins' },
                { id: 'profile_role', label: 'Profile & Role' },
                { id: 'permissions', label: 'Permissions' },
                { id: 'status', label: 'Suspensions' }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHistoryFilter(tab.id)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  historyFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="p-8 text-center space-y-1.5">
            <Clock className="w-7 h-7 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold text-slate-700">
              No Recorded Events in This Filter
            </p>
            <p className="text-[11px] text-slate-500">
              Only verified real database audit logs for this administrator are shown here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4 whitespace-nowrap">Timestamp</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Event</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Actor</th>
                  <th className="py-2.5 px-4">Details</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
                {filteredHistory.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-mono tabular-nums text-[11px] text-slate-500 whitespace-nowrap">
                      {formatDate(log.timestamp)}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{log.action}</div>
                      <div className="text-[11px] text-slate-500">{log.module}</div>
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap text-[11px] text-slate-700">
                      {log.userName}
                      <span className="text-slate-400"> · {log.userRole}</span>
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-600 max-w-md">
                      {log.details}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {log.ipAddress || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
