import React, { useState, useEffect } from 'react';
import {
  Shield,
  Activity,
  CheckCircle2,
  XCircle,
  Save,
  Search,
  Lock,
  KeyRound,
  Filter,
  UserCheck
} from 'lucide-react';

export interface RBACRoleItem {
  role: string;
  roleTitle?: string;
  displayName?: string;
  permissions: {
    canEditCMS: boolean;
    canManageStudents: boolean;
    canManageStaff: boolean;
    canApproveAdmissions: boolean;
    canPublishResults: boolean;
    canAccessBursary: boolean;
    canViewAuditLogs: boolean;
    [key: string]: boolean;
  };
}

interface SecurityRBACViewProps {
  initialTab?: 'rbac' | 'audit_logs';
  rolePermissions: any[];
  auditLogs: any[];
  onRefresh: () => void;
}

export const SecurityRBACView: React.FC<SecurityRBACViewProps> = ({
  initialTab = 'rbac',
  rolePermissions: propRbac = [],
  auditLogs: propLogs = [],
  onRefresh
}) => {
  const [activeTab, setActiveTab] = useState<'rbac' | 'audit_logs'>(initialTab);

  // Normalize incoming RBAC list
  const normalizedInitialList: RBACRoleItem[] = (propRbac.length > 0 ? propRbac : [
    { role: 'super_admin', roleTitle: 'Super Administrator', permissions: { canEditCMS: true, canManageStudents: true, canManageStaff: true, canApproveAdmissions: true, canPublishResults: true, canAccessBursary: true, canViewAuditLogs: true } },
    { role: 'provost', roleTitle: 'College Provost / Rector', permissions: { canEditCMS: false, canManageStudents: true, canManageStaff: true, canApproveAdmissions: true, canPublishResults: true, canAccessBursary: true, canViewAuditLogs: true } },
    { role: 'registrar', roleTitle: 'Academic Registrar', permissions: { canEditCMS: false, canManageStudents: true, canManageStaff: true, canApproveAdmissions: true, canPublishResults: true, canAccessBursary: false, canViewAuditLogs: true } },
    { role: 'bursar', roleTitle: 'Bursar & Finance Lead', permissions: { canEditCMS: false, canManageStudents: false, canManageStaff: false, canApproveAdmissions: false, canPublishResults: false, canAccessBursary: true, canViewAuditLogs: true } },
    { role: 'hod', roleTitle: 'Head of Department (HOD)', permissions: { canEditCMS: false, canManageStudents: true, canManageStaff: false, canApproveAdmissions: false, canPublishResults: true, canAccessBursary: false, canViewAuditLogs: false } },
    { role: 'lecturer', roleTitle: 'Academic Lecturer', permissions: { canEditCMS: false, canManageStudents: false, canManageStaff: false, canApproveAdmissions: false, canPublishResults: false, canAccessBursary: false, canViewAuditLogs: false } }
  ]).map((r: any) => ({
    role: r.role,
    roleTitle: r.roleTitle || r.displayName || r.role,
    permissions: typeof r.permissions === 'object' && !Array.isArray(r.permissions) ? {
      canEditCMS: !!r.permissions?.canEditCMS,
      canManageStudents: !!r.permissions?.canManageStudents,
      canManageStaff: !!r.permissions?.canManageStaff,
      canApproveAdmissions: !!r.permissions?.canApproveAdmissions,
      canPublishResults: !!r.permissions?.canPublishResults,
      canAccessBursary: !!r.permissions?.canAccessBursary,
      canViewAuditLogs: !!r.permissions?.canViewAuditLogs
    } : {
      canEditCMS: Array.isArray(r.permissions) && r.permissions.includes('edit_cms'),
      canManageStudents: Array.isArray(r.permissions) && r.permissions.includes('manage_students'),
      canManageStaff: Array.isArray(r.permissions) && r.permissions.includes('manage_staff'),
      canApproveAdmissions: Array.isArray(r.permissions) && r.permissions.includes('approve_admissions'),
      canPublishResults: Array.isArray(r.permissions) && r.permissions.includes('publish_results'),
      canAccessBursary: Array.isArray(r.permissions) && r.permissions.includes('access_bursary'),
      canViewAuditLogs: Array.isArray(r.permissions) && r.permissions.includes('view_audit_logs')
    }
  }));

  const [rbacList, setRbacList] = useState<RBACRoleItem[]>(normalizedInitialList);
  const [saving, setSaving] = useState(false);
  const [logSearch, setLogSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (propRbac && propRbac.length > 0) {
      setRbacList(normalizedInitialList);
    }
  }, [propRbac]);

  const handleTogglePerm = (role: string, permKey: keyof RBACRoleItem['permissions']) => {
    setRbacList(
      rbacList.map(r => {
        if (r.role !== role) return r;
        return {
          ...r,
          permissions: {
            ...r.permissions,
            [permKey]: !r.permissions[permKey]
          }
        };
      })
    );
  };

  const handleSaveRBAC = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/rbac/permissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rolePermissions: rbacList })
      });
      if (res.ok) {
        setNotice({ type: 'success', text: 'RBAC Permissions matrix successfully updated!' });
        setTimeout(() => setNotice(null), 5000);
        onRefresh();
      } else {
        setNotice({ type: 'error', text: 'Failed to save RBAC Permissions.' });
      }
    } catch (e: any) {
      setNotice({ type: 'error', text: e.message || 'Save error' });
    } finally {
      setSaving(false);
    }
  };

  const filteredLogs = propLogs.filter(log => {
    const matchesSearch =
      !logSearch ||
      log.action?.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.userName?.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.details?.toLowerCase().includes(logSearch.toLowerCase());

    const matchesMod = moduleFilter === 'ALL' || log.module === moduleFilter;
    return matchesSearch && matchesMod;
  });

  return (
    <div className="space-y-6">
      {notice && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-xs font-semibold ${
            notice.type === 'success'
              ? 'bg-emerald-950 text-emerald-200 border border-emerald-800'
              : 'bg-rose-950 text-rose-200 border border-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-400" />
            )}
            <span>{notice.text}</span>
          </div>
          <button onClick={() => setNotice(null)}>✕</button>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('rbac')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'rbac'
                ? 'bg-rose-700 text-white shadow-md shadow-rose-950'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Role-Based Permissions (RBAC Matrix)</span>
          </button>

          <button
            onClick={() => setActiveTab('audit_logs')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'audit_logs'
                ? 'bg-rose-700 text-white shadow-md shadow-rose-950'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Security Audit Trail ({propLogs.length})</span>
          </button>
        </div>

        {activeTab === 'rbac' && (
          <button
            onClick={handleSaveRBAC}
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-rose-950"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Matrix...' : 'Save RBAC Permissions'}</span>
          </button>
        )}
      </div>

      {/* RBAC MATRIX */}
      {activeTab === 'rbac' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
            <h4 className="font-bold text-white mb-1">Institutional Authority & Governance Policies</h4>
            <p className="text-slate-400">
              Only authorized roles can execute administrative actions. Super Admin possesses root irrevocable authority.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto shadow-xl">
            <table className="w-full text-left text-xs min-w-[800px]">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Institutional Role</th>
                  <th className="p-4 text-center">Edit CMS</th>
                  <th className="p-4 text-center">Manage Students</th>
                  <th className="p-4 text-center">Manage Staff</th>
                  <th className="p-4 text-center">Admissions</th>
                  <th className="p-4 text-center">Publish Results</th>
                  <th className="p-4 text-center">Bursary</th>
                  <th className="p-4 text-center">Audit Logs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {rbacList.map(r => (
                  <tr key={r.role} className="hover:bg-slate-800/40">
                    <td className="p-4">
                      <div className="font-bold text-white text-sm">{r.roleTitle || r.role}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{r.role}</div>
                    </td>

                    <td className="p-4 text-center">
                      <input
                        type="checkbox"
                        checked={r.permissions.canEditCMS}
                        disabled={r.role === 'super_admin'}
                        onChange={() => handleTogglePerm(r.role, 'canEditCMS')}
                        className="rounded accent-rose-600 w-4 h-4 cursor-pointer"
                      />
                    </td>

                    <td className="p-4 text-center">
                      <input
                        type="checkbox"
                        checked={r.permissions.canManageStudents}
                        disabled={r.role === 'super_admin'}
                        onChange={() => handleTogglePerm(r.role, 'canManageStudents')}
                        className="rounded accent-rose-600 w-4 h-4 cursor-pointer"
                      />
                    </td>

                    <td className="p-4 text-center">
                      <input
                        type="checkbox"
                        checked={r.permissions.canManageStaff}
                        disabled={r.role === 'super_admin'}
                        onChange={() => handleTogglePerm(r.role, 'canManageStaff')}
                        className="rounded accent-rose-600 w-4 h-4 cursor-pointer"
                      />
                    </td>

                    <td className="p-4 text-center">
                      <input
                        type="checkbox"
                        checked={r.permissions.canApproveAdmissions}
                        disabled={r.role === 'super_admin'}
                        onChange={() => handleTogglePerm(r.role, 'canApproveAdmissions')}
                        className="rounded accent-rose-600 w-4 h-4 cursor-pointer"
                      />
                    </td>

                    <td className="p-4 text-center">
                      <input
                        type="checkbox"
                        checked={r.permissions.canPublishResults}
                        disabled={r.role === 'super_admin'}
                        onChange={() => handleTogglePerm(r.role, 'canPublishResults')}
                        className="rounded accent-rose-600 w-4 h-4 cursor-pointer"
                      />
                    </td>

                    <td className="p-4 text-center">
                      <input
                        type="checkbox"
                        checked={r.permissions.canAccessBursary}
                        disabled={r.role === 'super_admin'}
                        onChange={() => handleTogglePerm(r.role, 'canAccessBursary')}
                        className="rounded accent-rose-600 w-4 h-4 cursor-pointer"
                      />
                    </td>

                    <td className="p-4 text-center">
                      <input
                        type="checkbox"
                        checked={r.permissions.canViewAuditLogs}
                        disabled={r.role === 'super_admin'}
                        onChange={() => handleTogglePerm(r.role, 'canViewAuditLogs')}
                        className="rounded accent-rose-600 w-4 h-4 cursor-pointer"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AUDIT LOGS */}
      {activeTab === 'audit_logs' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center gap-3 text-xs">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={logSearch}
                onChange={e => setLogSearch(e.target.value)}
                placeholder="Search audit trail by user, action, or details..."
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500"
              />
            </div>

            <select
              value={moduleFilter}
              onChange={e => setModuleFilter(e.target.value)}
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white w-full sm:w-56"
            >
              <option value="ALL">All Modules</option>
              <option value="Website CMS">Website CMS</option>
              <option value="Academics">Academics</option>
              <option value="SIMS Students">SIMS Students</option>
              <option value="Staff Management">Staff Management</option>
              <option value="Admissions">Admissions</option>
              <option value="Bursary">Bursary</option>
              <option value="System Security">System Security</option>
            </select>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">User / Role</th>
                  <th className="p-4">Module</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Details</th>
                  <th className="p-4">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-800/40">
                    <td className="p-4 text-slate-400 font-mono text-[11px]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-white">{log.userName}</div>
                      <div className="text-[10px] text-rose-400 font-mono uppercase">{log.userRole}</div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                        {log.module}
                      </span>
                    </td>
                    <td className="p-4 font-semibold text-white">{log.action}</td>
                    <td className="p-4 text-slate-300 max-w-xs truncate">{log.details}</td>
                    <td className="p-4 font-mono text-slate-400 text-[11px]">{log.ipAddress}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
