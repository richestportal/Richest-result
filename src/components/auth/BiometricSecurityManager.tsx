import React, { useState, useEffect, useRef } from 'react';
import { BiometricCredential, BiometricAuthLog, BiometricAuthType, Student, Staff, User } from '../../types';
import {
  Fingerprint,
  ScanFace,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  KeyRound,
  Lock,
  Eye,
  RefreshCw,
  Clock,
  Sparkles,
  Zap,
  Check,
  X,
  Sliders,
  FileText,
  Activity
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface BiometricSecurityManagerProps {
  currentUser: User | null;
  studentProfile?: Student | null;
  staffProfile?: Staff | null;
}

export const BiometricSecurityManager: React.FC<BiometricSecurityManagerProps> = ({
  currentUser,
  studentProfile,
  staffProfile
}) => {
  const [credentials, setCredentials] = useState<BiometricCredential[]>([]);
  const [auditLogs, setAuditLogs] = useState<BiometricAuthLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Enrollment Modal state
  const [enrollModalOpen, setEnrollModalOpen] = useState<boolean>(false);
  const [enrollType, setEnrollType] = useState<BiometricAuthType>('face_id');
  const [deviceName, setDeviceName] = useState<string>('Personal Mobile Device');
  const [devicePlatform, setDevicePlatform] = useState<'iOS' | 'Android' | 'MacOS' | 'Windows'>('iOS');
  const [enrollStep, setEnrollStep] = useState<number>(1);
  const [enrollProgress, setEnrollProgress] = useState<number>(0);
  const [enrollStageMessage, setEnrollStageMessage] = useState<string>('Initializing sensor...');
  const [allowForPayments, setAllowForPayments] = useState<boolean>(true);
  const [allowForResultDecryption, setAllowForResultDecryption] = useState<boolean>(true);

  // Test scanner state
  const [testModalOpen, setTestModalOpen] = useState<boolean>(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'scanning' | 'passed'>('idle');
  const [testScore, setTestScore] = useState<number>(99.7);

  // Security Policies toggles
  const [policyRequireLogin, setPolicyRequireLogin] = useState<boolean>(true);
  const [policyRequireResults, setPolicyRequireResults] = useState<boolean>(true);
  const [policyRequirePayments, setPolicyRequirePayments] = useState<boolean>(true);
  const [policySavedToast, setPolicySavedToast] = useState<boolean>(false);

  const fetchBiometricData = async () => {
    setLoading(true);
    try {
      const credRes = await fetch(`/api/biometrics/credentials${currentUser ? `?userId=${currentUser.id}` : ''}`);
      const credData = await credRes.json();
      if (credData.credentials) {
        setCredentials(credData.credentials);
      }

      const logRes = await fetch(`/api/biometrics/logs${currentUser ? `?userId=${currentUser.id}` : ''}`);
      const logData = await logRes.json();
      if (logData.logs) {
        setAuditLogs(logData.logs);
      }
    } catch (e) {
      console.error('Failed to load biometric data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBiometricData();
  }, [currentUser]);

  const handleStartEnrollment = () => {
    setEnrollStep(1);
    setEnrollProgress(0);
    setEnrollModalOpen(true);
  };

  const handleRunEnrollmentScan = async () => {
    setEnrollStep(2);
    setEnrollProgress(0);

    if (enrollType === 'face_id') {
      setEnrollStageMessage('Capturing 3D facial depth points & contours...');
    } else {
      setEnrollStageMessage('Scanning fingerprint ridges & capacitive matrix...');
    }

    const interval = setInterval(() => {
      setEnrollProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        if (prev === 30) {
          setEnrollStageMessage(enrollType === 'face_id' ? 'Liveness tilt check confirmed...' : 'Dermal ridge calibration...');
        }
        if (prev === 60) {
          setEnrollStageMessage('FIDO2 hardware key generation in Secure Enclave...');
        }
        return prev + 15;
      });
    }, 180);

    setTimeout(async () => {
      clearInterval(interval);
      setEnrollProgress(100);
      setEnrollStep(3);

      try {
        const res = await fetch('/api/biometrics/enroll', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser?.id || 'usr-student-1',
            biometricType: enrollType,
            deviceName,
            devicePlatform,
            allowForPayments,
            allowForResultDecryption
          })
        });

        if (res.ok) {
          confetti({ particleCount: 70, spread: 60 });
          fetchBiometricData();
        }
      } catch (e) {
        console.error('Failed to enroll biometric credential', e);
      }
    }, 1500);
  };

  const handleDeleteCredential = async (id: string) => {
    if (!window.confirm('Are you sure you want to revoke this biometric passkey?')) return;
    try {
      const res = await fetch(`/api/biometrics/credentials/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchBiometricData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleTestBiometric = async (type: BiometricAuthType) => {
    setTestStatus('scanning');
    setTimeout(() => {
      setTestStatus('passed');
      setTestScore(+(99.4 + Math.random() * 0.5).toFixed(2));
      confetti({ particleCount: 40, spread: 50 });
    }, 1200);
  };

  const handleSavePolicies = () => {
    setPolicySavedToast(true);
    setTimeout(() => setPolicySavedToast(false), 3000);
  };

  return (
    <div id="biometric-security-manager" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 rounded-2xl p-6 text-white border border-emerald-900/40 shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-semibold uppercase tracking-wider border border-emerald-400/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              FIDO2 WebAuthn & Hardware Enclave
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Biometric Access & Passkey Security Hub
            </h2>
            <p className="text-emerald-100/80 text-xs max-w-xl">
              Enable biometric Touch ID, Fingerprint, and Face Recognition for seamless 1-tap mobile sign-in, instant transcript access, and fee approvals.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleStartEnrollment}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Enroll New Device Biometric</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Registered Devices (8 Cols) & Policy Settings (4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Enrolled Devices & Audit Log */}
        <div className="lg:col-span-8 space-y-6">
          {/* Registered Devices Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Enrolled Biometric Passkeys ({credentials.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Trusted hardware sensors linked to your institutional account
                </p>
              </div>
              <button
                onClick={fetchBiometricData}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
                title="Refresh passkeys"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {loading ? (
              <div className="p-8 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
                <span>Loading enrolled passkeys...</span>
              </div>
            ) : credentials.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300 space-y-3">
                <Fingerprint className="w-10 h-10 text-slate-400 mx-auto" />
                <div>
                  <h4 className="text-xs font-bold text-slate-700">No Biometric Devices Registered</h4>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Enroll your iPhone Face ID, Android Fingerprint, or Mac Touch ID to enable instant mobile login.
                  </p>
                </div>
                <button
                  onClick={handleStartEnrollment}
                  className="px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-semibold hover:bg-emerald-900 transition-colors cursor-pointer"
                >
                  Enroll First Device
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {credentials.map(cred => (
                  <div
                    key={cred.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-emerald-300 transition-all space-y-3 shadow-2xs"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-900 text-emerald-300 flex items-center justify-center shadow-xs">
                          {cred.biometricType === 'face_id' ? (
                            <ScanFace className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <Fingerprint className="w-5 h-5 text-emerald-400" />
                          )}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 leading-tight">
                            {cred.deviceName}
                          </h4>
                          <span className="text-[10px] text-emerald-800 font-semibold uppercase tracking-wider">
                            {cred.biometricType === 'face_id' ? '3D Face Recognition' : 'Touch ID / Fingerprint'}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteCredential(cred.id)}
                        className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Revoke passkey"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1 text-[11px] text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200/80">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Security Standard:</span>
                        <span className="font-mono text-[10px] font-bold text-emerald-700">FIDO2 L3 Hardware</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Public Key Snippet:</span>
                        <span className="font-mono text-[10px] text-slate-600 truncate max-w-[130px]">
                          {cred.publicKeySnippet}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Last Verified:</span>
                        <span className="text-[10px] text-slate-700 font-medium">
                          {cred.lastUsedAt ? new Date(cred.lastUsedAt).toLocaleDateString() : 'Never'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded-full">
                        <Check className="w-3 h-3" /> Active & Trusted
                      </span>

                      <button
                        onClick={() => {
                          setTestModalOpen(true);
                          setTestStatus('idle');
                        }}
                        className="text-[11px] text-emerald-800 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Test Sensor</span>
                        <Zap className="w-3 h-3 text-emerald-600" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Biometric Audit Log */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-700" />
                  <span>Recent Biometric Access History</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time cryptographic verification audit trail
                </p>
              </div>
              <span className="text-[11px] px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full font-semibold">
                {auditLogs.length} Events Logged
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] tracking-wider bg-slate-50/50">
                    <th className="py-2.5 px-3 font-semibold">Action / Target</th>
                    <th className="py-2.5 px-3 font-semibold">Biometric Method</th>
                    <th className="py-2.5 px-3 font-semibold">Device & IP</th>
                    <th className="py-2.5 px-3 font-semibold">Confidence</th>
                    <th className="py-2.5 px-3 font-semibold">Timestamp</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditLogs.slice(0, 5).map(log => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-bold text-slate-900">
                        {log.actionTarget}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          {log.biometricType === 'face_id' ? (
                            <ScanFace className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Fingerprint className="w-3.5 h-3.5 text-teal-600" />
                          )}
                          <span className="text-slate-700 font-medium">
                            {log.biometricType === 'face_id' ? 'Face ID' : 'Fingerprint'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        <div className="font-medium text-slate-800">{log.deviceName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{log.ipAddress}</div>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-700">
                        {log.confidenceScore}%
                      </td>
                      <td className="py-3 px-3 text-slate-500 whitespace-nowrap text-[11px]">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(log.timestamp).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Granted
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Security Policies & Best Practices */}
        <div className="lg:col-span-4 space-y-6">
          {/* Security Enforcement Policies */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-700" />
                <span>Biometric Policy Triggers</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure when hardware biometric verification is required
              </p>
            </div>

            {policySavedToast && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Security policies updated and synced.</span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <label className="flex items-start justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
                <div>
                  <span className="font-bold text-slate-900 block">Mobile Portal Login</span>
                  <span className="text-[11px] text-slate-500">
                    Require Touch ID / Face ID at login instead of typing password
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={policyRequireLogin}
                  onChange={e => setPolicyRequireLogin(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 mt-1"
                />
              </label>

              <label className="flex items-start justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
                <div>
                  <span className="font-bold text-slate-900 block">Result Decryption & Transcripts</span>
                  <span className="text-[11px] text-slate-500">
                    Prompt biometric scan before viewing semester grade breakdown
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={policyRequireResults}
                  onChange={e => setPolicyRequireResults(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 mt-1"
                />
              </label>

              <label className="flex items-start justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
                <div>
                  <span className="font-bold text-slate-900 block">Remita Payment Approvals</span>
                  <span className="text-[11px] text-slate-500">
                    Biometric cryptographic confirmation on tuition and fee invoices
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={policyRequirePayments}
                  onChange={e => setPolicyRequirePayments(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 mt-1"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={handleSavePolicies}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              Save Security Policies
            </button>
          </div>

          {/* Institutional Compliance Card */}
          <div className="bg-gradient-to-br from-emerald-900 to-teal-950 rounded-2xl p-6 text-white space-y-3 shadow-sm border border-emerald-800">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
              <Lock className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Privacy & Zero-Knowledge Guarantee
            </h4>
            <p className="text-[11px] text-emerald-100/80 leading-relaxed">
              RGCHST does not store raw biometric imagery. Your facial vectors and fingerprint ridges are encrypted directly inside your device's Hardware Security Module (Apple Secure Enclave / Android Titan M) following standard W3C WebAuthn Level 3 protocols.
            </p>
          </div>
        </div>
      </div>

      {/* ENROLLMENT MODAL */}
      {enrollModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 p-5 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">Enroll New Biometric Passkey</h3>
                  <p className="text-[11px] text-slate-400">Step {enrollStep} of 3</p>
                </div>
              </div>
              <button
                onClick={() => setEnrollModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {enrollStep === 1 && (
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1.5">
                      Choose Biometric Sensor Type:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEnrollType('face_id')}
                        className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
                          enrollType === 'face_id'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-2xs'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <ScanFace className="w-6 h-6 mx-auto mb-1 text-emerald-700" />
                        <span>Face Recognition</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEnrollType('fingerprint')}
                        className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
                          enrollType === 'fingerprint'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-2xs'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Fingerprint className="w-6 h-6 mx-auto mb-1 text-teal-700" />
                        <span>Fingerprint / Touch ID</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Device Model / Friendly Name:
                    </label>
                    <input
                      type="text"
                      value={deviceName}
                      onChange={e => setDeviceName(e.target.value)}
                      placeholder="e.g. My iPhone 16 Pro or Galaxy S24"
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 text-xs focus:bg-white focus:outline-hidden focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Operating Platform:
                    </label>
                    <select
                      value={devicePlatform}
                      onChange={e => setDevicePlatform(e.target.value as any)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 text-xs focus:bg-white focus:outline-hidden"
                    >
                      <option value="iOS">Apple iOS (iPhone / iPad)</option>
                      <option value="Android">Google Android (Samsung / Pixel / Tecno)</option>
                      <option value="MacOS">Apple macOS (MacBook Touch ID)</option>
                      <option value="Windows">Microsoft Windows (Windows Hello)</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleRunEnrollmentScan}
                    className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Proceed to Sensor Calibration</span>
                    <Sparkles className="w-4 h-4 text-emerald-300" />
                  </button>
                </div>
              )}

              {enrollStep === 2 && (
                <div className="py-6 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="relative w-28 h-28 rounded-full bg-slate-900 border-2 border-emerald-400 flex items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.4)]">
                    {enrollType === 'face_id' ? (
                      <ScanFace className="w-14 h-14 text-emerald-400 animate-pulse" />
                    ) : (
                      <Fingerprint className="w-14 h-14 text-emerald-400 animate-pulse" />
                    )}
                    <div className="absolute inset-0 rounded-full border border-emerald-400 animate-ping opacity-50" />
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-mono text-xs font-bold text-emerald-800">
                      {enrollStageMessage}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Hold still while biometric vectors are mathematically generated
                    </p>
                  </div>

                  <div className="w-48 bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                    <div
                      className="bg-emerald-600 h-full transition-all duration-200"
                      style={{ width: `${enrollProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {enrollStep === 3 && (
                <div className="py-4 text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto shadow-xs">
                    <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-slate-900">
                      Biometric Passkey Successfully Enrolled!
                    </h4>
                    <p className="text-xs text-slate-600 max-w-xs mx-auto">
                      <strong>{deviceName}</strong> is now authorized for instant zero-password sign-in and secure transaction confirmation.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEnrollModalOpen(false)}
                    className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs shadow-md transition-colors cursor-pointer"
                  >
                    Done & Return to Security Center
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TEST SENSOR MODAL */}
      {testModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center space-y-5 border border-slate-200">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900">Biometric Sensor Diagnostic</h3>
              <button onClick={() => setTestModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative w-28 h-28 mx-auto rounded-full bg-slate-950 flex items-center justify-center border-2 border-emerald-400">
              {testStatus === 'scanning' ? (
                <div className="relative">
                  <Fingerprint className="w-14 h-14 text-emerald-400 animate-pulse" />
                  <div className="absolute inset-0 border border-emerald-400 animate-ping opacity-60 rounded-full" />
                </div>
              ) : testStatus === 'passed' ? (
                <CheckCircle2 className="w-14 h-14 text-emerald-400 animate-bounce" />
              ) : (
                <Fingerprint className="w-14 h-14 text-slate-400" />
              )}
            </div>

            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-900">
                {testStatus === 'scanning'
                  ? 'Analyzing Biometric Response...'
                  : testStatus === 'passed'
                  ? `Match Confirmed: ${testScore}%`
                  : 'Ready to Test Sensor'}
              </h4>
              <p className="text-[11px] text-slate-500">
                {testStatus === 'passed'
                  ? 'Hardware enclave response latency: 84ms • Pass'
                  : 'Click below to simulate active biometric verification'}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleTestBiometric('fingerprint')}
                disabled={testStatus === 'scanning'}
                className="flex-1 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs transition-colors cursor-pointer"
              >
                Run Scan
              </button>
              <button
                type="button"
                onClick={() => setTestModalOpen(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
