import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Lock,
  Check,
  RotateCcw,
  Save,
  Search,
  AlertCircle,
  CheckCircle2,
  X
} from 'lucide-react';
import { PermissionAction } from '../../types';
import {
  PermissionCategoryMeta,
  RoleDefinitionRecord
} from './types';

interface RolePermissionManagerProps {
  roles: RoleDefinitionRecord[];
  categories: PermissionCategoryMeta[];
  actions: PermissionAction[];
  onSaveRolePermissions: (role: string, permissions: string[]) => Promise<{ ok: boolean; error?: string }>;
}

const ACTION_LABELS: Record<PermissionAction, string> = {
  view: 'View',
  create: 'Create',
  edit: 'Edit',
  delete: 'Delete',
  approve: 'Approve',
  publish: 'Publish',
  export: 'Export',
  print: 'Print',
  manage: 'Manage'
};

export const RolePermissionManager: React.FC<RolePermissionManagerProps> = ({
  roles,
  categories,
  actions,
  onSaveRolePermissions
}) => {
  const [selectedRoleKey, setSelectedRoleKey] = useState<string>(
    roles[1]?.role || roles[0]?.role || 'admin'
  );
  const [draftPermissions, setDraftPermissions] = useState<string[]>([]);
  const [categorySearch, setCategorySearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [localMsg, setLocalMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const selectedRole = useMemo(
    () => roles.find((r) => r.role === selectedRoleKey) || roles[0] || null,
    [roles, selectedRoleKey]
  );

  useEffect(() => {
    if (selectedRole) {
      setDraftPermissions([...selectedRole.permissions]);
      setLocalMsg(null);
    }
  }, [selectedRole]);

  const isDirty = useMemo(() => {
    if (!selectedRole) return false;
    if (draftPermissions.length !== selectedRole.permissions.length) return true;
    const savedSet = new Set(selectedRole.permissions);
    return draftPermissions.some((p) => !savedSet.has(p));
  }, [draftPermissions, selectedRole]);

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.key.toLowerCase().includes(q)
    );
  }, [categories, categorySearch]);

  const isCellLocked = (cat: PermissionCategoryMeta, action: PermissionAction): boolean => {
    if (!selectedRole) return true;
    if (selectedRole.isSystemProtected) return true;
    if (!cat.allowedActions.includes(action)) return true;
    const permKey = `${cat.key}.${action}`;
    if (cat.superAdminOnlyActions?.includes(action)) return true;
    if (selectedRole.disallowedPermissions.includes(permKey)) return true;
    if (cat.key === 'dashboard_access' && action === 'view') return true;
    return false;
  };

  const togglePermission = (cat: PermissionCategoryMeta, action: PermissionAction) => {
    if (!selectedRole || isCellLocked(cat, action)) return;
    const permKey = `${cat.key}.${action}`;
    setLocalMsg(null);
    setDraftPermissions((prev) =>
      prev.includes(permKey) ? prev.filter((p) => p !== permKey) : [...prev, permKey]
    );
  };

  const handleResetToDefaultPolicy = () => {
    if (!selectedRole || selectedRole.isSystemProtected) return;
    setDraftPermissions([...selectedRole.defaultPermissions]);
    setLocalMsg(null);
  };

  const executeSave = async () => {
    if (!selectedRole || selectedRole.isSystemProtected) return;
    setSaving(true);
    setLocalMsg(null);
    const result = await onSaveRolePermissions(selectedRole.role, draftPermissions);
    setSaving(false);
    setConfirmSaveOpen(false);

    if (result.ok) {
      setLocalMsg({
        type: 'ok',
        text: `Saved permission matrix for ${selectedRole.displayName}.`
      });
    } else {
      setLocalMsg({
        type: 'err',
        text: result.error || 'Unable to save permissions for this role.'
      });
    }
  };

  if (!selectedRole) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
        No administrative roles loaded.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Administrative Roles Directory */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Administrative Roles</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a role to review or adjust its least-privilege permission scope.
          </p>
        </div>

        <div className="divide-y divide-slate-200">
          {roles.map((role) => {
            const isSelected = role.role === selectedRole.role;
            return (
              <button
                key={role.role}
                type="button"
                onClick={() => setSelectedRoleKey(role.role)}
                className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer ${
                  isSelected ? 'bg-emerald-50/80' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold ${
                      isSelected ? 'text-emerald-950' : 'text-slate-900'
                    }`}
                  >
                    {role.displayName}
                  </span>
                  {role.isSystemProtected ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800">
                      <Lock className="w-3 h-3" />
                      <span>Protected</span>
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">
                      {role.permissions.length} perms
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                  {role.scopeSummary}
                </p>
                <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500 font-mono tabular-nums">
                  <span>{role.userCount} assigned</span>
                  <span aria-hidden="true">·</span>
                  <span>{role.activeUserCount} active</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: 16-Category x 5-Action Granular Permission Matrix */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-800 shrink-0" />
              <h3 className="text-sm font-bold text-slate-900 truncate">
                {selectedRole.displayName}
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {selectedRole.description}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!selectedRole.isSystemProtected && selectedRole.role !== 'student' && (
              <>
                <button
                  type="button"
                  onClick={handleResetToDefaultPolicy}
                  disabled={saving}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Role Default</span>
                </button>
                <button
                  type="button"
                  disabled={!isDirty || saving}
                  onClick={() => setConfirmSaveOpen(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#062E22] hover:bg-[#0A4030] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save Permissions'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {localMsg && (
          <div
            className={`mx-5 mt-4 p-3 rounded-lg border text-xs flex items-center justify-between gap-2 ${
              localMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {localMsg.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{localMsg.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setLocalMsg(null)}
              className="p-0.5 cursor-pointer"
              aria-label="Dismiss message"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {selectedRole.isSystemProtected && (
          <div className="mx-5 mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-800 shrink-0" />
            <span>
              Super Admin retains full governance authority across all 16 institutional categories to prevent administrative lockout.
            </span>
          </div>
        )}

        {selectedRole.role === 'student' && (
          <div className="mx-5 mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900 flex items-center gap-2">
            <Lock className="w-4 h-4 text-red-700 shrink-0" />
            <span>
              Student Isolation Guard: Students are strictly prohibited from accessing administrative or staff functions. Zero admin permissions can be assigned to this role.
            </span>
          </div>
        )}

        {/* Filter Bar */}
        <div className="px-5 py-3 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/50 mt-4">
          <span className="text-xs font-medium text-slate-600 font-mono tabular-nums">
            {draftPermissions.length} active grants across {categories.length} categories
          </span>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              placeholder="Filter permission categories..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-800"
            />
          </div>
        </div>

        {/* Permission Matrix Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-4 min-w-[230px]">Permission Category</th>
                {actions.map((act) => (
                  <th key={act} className="py-2.5 px-3 text-center whitespace-nowrap">
                    {ACTION_LABELS[act]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
              {filteredCategories.map((cat) => (
                <tr key={cat.key} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{cat.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{cat.description}</div>
                  </td>
                  {actions.map((action) => {
                    const supported = cat.allowedActions.includes(action);
                    if (!supported) {
                      return (
                        <td key={action} className="py-3 px-3 text-center text-slate-300 select-none">
                          —
                        </td>
                      );
                    }

                    const permKey = `${cat.key}.${action}`;
                    const checked = draftPermissions.includes(permKey);
                    const locked = isCellLocked(cat, action);
                    const isDisallowedByPolicy =
                      !selectedRole.isSystemProtected &&
                      (cat.superAdminOnlyActions?.includes(action) ||
                        selectedRole.disallowedPermissions.includes(permKey));

                    return (
                      <td key={action} className="py-3 px-3 text-center">
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => togglePermission(cat, action)}
                          title={
                            isDisallowedByPolicy
                              ? 'Restricted to higher authority under least-privilege policy'
                              : locked
                                ? 'Locked system requirement'
                                : `Toggle ${cat.label} (${ACTION_LABELS[action]})`
                          }
                          aria-label={`${cat.label} ${ACTION_LABELS[action]}`}
                          className={`w-6 h-6 rounded-md border inline-flex items-center justify-center transition-colors ${
                            checked
                              ? locked
                                ? 'bg-emerald-800/70 border-emerald-800/70 text-white cursor-not-allowed'
                                : 'bg-[#062E22] border-[#062E22] text-white cursor-pointer hover:bg-[#0A4030]'
                              : locked
                                ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed'
                                : 'bg-white border-slate-300 text-transparent hover:border-emerald-700 cursor-pointer'
                          }`}
                        >
                          {checked ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : isDisallowedByPolicy ? (
                            <Lock className="w-3 h-3 text-slate-300" />
                          ) : null}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmSaveOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full shadow-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Confirm Role Permission Update
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Apply <span className="font-mono font-semibold">{draftPermissions.length}</span>{' '}
              permissions to <span className="font-semibold">{selectedRole.displayName}</span>?
              This immediately updates backend authorization rules for all{' '}
              <span className="font-mono">{selectedRole.userCount}</span> administrator(s) assigned
              to this role.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSaveOpen(false)}
                disabled={saving}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeSave}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-[#0A4030] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {saving ? 'Applying...' : 'Confirm & Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
