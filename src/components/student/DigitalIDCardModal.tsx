import React, { useState } from 'react';
import {
  CreditCard,
  QrCode,
  RotateCw,
  Printer,
  ShieldCheck,
  Download,
  CheckCircle2,
  X,
  Sparkles,
  Phone,
  Lock,
  Building2
} from 'lucide-react';
import { Student } from '../../types';
import { OfficialSealLogo } from '../common/OfficialSealLogo';
import { QRCodeDisplay } from '../common/QRCodeDisplay';

interface DigitalIDCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  student?: Partial<Student>;
}

export const DigitalIDCardModal: React.FC<DigitalIDCardModalProps> = ({
  isOpen,
  onClose,
  student
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [scanVerified, setScanVerified] = useState(false);

  if (!isOpen) return null;

  const studentData = {
    fullName: student?.fullName || 'Maryam Bello Kabir',
    matricNumber: student?.matricNumber || 'RGCHST/CHEW/2024/088',
    department: 'Community Health Science',
    programme: 'Community Health Extension Worker (ND CHEW)',
    level: student?.level || 200,
    session: '2026/2027 Session',
    bloodGroup: student?.bloodGroup || 'O+',
    genotype: student?.genotype || 'AA',
    passportUrl: student?.passportUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    emergencyContact: '+234 803 456 7890',
    issueDate: 'OCT 2024',
    expiryDate: 'NOV 2027',
    cardSerial: 'RIG-ID-2026-98124'
  };

  const qrDataPayload = JSON.stringify({
    institution: 'RIGCHEST KANO',
    matric: studentData.matricNumber,
    name: studentData.fullName,
    prog: studentData.programme,
    status: 'ACTIVE_STUDENT',
    session: studentData.session,
    verifiedSecurityHash: 'e79f01a3b8c2d4'
  });

  const handleSimulateScan = () => {
    setScanVerified(true);
    setTimeout(() => setScanVerified(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative border border-slate-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-lg">
                Official Digital Student Smart ID
              </h3>
              <p className="text-xs text-slate-500">
                Encrypted biometric student pass for campus turnstiles & hospital wards
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors font-bold"
          >
            ✕
          </button>
        </div>

        {/* Scan verification notice */}
        {scanVerified && (
          <div className="p-3 bg-emerald-600 text-white text-xs font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg animate-bounce">
            <CheckCircle2 className="w-4 h-4" />
            <span>Campus Gate & Clinical Ward Access GRANTED (Security Pass Valid)</span>
          </div>
        )}

        {/* 3D Smart Card Container */}
        <div className="flex justify-center">
          <div className="w-full max-w-[420px] aspect-[1.58/1] relative select-none cursor-pointer group" onClick={() => setIsFlipped(!isFlipped)}>
            
            {/* FRONT OF CARD */}
            {!isFlipped ? (
              <div className="w-full h-full rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-emerald-950 text-white p-4 sm:p-5 shadow-2xl border-2 border-emerald-400/40 relative overflow-hidden flex flex-col justify-between">
                {/* Background holographic watermark */}
                <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:12px_12px] opacity-10 pointer-events-none" />
                <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
                
                {/* Top Card Header */}
                <div className="flex items-center justify-between border-b border-emerald-500/30 pb-2 relative z-10">
                  <div className="flex items-center gap-2">
                    <OfficialSealLogo size="sm" />
                    <div>
                      <h4 className="font-black text-[11px] sm:text-xs text-white uppercase tracking-tight leading-none">
                        Richest Gerawa College
                      </h4>
                      <p className="text-[8px] sm:text-[9px] font-bold text-emerald-300 uppercase tracking-wide leading-tight">
                        Of Health Sciences & Technology Kano
                      </p>
                    </div>
                  </div>
                  <span className="text-[8px] font-black uppercase text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/50">
                    STUDENT SMART ID
                  </span>
                </div>

                {/* Center Content: Photo, Details & QR */}
                <div className="grid grid-cols-12 gap-3 items-center relative z-10 my-auto">
                  {/* Photo Left */}
                  <div className="col-span-4 flex flex-col items-center">
                    <div className="w-20 h-24 rounded-xl overflow-hidden border-2 border-emerald-400 shadow-md bg-slate-800">
                      <img
                        src={studentData.passportUrl}
                        alt={studentData.fullName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-[8px] font-bold text-emerald-300 mt-1 uppercase">
                      LEVEL: {studentData.level}
                    </span>
                  </div>

                  {/* Student Details Center */}
                  <div className="col-span-5 space-y-1">
                    <div>
                      <span className="text-[8px] text-slate-400 uppercase font-semibold">Name</span>
                      <p className="font-black text-xs text-white uppercase leading-tight truncate">
                        {studentData.fullName}
                      </p>
                    </div>

                    <div>
                      <span className="text-[8px] text-slate-400 uppercase font-semibold">Matric No</span>
                      <p className="font-mono font-bold text-[11px] text-emerald-300 leading-none">
                        {studentData.matricNumber}
                      </p>
                    </div>

                    <div>
                      <span className="text-[8px] text-slate-400 uppercase font-semibold">Programme</span>
                      <p className="font-bold text-[9px] text-slate-200 leading-tight">
                        {studentData.programme}
                      </p>
                    </div>

                    <div className="flex gap-3 text-[8px] text-slate-300 pt-0.5">
                      <span>Blood: <strong className="text-white">{studentData.bloodGroup}</strong></span>
                      <span>Genotype: <strong className="text-white">{studentData.genotype}</strong></span>
                    </div>
                  </div>

                  {/* QR Code Right */}
                  <div className="col-span-3 flex flex-col items-center justify-center">
                    <div className="p-1 bg-white rounded-lg shadow-sm">
                      <QRCodeDisplay value={qrDataPayload} size={64} />
                    </div>
                    <span className="text-[7px] text-slate-400 font-mono mt-1 text-center">
                      SCAN FOR ACCESS
                    </span>
                  </div>
                </div>

                {/* Bottom Card Footer */}
                <div className="flex items-center justify-between text-[8px] text-slate-400 border-t border-emerald-500/20 pt-1.5 relative z-10">
                  <span>Serial: <strong className="font-mono text-slate-300">{studentData.cardSerial}</strong></span>
                  <span className="text-emerald-400 font-bold">{studentData.session}</span>
                  <span>Exp: <strong className="text-slate-300">{studentData.expiryDate}</strong></span>
                </div>
              </div>
            ) : (
              /* BACK OF CARD */
              <div className="w-full h-full rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-4 sm:p-5 shadow-2xl border-2 border-slate-600 relative overflow-hidden flex flex-col justify-between">
                
                {/* Magnetic Strip Header */}
                <div className="h-6 w-full bg-slate-950 rounded -mx-1" />

                {/* Security Rules Text */}
                <div className="space-y-1 text-[8px] text-slate-300 leading-relaxed">
                  <p className="font-bold text-white uppercase text-[9px]">
                    Official Terms & Verification Conditions:
                  </p>
                  <p>
                    1. This Digital Smart ID card remains the property of Richest Gerawa College of Health Sciences and Technology Kano (RIGCHEST).
                  </p>
                  <p>
                    2. Must be presented upon request to Campus Security, E-Library turnstiles, CBT Examination Halls, and Clinical Hospital Preceptors.
                  </p>
                  <p>
                    3. If found, please return to the Office of the Registrar, Campus Main Gate, or call Security Helpline.
                  </p>
                </div>

                {/* Signature and Emergency Helpline */}
                <div className="flex items-center justify-between border-t border-slate-700 pt-2 text-[8px]">
                  <div>
                    <span className="text-slate-400">Emergency / Security Helpline:</span>
                    <p className="font-bold text-emerald-400 flex items-center gap-1">
                      <Phone className="w-2.5 h-2.5" /> +234 803 123 4567
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="font-serif italic font-bold text-slate-300 text-[10px]">
                      H. S. Danbaba (Registrar)
                    </div>
                    <span className="text-[7px] text-slate-400 block uppercase">Authorised Signature</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Card Control Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            onClick={() => setIsFlipped(!isFlipped)}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-2 transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Flip to {isFlipped ? 'Front View' : 'Back View'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSimulateScan}
              className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-300 flex items-center gap-1.5 transition-colors"
            >
              <QrCode className="w-3.5 h-3.5 text-emerald-600" />
              <span>Simulate Gate Scan</span>
            </button>

            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save Badge</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
