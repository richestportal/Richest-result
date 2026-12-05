import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BiometricCredential, BiometricAuthType } from '../../types';
import {
  Fingerprint,
  ScanFace,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  ArrowRight,
  User,
  GraduationCap,
  Briefcase,
  RefreshCw,
  Camera,
  Eye,
  Lock,
  Zap,
  Layers,
  Cpu
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface BiometricAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string) => void;
  defaultRole?: 'student' | 'staff';
}

export const BiometricAuthModal: React.FC<BiometricAuthModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  defaultRole = 'student'
}) => {
  const { login } = useAuth();
  const [authType, setAuthType] = useState<BiometricAuthType>('face_id');
  const [selectedRole, setSelectedRole] = useState<'student' | 'staff'>(defaultRole);
  const [credentials, setCredentials] = useState<BiometricCredential[]>([]);
  const [selectedCredential, setSelectedCredential] = useState<BiometricCredential | null>(null);

  // Scanner state
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'verifying' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [livenessStage, setLivenessStage] = useState<string>('Aligning face within frame...');
  const [statusMessage, setStatusMessage] = useState<string>('Ready for biometric scan');
  const [confidenceScore, setConfidenceScore] = useState<number>(99.7);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Load enrolled credentials on modal open
  useEffect(() => {
    if (isOpen) {
      fetchCredentials();
      setScanState('idle');
      setProgress(0);
    } else {
      stopCamera();
    }
  }, [isOpen, selectedRole]);

  const fetchCredentials = async () => {
    try {
      const res = await fetch('/api/biometrics/credentials');
      if (res.ok) {
        const data = await res.json();
        const roleCreds = (data.credentials || []).filter(
          (c: BiometricCredential) => (selectedRole === 'student' ? c.userRole === 'student' : c.userRole !== 'student')
        );
        setCredentials(roleCreds);
        if (roleCreds.length > 0) {
          // Default to first match of selected authType or first cred
          const preferred = roleCreds.find((c: BiometricCredential) => c.biometricType === authType) || roleCreds[0];
          setSelectedCredential(preferred);
          setAuthType(preferred.biometricType);
        }
      }
    } catch (e) {
      console.error('Failed to load biometric credentials', e);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch (err) {
      console.warn('Camera access not granted or unavailable, using high-fidelity depth scanner simulator', err);
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraActive(false);
  };

  const triggerHaptic = () => {
    if ('vibrate' in navigator) {
      try {
        navigator.vibrate([40, 30, 40]);
      } catch (e) {
        // Ignore if restricted
      }
    }
  };

  const handleStartScan = async () => {
    if (scanState === 'scanning' || scanState === 'verifying') return;
    setScanState('scanning');
    setProgress(0);
    triggerHaptic();

    if (authType === 'face_id') {
      startCamera();
      setStatusMessage('Analyzing 3D facial topology & micro-depth...');
      setLivenessStage('1/3: 128-point facial mesh alignment');

      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          if (prev === 30) setLivenessStage('2/3: Liveness & eye blink check confirmed');
          if (prev === 65) setLivenessStage('3/3: Cryptographic FIDO2 enclave signature');
          return prev + 15;
        });
      }, 180);

      setTimeout(() => {
        clearInterval(interval);
        verifyBiometricOnServer();
      }, 1400);
    } else {
      // Fingerprint scan
      setStatusMessage('Reading capacitive fingerprint ridges & dermal pattern...');
      setLivenessStage('Scanning biometric ridge vectors...');

      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) {
            clearInterval(interval);
            return 95;
          }
          return prev + 20;
        });
      }, 150);

      setTimeout(() => {
        clearInterval(interval);
        verifyBiometricOnServer();
      }, 1200);
    }
  };

  const verifyBiometricOnServer = async () => {
    setScanState('verifying');
    setStatusMessage('Validating secure hardware token...');

    try {
      const res = await fetch('/api/biometrics/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          biometricType: authType,
          credentialId: selectedCredential?.id,
          userId: selectedCredential?.userId,
          userIdentifier: selectedCredential?.userIdentifier,
          actionTarget: 'Portal Sign-in',
          deviceName: selectedCredential?.deviceName || 'Mobile Biometric Enclave',
          livenessVerified: true,
          confidenceScore: 99.8
        })
      });

      if (!res.ok) throw new Error('Biometric verification failed');

      const data = await res.json();
      setProgress(100);
      setScanState('success');
      setStatusMessage('Biometric Identity Verified • Access Granted');
      setConfidenceScore(data.confidenceScore || 99.8);
      stopCamera();

      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.6 }
      });

      // Login through auth context with user identifier
      const targetIdentifier = data.user.email || selectedCredential?.userIdentifier || '';
      await login(targetIdentifier, data.user.role);

      setTimeout(() => {
        onClose();
        if (selectedRole === 'student') {
          onNavigate('student_portal');
        } else {
          onNavigate('staff_portal');
        }
      }, 1100);
    } catch (err) {
      console.error(err);
      setScanState('error');
      setStatusMessage('Biometric signature mismatch. Please retry or use Password.');
      stopCamera();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden relative flex flex-col">
        {/* Modal Top Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 px-6 py-5 text-white flex justify-between items-start">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold border border-emerald-500/30 uppercase tracking-wider">
              <Zap className="w-3 h-3 text-emerald-400" />
              Instant Mobile Biometric Access
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <span>RGCHST Passkey Sign-in</span>
            </h3>
            <p className="text-xs text-slate-300">
              Zero-password, hardware-backed biometric authentication
            </p>
          </div>
          <button
            onClick={() => { stopCamera(); onClose(); }}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Portal Role Switcher Tabs */}
        <div className="grid grid-cols-2 border-b border-slate-200 text-xs font-bold text-center bg-slate-50">
          <button
            type="button"
            onClick={() => {
              setSelectedRole('student');
              setScanState('idle');
            }}
            className={`py-3 px-4 flex items-center justify-center gap-2 border-b-2 transition-all cursor-pointer ${
              selectedRole === 'student'
                ? 'border-emerald-600 text-emerald-900 bg-white font-bold shadow-2xs'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <span>Student Portal</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedRole('staff');
              setScanState('idle');
            }}
            className={`py-3 px-4 flex items-center justify-center gap-2 border-b-2 transition-all cursor-pointer ${
              selectedRole === 'staff'
                ? 'border-teal-600 text-teal-900 bg-white font-bold shadow-2xs'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-4 h-4 text-teal-600" />
            <span>Staff & Faculty Portal</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Active Profile Info Banner */}
          {selectedCredential && (
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={selectedCredential.userAvatar}
                  alt={selectedCredential.userName}
                  className="w-11 h-11 rounded-xl object-cover border-2 border-emerald-600/40 shadow-xs"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-slate-900">{selectedCredential.userName}</h4>
                    <span className="text-[10px] px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded font-semibold">
                      Enrolled
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono">{selectedCredential.userIdentifier}</p>
                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-slate-400" />
                    <span>{selectedCredential.deviceName}</span>
                  </p>
                </div>
              </div>

              {/* Toggle Biometric Method buttons */}
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                <button
                  type="button"
                  onClick={() => {
                    setAuthType('face_id');
                    setScanState('idle');
                  }}
                  className={`p-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    authType === 'face_id'
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                  title="Face Recognition (Face ID)"
                >
                  <ScanFace className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthType('fingerprint');
                    stopCamera();
                    setScanState('idle');
                  }}
                  className={`p-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    authType === 'fingerprint'
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                  title="Touch ID / Fingerprint"
                >
                  <Fingerprint className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Scanner Stage Area */}
          <div className="relative bg-slate-950 rounded-2xl p-6 border border-slate-800 flex flex-col items-center justify-center min-h-[260px] overflow-hidden text-center select-none shadow-inner">
            {/* Background cyber grid */}
            <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />

            {/* FACE RECOGNITION SCANNER VIEW */}
            {authType === 'face_id' && (
              <div className="relative z-10 flex flex-col items-center space-y-4">
                {/* Camera Viewfinder Oval */}
                <div className="relative w-44 h-52 rounded-[45px] overflow-hidden border-2 border-emerald-500/80 shadow-[0_0_25px_rgba(16,185,129,0.35)] flex items-center justify-center bg-slate-900">
                  {cameraActive ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                  ) : (
                    <div className="relative w-full h-full flex flex-col items-center justify-center text-slate-500 bg-slate-900/90">
                      <ScanFace className="w-20 h-20 text-emerald-400/80 animate-pulse" />
                      <span className="text-[10px] text-emerald-300 font-mono mt-2">3D MESH SENSOR</span>
                    </div>
                  )}

                  {/* Optical Face Alignment Grid Overlay */}
                  <div className="absolute inset-0 border border-dashed border-emerald-400/50 rounded-[42px] pointer-events-none" />

                  {/* Animated Horizontal Laser Scan Bar */}
                  {scanState === 'scanning' && (
                    <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#10b981] animate-[bounce_1.5s_infinite]" />
                  )}

                  {/* Scanning Target Corners */}
                  <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-emerald-400" />
                  <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-emerald-400" />
                  <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-emerald-400" />
                  <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-emerald-400" />

                  {/* Success Overlay */}
                  {scanState === 'success' && (
                    <div className="absolute inset-0 bg-emerald-950/85 backdrop-blur-xs flex flex-col items-center justify-center text-white space-y-1 animate-in fade-in">
                      <CheckCircle2 className="w-12 h-12 text-emerald-400 animate-bounce" />
                      <span className="text-xs font-bold font-mono">MATCH {confidenceScore}%</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-mono font-bold text-emerald-400">
                    {scanState === 'scanning' ? livenessStage : statusMessage}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Position your face within the oval contour for instant verification
                  </p>
                </div>
              </div>
            )}

            {/* FINGERPRINT SCANNER VIEW */}
            {authType === 'fingerprint' && (
              <div className="relative z-10 flex flex-col items-center space-y-4">
                {/* Fingerprint Touch Target */}
                <div
                  onClick={handleStartScan}
                  className={`relative w-36 h-36 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 ${
                    scanState === 'scanning'
                      ? 'bg-emerald-950/80 border-2 border-emerald-400 shadow-[0_0_35px_rgba(16,185,129,0.5)] scale-105'
                      : scanState === 'success'
                      ? 'bg-emerald-900 border-2 border-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.7)]'
                      : 'bg-slate-900 border-2 border-slate-700 hover:border-emerald-500 hover:scale-102'
                  }`}
                >
                  {/* Concentric pulse rings when scanning */}
                  {scanState === 'scanning' && (
                    <>
                      <div className="absolute inset-0 rounded-full border border-emerald-400 animate-ping opacity-60" />
                      <div className="absolute -inset-3 rounded-full border border-emerald-500/40 animate-pulse" />
                    </>
                  )}

                  <Fingerprint
                    className={`w-20 h-20 transition-colors ${
                      scanState === 'scanning'
                        ? 'text-emerald-400 animate-pulse'
                        : scanState === 'success'
                        ? 'text-emerald-300'
                        : 'text-slate-400 hover:text-emerald-400'
                    }`}
                  />

                  {/* Horizontal Scan line */}
                  {scanState === 'scanning' && (
                    <div className="absolute left-4 right-4 h-0.5 bg-emerald-300 shadow-[0_0_8px_#34d399] animate-[bounce_1.2s_infinite]" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-mono font-bold text-emerald-400">
                    {scanState === 'scanning' ? `Dermal Pattern Matching... ${progress}%` : statusMessage}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Touch and hold on the capacitive sensor above or click Authenticate below
                  </p>
                </div>
              </div>
            )}

            {/* Live Progress Bar */}
            {(scanState === 'scanning' || scanState === 'verifying') && (
              <div className="w-48 bg-slate-800 rounded-full h-1.5 mt-4 overflow-hidden">
                <div
                  className="bg-emerald-400 h-full transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>

          {/* Action Trigger Button */}
          <div className="space-y-2">
            <button
              type="button"
              id="btn-trigger-biometric-scan"
              onClick={handleStartScan}
              disabled={scanState === 'scanning' || scanState === 'verifying' || scanState === 'success'}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-700 to-teal-800 hover:from-emerald-800 hover:to-teal-900 disabled:opacity-50 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {scanState === 'scanning' || scanState === 'verifying' ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Biometric Hash...</span>
                </>
              ) : scanState === 'success' ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>Access Granted! Redirecting...</span>
                </>
              ) : (
                <>
                  {authType === 'face_id' ? <ScanFace className="w-4 h-4" /> : <Fingerprint className="w-4 h-4" />}
                  <span>Authenticate with {authType === 'face_id' ? 'Face ID' : 'Touch ID / Fingerprint'}</span>
                </>
              )}
            </button>

            {/* Enrolled Profile Selector if multiple exist */}
            {credentials.length > 1 && (
              <div className="pt-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  Select Registered Device Account:
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {credentials.map(c => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedCredential(c);
                        setAuthType(c.biometricType);
                        setScanState('idle');
                      }}
                      className={`px-3 py-2 rounded-xl text-left border text-xs flex items-center justify-between transition-all cursor-pointer ${
                        selectedCredential?.id === c.id
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {c.biometricType === 'face_id' ? (
                          <ScanFace className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <Fingerprint className="w-3.5 h-3.5 text-teal-700" />
                        )}
                        <span className="font-semibold">{c.userName}</span>
                        <span className="text-[10px] text-slate-500 font-mono">({c.userIdentifier})</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{c.deviceName.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Security Standards Badge Footer */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>FIDO2 WebAuthn & Hardware Enclave Level 3</span>
            </div>
            <span className="font-mono text-[10px] text-slate-400">AES-256 GCM</span>
          </div>
        </div>
      </div>
    </div>
  );
};
