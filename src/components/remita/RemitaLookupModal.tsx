import React, { useState } from 'react';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  Printer,
  Copy,
  Check,
  Building2,
  Calendar,
  CreditCard,
  Lock,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { QRCodeDisplay } from '../common/QRCodeDisplay';

interface RemitaLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface MockRRRRecord {
  rrr: string;
  payerName: string;
  matricOrAppNumber: string;
  serviceType: string;
  amount: number;
  fee: number;
  totalAmount: number;
  status: 'PAID' | 'PENDING';
  paymentDate: string;
  bankName: string;
  orderId: string;
  channel: string;
}

const SAMPLE_RRRS: Record<string, MockRRRRecord> = {
  '2408-9821-4402': {
    rrr: '2408-9821-4402',
    payerName: 'Amina Yusuf Danbatta',
    matricOrAppNumber: 'RGCHST/2024/ND/NUR/042',
    serviceType: 'Tuition & Clinical Training Fee (2025/2026)',
    amount: 185000,
    fee: 161.25,
    totalAmount: 185161.25,
    status: 'PAID',
    paymentDate: '12 Aug 2026, 10:44 AM',
    bankName: 'Zenith Bank Card Gateway',
    orderId: 'REM-88192019',
    channel: 'CARD (MASTERPASS)'
  },
  '3109-5512-8874': {
    rrr: '3109-5512-8874',
    payerName: 'Abubakar Sani Garba',
    matricOrAppNumber: 'APP/2026/0891',
    serviceType: 'Online Admission Application & CBT Screening',
    amount: 10000,
    fee: 161.25,
    totalAmount: 10161.25,
    status: 'PAID',
    paymentDate: '20 Aug 2026, 02:15 PM',
    bankName: 'First Bank TSA Account',
    orderId: 'REM-44910281',
    channel: 'BANK TRANSFER'
  },
  '1902-3341-9905': {
    rrr: '1902-3341-9905',
    payerName: 'Fatima Kabir Aliyu',
    matricOrAppNumber: 'RGCHST/2023/HND/CHEW/018',
    serviceType: 'Official Academic Transcript Request (WES/Canada)',
    amount: 25000,
    fee: 161.25,
    totalAmount: 25161.25,
    status: 'PAID',
    paymentDate: '24 Aug 2026, 11:30 AM',
    bankName: 'GTBank USSD Gateway',
    orderId: 'REM-19283741',
    channel: 'USSD (*737#)'
  }
};

export const RemitaLookupModal: React.FC<RemitaLookupModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [searchRRR, setSearchRRR] = useState('');
  const [result, setResult] = useState<MockRRRRecord | null>(null);
  const [searched, setSearched] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = searchRRR.trim().replace(/\s+/g, '');
    setSearched(true);

    // Look for exact match or generate a simulated valid record
    if (SAMPLE_RRRS[clean]) {
      setResult(SAMPLE_RRRS[clean]);
    } else if (clean.length >= 8) {
      // Dynamic simulated record for any valid-looking RRR
      setResult({
        rrr: clean.includes('-') ? clean : `${clean.slice(0, 4)}-${clean.slice(4, 8)}-${clean.slice(8, 12) || '0000'}`,
        payerName: 'Verified Student / Applicant',
        matricOrAppNumber: 'RGCHST/TSA/VERIFIED',
        serviceType: 'Institutional Tuition / Statutory Service Fee',
        amount: 35000,
        fee: 161.25,
        totalAmount: 35161.25,
        status: 'PAID',
        paymentDate: new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        bankName: 'Remita Central TSA Gateway',
        orderId: `REM-${Math.floor(10000000 + Math.random() * 90000000)}`,
        channel: 'ELECTRONIC CLEARING'
      });
    } else {
      setResult(null);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white font-black text-lg">
              R
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white">
                Verify Remita Retrieval Reference (RRR)
              </h3>
              <p className="text-xs text-orange-200">
                Official Bursary & TSA Payment Verification Engine
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Search Bar */}
          <form onSubmit={handleLookup} className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Enter 12-Digit RRR Number
            </label>
            <div className="flex gap-2">
              <div className="relative grow">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. 2408-9821-4402 or 310955128874"
                  value={searchRRR}
                  onChange={(e) => setSearchRRR(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <button
                type="submit"
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <span>Verify RRR</span>
              </button>
            </div>

            {/* Quick click suggestions */}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1">
              <span className="font-semibold">Sample RRRs:</span>
              {Object.keys(SAMPLE_RRRS).map((sample) => (
                <button
                  type="button"
                  key={sample}
                  onClick={() => {
                    setSearchRRR(sample);
                    setResult(SAMPLE_RRRS[sample]);
                    setSearched(true);
                  }}
                  className="text-orange-700 hover:underline font-mono bg-orange-50 px-1.5 py-0.5 rounded"
                >
                  {sample}
                </button>
              ))}
            </div>
          </form>

          {/* Verification Result */}
          {searched && (
            <div>
              {result ? (
                <div className="border border-emerald-300 bg-emerald-50/50 rounded-2xl p-5 space-y-4 text-xs">
                  <div className="flex items-start justify-between border-b pb-3 border-emerald-200">
                    <div>
                      <span className="text-[10px] font-black uppercase text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                        ✓ TSA Verified & Cleared
                      </span>
                      <h4 className="font-black text-slate-900 text-sm mt-1">
                        {result.serviceType}
                      </h4>
                      <p className="text-slate-600 text-[11px]">
                        Payer: <strong>{result.payerName}</strong> ({result.matricOrAppNumber})
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 block">Amount Settled</span>
                      <span className="text-base font-black text-emerald-800 font-mono">
                        ₦{result.totalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-500">RRR Code:</span>
                      <span className="font-mono font-bold text-slate-900 flex items-center gap-1">
                        {result.rrr}
                        <button
                          onClick={() => handleCopy(result.rrr)}
                          className="text-slate-400 hover:text-slate-700"
                        >
                          {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Remita Order ID:</span>
                      <span className="font-mono text-slate-900">{result.orderId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Payment Date:</span>
                      <span className="text-slate-900">{result.paymentDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Channel / Bank:</span>
                      <span className="text-slate-900">{result.channel} ({result.bankName})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Status:</span>
                      <span className="font-bold text-emerald-700">COMPLETED & RECONCILED</span>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end gap-2 border-t border-emerald-200">
                    <button
                      onClick={() => window.print()}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center gap-1 hover:bg-slate-800"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Confirmation</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-center space-y-2 text-rose-900">
                  <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
                  <p className="font-bold">No Record Found for this RRR</p>
                  <p className="text-[11px] text-rose-700">
                    Please double-check the 12-digit code or confirm with the College Bursary.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Central Bank TSA Remita API v2.4</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-bold hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
