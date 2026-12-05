import React, { useState } from 'react';
import { Applicant } from '../../types';
import {
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  FileText,
  Eye,
  Award,
  Send,
  Printer,
  Calendar,
  Building2,
  Mail,
  Phone,
  UserCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ApplicantReviewModalProps {
  applicant: Applicant;
  onClose: () => void;
  onUpdated: () => void;
}

export const ApplicantReviewModal: React.FC<ApplicantReviewModalProps> = ({
  applicant,
  onClose,
  onUpdated
}) => {
  const [status, setStatus] = useState(applicant.status);
  const [remarks, setRemarks] = useState(applicant.reviewNotes || '');
  const [assignedMatric, setAssignedMatric] = useState(applicant.assignedMatricNumber || '');
  const [saving, setSaving] = useState(false);
  const [activeDoc, setActiveDoc] = useState<string | null>(null);

  const handleDecision = async (newStatus: string) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admissions/review-decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantId: applicant.id,
          status: newStatus,
          remarks,
          assignedMatricNumber: newStatus === 'admitted' ? (assignedMatric || `RGCHST/2026/${applicant.applicationNumber.replace(/[^0-9]/g, '').slice(-4) || '1001'}`) : undefined
        })
      });

      if (res.ok) {
        if (newStatus === 'admitted') {
          confetti({ particleCount: 80, spread: 70 });
        }
        onUpdated();
        onClose();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyDocument = async (docId: string, docStatus: 'verified' | 'rejected') => {
    try {
      await fetch('/api/admin/applicant/verify-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantId: applicant.id,
          docId,
          status: docStatus,
          reviewNotes: docStatus === 'verified' ? 'Original document authenticated by Admissions Registry' : 'Unclear scan; please upload higher resolution copy'
        })
      });
      onUpdated();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 my-8 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-start border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-black uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                {applicant.applicationNumber}
              </span>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded capitalize ${
                applicant.status === 'admitted'
                  ? 'bg-emerald-100 text-emerald-800'
                  : applicant.status === 'under_review'
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-slate-100 text-slate-700'
              }`}>
                {applicant.status.replace('_', ' ')}
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 mt-1">{applicant.fullName}</h2>
            <p className="text-xs text-slate-500">
              Target Course: <strong>{applicant.programmeId}</strong> • State: {applicant.stateOfOrigin} ({applicant.lga})
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Candidate Overview Card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <p className="text-slate-500">Email Address:</p>
            <p className="font-semibold text-slate-900">{applicant.email}</p>
          </div>
          <div>
            <p className="text-slate-500">Phone Number:</p>
            <p className="font-semibold text-slate-900">{applicant.phone}</p>
          </div>
          <div>
            <p className="text-slate-500">O-Level Examination:</p>
            <p className="font-semibold text-slate-900">{applicant.examType} ({applicant.examYear}) - {applicant.examNumber}</p>
          </div>
          <div>
            <p className="text-slate-500">Application Fee:</p>
            <p className="font-bold text-emerald-700 font-mono">PAID (₦10,000 - {applicant.applicationFeeRef})</p>
          </div>
        </div>

        {/* O-Level Breakdown */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            O-Level Verified Subjects & Grades
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {applicant.oLevelSubjects.map((sub, idx) => (
              <div key={idx} className="p-2.5 rounded-lg border border-slate-200 bg-white flex justify-between items-center text-xs">
                <span className="text-slate-700 font-medium truncate">{sub.subject}</span>
                <span className="font-mono font-black text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  {sub.grade}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Uploaded Documents List & Verification */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Uploaded Credentials & Digital Verification
          </h3>
          <div className="space-y-2">
            {[
              { id: 'doc-pass', title: 'Passport Photograph', url: applicant.passportUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200', type: 'image' },
              { id: 'doc-olevel', title: 'O-Level Examination Result Statement', url: 'https://documents.rgchst.edu.ng/olevel.pdf', type: 'pdf' },
              { id: 'doc-birth', title: 'NPC Birth Certificate / Declaration', url: 'https://documents.rgchst.edu.ng/birth.pdf', type: 'pdf' },
              { id: 'doc-lga', title: 'LGA Indigene Certificate', url: 'https://documents.rgchst.edu.ng/indigene.pdf', type: 'pdf' }
            ].map(doc => (
              <div key={doc.id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3 text-xs bg-white">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-900 block">{doc.title}</span>
                    <span className="text-[10px] text-slate-400">Authenticated Registry Document</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveDoc(doc.url)}
                    className="text-slate-600 hover:text-slate-900 border border-slate-300 px-2.5 py-1 rounded text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVerifyDocument(doc.id, 'verified')}
                    className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold border border-emerald-300 px-2.5 py-1 rounded text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Mark Verified</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Decision & Status Control */}
        <div className="p-4 rounded-xl bg-slate-900 text-white space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <Award className="w-4 h-4" />
            <span>Admissions Committee Determination & Decision</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Committee Review Notes / Feedback to Candidate
            </label>
            <input
              type="text"
              value={remarks}
              onChange={e => setRemarks(e.target.value)}
              placeholder="e.g. Credentials authenticated. Provisional admission granted for 2026 session."
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleDecision('document_verified')}
              className="bg-blue-700 hover:bg-blue-600 text-white font-bold px-3.5 py-2 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Documents Verified</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleDecision('shortlisted')}
              className="bg-indigo-700 hover:bg-indigo-600 text-white font-bold px-3.5 py-2 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Shortlist for Interview/Test</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleDecision('admitted')}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>Grant Provisional Admission & Issue Letter</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleDecision('rejected')}
              className="bg-rose-900/60 hover:bg-rose-800 text-rose-200 border border-rose-700/50 font-bold px-3 py-2 rounded-lg text-xs cursor-pointer ml-auto"
            >
              Reject Application
            </button>
          </div>
        </div>

        {/* Document Preview Modal */}
        {activeDoc && (
          <div className="fixed inset-0 z-60 bg-slate-950/90 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-4 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="font-bold text-xs text-slate-800">Document Inspection Viewer</span>
                <button
                  type="button"
                  onClick={() => setActiveDoc(null)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="bg-slate-100 rounded-xl p-4 flex items-center justify-center min-h-[300px]">
                <img
                  src={activeDoc}
                  alt="Document Inspection"
                  className="max-h-[70vh] rounded-lg shadow-md object-contain"
                  onError={(e) => {
                    // Fallback to placeholder if PDF/broken
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500';
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
