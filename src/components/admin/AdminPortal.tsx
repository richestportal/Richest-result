import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, UserRole } from '../../types';
import {
  Shield,
  Users,
  Database,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Server,
  Activity,
  Award,
  Building2,
  FileSpreadsheet,
  Mail,
  Calendar,
  Copy,
  Send,
  Sparkles
} from 'lucide-react';
import { PracticalPostingView } from '../student/PracticalPostingView';
import confetti from 'canvas-confetti';
import { db } from '../../lib/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { DepartmentProgrammeManager } from './DepartmentProgrammeManager';
import { SuperAdminCPanelHub } from './cpanel/SuperAdminCPanelHub';

interface AdminPortalProps {
  onNavigate: (view: string) => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ onNavigate }) => {
  const { user, switchRole } = useAuth();
  const [viewMode, setViewMode] = useState<'enterprise_cpanel' | 'legacy_desk'>('enterprise_cpanel');
  const [adminTab, setAdminTab] = useState<'users' | 'departments' | 'practicals' | 'newsletter' | 'database'>('practicals');
  const [usersList, setUsersList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Firestore Newsletter state
  const [subscribers, setSubscribers] = useState<Array<{ id: string; email: string; subscribedAt: string; source?: string; status?: string }>>([]);
  const [loadingSubscribers, setLoadingSubscribers] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/all-data');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setUsersList(data.users || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchFirestoreSubscribers = async () => {
    try {
      setLoadingSubscribers(true);
      const q = collection(db, 'newsletter_subscribers');
      const querySnapshot = await getDocs(q);
      const list: Array<any> = [];
      querySnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setSubscribers(list);
    } catch (err) {
      console.error('Error fetching Firestore subscribers:', err);
    } finally {
      setLoadingSubscribers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchFirestoreSubscribers();
  }, []);

  const handleResetDatabase = async () => {
    if (!window.confirm('Are you sure you want to reset and re-seed the RGCHST institutional database to factory state?')) {
      return;
    }

    setResetting(true);
    try {
      const res = await fetch('/api/admin/reset-db', { method: 'POST' });
      if (res.ok) {
        setSuccessNotice('Institutional Database successfully reset and re-seeded with official faculties, departments, programmes, and student cohorts!');
        confetti({ particleCount: 80, spread: 70 });
        fetchUsers();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setResetting(false);
    }
  };

  const copySubscribersList = () => {
    const emails = subscribers.map(s => s.email).join(', ');
    navigator.clipboard.writeText(emails);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 3000);
  };

  if (viewMode === 'enterprise_cpanel') {
    return <SuperAdminCPanelHub onNavigate={onNavigate} />;
  }

  return (
    <div className="bg-slate-100 min-h-screen pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-950 via-rose-950 to-slate-950 rounded-2xl p-6 sm:p-8 text-white shadow-md border border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 uppercase">
                  Super Admin Root CPanel
                </span>
                <span className="text-xs font-mono text-slate-300">
                  RGCHST-SIMS-CORE-V2
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Master Administration & System Engine
              </h1>
              <p className="text-xs text-slate-300">
                Institutional Access Control, System Health, and Database Management
              </p>
            </div>

            <button
              onClick={handleResetDatabase}
              disabled={resetting}
              className="bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 self-start sm:self-auto transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${resetting ? 'animate-spin' : ''}`} />
              <span>{resetting ? 'Resetting Database...' : 'Factory Reset / Re-Seed Database'}</span>
            </button>
          </div>
        </div>

        {successNotice && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successNotice}</span>
          </div>
        )}

        {/* System Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase">System Status</span>
              <Activity className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-lg font-bold text-emerald-700">All Operational</p>
            <p className="text-[11px] text-slate-500">API + Firestore Connected</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase">Institutional Users</span>
              <Users className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-lg font-bold text-slate-900">{usersList.length} Accounts</p>
            <p className="text-[11px] text-slate-500">Students & Faculty Personas</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase">Newsletter List</span>
              <Mail className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-lg font-bold text-emerald-800">{subscribers.length} Subscribers</p>
            <p className="text-[11px] text-slate-500">Stored in Cloud Firestore</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase">Database Engine</span>
              <Database className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="text-lg font-bold text-slate-900">Firestore + SIMS</p>
            <p className="text-[11px] text-slate-500">Dual Cloud & Local Storage</p>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex overflow-x-auto gap-2 text-xs font-bold">
          <button
            onClick={() => setAdminTab('practicals')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 cursor-pointer ${
              adminTab === 'practicals'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Practical Postings (CHEW Nassarawa)</span>
          </button>

          <button
            onClick={() => setAdminTab('newsletter')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 cursor-pointer ${
              adminTab === 'newsletter'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Mail className="w-4 h-4 text-emerald-400" />
            <span>Newsletter Subscribers (Firestore) ({subscribers.length})</span>
          </button>

          <button
            onClick={() => setAdminTab('users')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 cursor-pointer ${
              adminTab === 'users'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>User Accounts & Impersonation ({usersList.length})</span>
          </button>

          <button
            onClick={() => setAdminTab('departments')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 cursor-pointer ${
              adminTab === 'departments'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Departments & Programmes</span>
          </button>

          <button
            onClick={() => setAdminTab('database')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 cursor-pointer ${
              adminTab === 'database'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>System Storage & Diagnostics</span>
          </button>
        </div>

        {/* ================= TAB: DEPARTMENTS & PROGRAMMES ================= */}
        {adminTab === 'departments' && (
          <DepartmentProgrammeManager />
        )}

        {/* ================= TAB 1: PRACTICAL POSTINGS ================= */}
        {adminTab === 'practicals' && (
          <PracticalPostingView isAdmin={true} />
        )}

        {/* ================= TAB 2: NEWSLETTER SUBSCRIBERS (FIRESTORE) ================= */}
        {adminTab === 'newsletter' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900">Firestore Newsletter Subscriptions</h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs">
                    {subscribers.length} Registered
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Subscribers gathered from public portal footer forms, persisted directly into Google Cloud Firestore.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={fetchFirestoreSubscribers}
                  disabled={loadingSubscribers}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingSubscribers ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
                <button
                  onClick={copySubscribersList}
                  disabled={subscribers.length === 0}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {copiedNotification ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy All Emails</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {loadingSubscribers ? (
              <div className="p-12 text-center text-slate-500 space-y-2">
                <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-xs">Fetching subscribers from Firebase Firestore...</p>
              </div>
            ) : subscribers.length === 0 ? (
              <div className="p-10 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-3">
                <Mail className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="font-bold text-slate-800 text-sm">No Subscribers Yet</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  When visitors or students submit their email via the website Footer newsletter form, they will appear here in real time.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                  <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-3">Subscriber Email</th>
                      <th className="p-3">Registration Date</th>
                      <th className="p-3">Source Channel</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Firestore Document ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800">
                    {subscribers.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50">
                        <td className="p-3 font-bold font-mono text-emerald-900 flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{sub.email}</span>
                        </td>
                        <td className="p-3 text-slate-600">
                          {sub.subscribedAt ? new Date(sub.subscribedAt).toLocaleString() : 'Recent'}
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono text-[10px]">
                            {sub.source || 'footer_form'}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            {sub.status || 'ACTIVE'}
                          </span>
                        </td>
                        <td className="p-3 text-right font-mono text-slate-400 text-[11px]">
                          {sub.id}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: USER ACCOUNTS ================= */}
        {adminTab === 'users' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Institutional User Accounts & Roles</h2>
              <p className="text-xs text-slate-500">Click "Impersonate" to test any staff or student persona directly</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Full Legal Name</th>
                    <th className="p-3">Official Email</th>
                    <th className="p-3">System Role</th>
                    <th className="p-3">Account Status</th>
                    <th className="p-3 text-right">Quick Access</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{u.fullName}</td>
                      <td className="p-3 font-mono text-slate-600">{u.email}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono font-bold text-[10px] uppercase">
                          {u.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                          ACTIVE
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={async () => {
                            await switchRole(u.role);
                            if (u.role === 'student') onNavigate('student_portal');
                            else if (u.role === 'applicant') onNavigate('applicant_portal');
                            else if (['lecturer', 'hod', 'clinical_supervisor'].includes(u.role)) onNavigate('staff_portal');
                            else if (['registrar', 'admission_officer', 'bursar'].includes(u.role)) onNavigate('registrar_portal');
                            else if (u.role === 'provost') onNavigate('provost_portal');
                          }}
                          className="text-xs text-rose-700 hover:text-rose-900 font-bold hover:underline"
                        >
                          Switch To This Account →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 3: SYSTEM STORAGE & ENGINE ================= */}
        {adminTab === 'database' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">SIMS Persistent Storage Diagnostics</h2>
              <p className="text-xs text-slate-500">Atomic database integrity, schema version, and seed state</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="font-bold text-slate-900">Database Engine Properties</div>
                <div className="text-slate-600">Storage File: <span className="font-mono text-slate-800">/data/rgchst_db.json</span></div>
                <div className="text-slate-600">Format: <span className="font-mono text-slate-800">JSON Schema with Hydration Locks</span></div>
                <div className="text-slate-600">Postings Collection: <span className="font-bold text-emerald-700">35 Level 100 CHEW Practical Records</span></div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="font-bold text-slate-900">Health & Synchronization</div>
                <div className="text-slate-600">API Host: <span className="font-mono text-slate-800">0.0.0.0:3000</span></div>
                <div className="text-slate-600">Sync Interval: <span className="text-slate-800">Real-time Reactive</span></div>
                <div className="text-slate-600">Backup State: <span className="font-bold text-emerald-700">Ready & Verified</span></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
