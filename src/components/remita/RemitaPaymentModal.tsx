import React, { useState } from 'react';
import {
  CreditCard,
  Building2,
  Smartphone,
  CheckCircle2,
  Clock,
  Printer,
  Copy,
  Check,
  ShieldCheck,
  Lock,
  ArrowRight,
  ExternalLink,
  QrCode,
  FileCheck,
  Download,
  X,
  AlertCircle,
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { RemitaInvoiceData } from '../../types';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import confetti from 'canvas-confetti';

interface RemitaPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceType?: string;
  description?: string;
  amount: number;
  payerName?: string;
  payerEmail?: string;
  payerPhone?: string;
  matricOrAppNumber?: string;
  feeName?: string;
  category?: string;
  studentMatric?: string;
  studentName?: string;
  studentEmail?: string;
  studentPhone?: string;
  onPaymentSuccess: (invoiceData: any) => void;
}

export const RemitaPaymentModal: React.FC<RemitaPaymentModalProps> = ({
  isOpen,
  onClose,
  serviceType,
  description,
  amount,
  payerName,
  payerEmail,
  payerPhone,
  matricOrAppNumber,
  feeName,
  category,
  studentMatric,
  studentName,
  studentEmail,
  studentPhone,
  onPaymentSuccess
}) => {
  if (!isOpen) return null;

  const actualServiceType = serviceType || feeName || category || 'Tuition / Statutory Fee';
  const actualDescription = description || feeName || category || 'RGCHST Institutional Fee Payment';
  const actualPayerName = payerName || studentName || 'RGCHST Student';
  const actualPayerEmail = payerEmail || studentEmail || 'student@rgchst.edu.ng';
  const actualPayerPhone = payerPhone || studentPhone || '08030001122';
  const actualMatric = matricOrAppNumber || studentMatric || 'RGCHST/2026/001';

  const remitaFee = 150;
  const vat = 11.25;
  const totalAmount = amount + remitaFee + vat;

  // Generate deterministic/unique RRR based on timestamp
  const [rrr] = useState(() => {
    const p1 = Math.floor(1000 + Math.random() * 9000);
    const p2 = Math.floor(1000 + Math.random() * 9000);
    const p3 = Math.floor(1000 + Math.random() * 9000);
    return `${p1}-${p2}-${p3}`;
  });

  const [paymentChannel, setPaymentChannel] = useState<'card' | 'transfer' | 'ussd' | 'enaira' | 'branch'>('card');
  const [step, setStep] = useState<'checkout' | 'processing' | 'success'>('checkout');
  const [copiedRRR, setCopiedRRR] = useState(false);

  // Card form state
  const [cardNumber, setCardNumber] = useState('5399 4100 8821 9924');
  const [cardExpiry, setCardExpiry] = useState('11/28');
  const [cardCvv, setCardCvv] = useState('421');
  const [cardPin, setCardPin] = useState('****');

  // Completed receipt data
  const [completedReceipt, setCompletedReceipt] = useState<RemitaInvoiceData | null>(null);

  const handleCopyRRR = () => {
    navigator.clipboard.writeText(rrr.replace(/-/g, ''));
    setCopiedRRR(true);
    setTimeout(() => setCopiedRRR(false), 2500);
  };

  const handleAuthorizePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('processing');

    setTimeout(() => {
      const receipt: RemitaInvoiceData = {
        rrr,
        orderId: `REM-${Date.now().toString().slice(-8)}`,
        serviceType,
        payerName,
        payerEmail,
        payerPhone,
        matricOrAppNumber,
        description,
        amount,
        fee: remitaFee + vat,
        totalAmount,
        status: 'PAID',
        channel: paymentChannel.toUpperCase(),
        paymentDate: new Date().toLocaleString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        transactionRef: `TSA-KANO-${Math.floor(10000000 + Math.random() * 90000000)}`,
        bankName: paymentChannel === 'card' ? 'Zenith Bank / MasterPass' : 'First Bank TSA Sub-Account',
        authorizationCode: `AUTH-${Math.random().toString(36).substring(2, 9).toUpperCase()}`
      };

      setCompletedReceipt(receipt);
      setStep('success');
      onPaymentSuccess(receipt);

      // Trigger celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (err) {
        // ignore
      }
    }, 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Remita Header Banner */}
        <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-slate-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-xs">
              {/* Remita Orange R icon */}
              <span className="text-orange-600 font-black text-xl tracking-tighter">R</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black tracking-wider uppercase text-amber-200">
                  Remita Payment Gateway
                </span>
                <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded text-white font-bold">
                  TSA Verified
                </span>
              </div>
              <p className="text-xs text-white/90 font-medium">
                Rikiya Gerawa College of Health Sciences, Kano
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: CHECKOUT & PAYMENT CHANNEL */}
        {step === 'checkout' && (
          <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
            {/* Invoice Summary Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    {serviceType}
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-sm mt-1">
                    {description}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Payer: <strong>{payerName}</strong> ({matricOrAppNumber})
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Total Due</span>
                  <span className="text-xl font-black text-slate-900">
                    ₦{totalAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* RRR Display Box */}
              <div className="bg-white p-3 rounded-xl border border-dashed border-amber-300 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-amber-800 block">
                    Remita Retrieval Reference (RRR)
                  </span>
                  <span className="text-base font-black tracking-widest text-slate-900 font-mono">
                    {rrr}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRRR}
                  className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1 transition-colors"
                >
                  {copiedRRR ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy RRR</span>
                    </>
                  )}
                </button>
              </div>

              {/* Fee Breakdown */}
              <div className="text-[11px] text-slate-500 space-y-1 pt-1 border-t border-slate-200/60 flex justify-between">
                <span>Tuition/Service: ₦{amount.toLocaleString()}</span>
                <span>Remita Gateway Fee: ₦{remitaFee}</span>
                <span>VAT (7.5%): ₦{vat}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
                Select Payment Channel
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {[
                  { id: 'card', label: 'Debit Card', icon: <CreditCard className="w-4 h-4" /> },
                  { id: 'transfer', label: 'Bank Transfer', icon: <Building2 className="w-4 h-4" /> },
                  { id: 'ussd', label: 'USSD Code', icon: <Smartphone className="w-4 h-4" /> },
                  { id: 'enaira', label: 'eNaira', icon: <Sparkles className="w-4 h-4" /> },
                  { id: 'branch', label: 'Bank Branch', icon: <Building2 className="w-4 h-4" /> }
                ].map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setPaymentChannel(ch.id as any)}
                    className={`p-2.5 rounded-xl border text-center font-bold text-xs flex flex-col items-center gap-1.5 transition-all ${
                      paymentChannel === ch.id
                        ? 'border-orange-500 bg-orange-50 text-orange-950 ring-2 ring-orange-400/20'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {ch.icon}
                    <span className="text-[10px] leading-tight">{ch.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Channel Forms */}
            <form onSubmit={handleAuthorizePayment} className="space-y-3">
              {paymentChannel === 'card' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Card Number (Mastercard / Visa / Verve)
                    </label>
                    <div className="relative">
                      <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        required
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 font-mono focus:ring-2 focus:ring-orange-500 bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Expiry Date</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        required
                        placeholder="MM/YY"
                        className="w-full p-2 rounded-xl border border-slate-300 font-mono text-center focus:ring-2 focus:ring-orange-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">CVV Security Code</label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        required
                        placeholder="123"
                        className="w-full p-2 rounded-xl border border-slate-300 font-mono text-center focus:ring-2 focus:ring-orange-500 bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentChannel === 'transfer' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
                  <p className="font-bold text-slate-900">Transfer Exact Amount to Virtual Remita Account:</p>
                  <div className="p-3 bg-white rounded-xl border border-slate-300 space-y-1 font-mono">
                    <p><strong>Bank Name:</strong> Remita / Providus Bank</p>
                    <p><strong>Account Number:</strong> 9902{rrr.replace(/-/g, '').slice(0, 6)}</p>
                    <p><strong>Beneficiary:</strong> RGCHST KANO - REMITA COLLECTION</p>
                    <p><strong>Amount:</strong> ₦{totalAmount.toLocaleString()}</p>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Account expires in 30 minutes. Payment will be confirmed automatically.
                  </p>
                </div>
              )}

              {paymentChannel === 'ussd' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
                  <p className="font-bold text-slate-900">Dial Bank USSD String on your mobile phone:</p>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2 bg-white rounded-lg border border-slate-200">
                      <strong>GTBank:</strong> *737*50*{rrr.replace(/-/g, '').slice(0, 4)}*001#
                    </div>
                    <div className="p-2 bg-white rounded-lg border border-slate-200">
                      <strong>Zenith:</strong> *966*6*{rrr.replace(/-/g, '').slice(0, 4)}#
                    </div>
                    <div className="p-2 bg-white rounded-lg border border-slate-200">
                      <strong>FirstBank:</strong> *894*894*{rrr.replace(/-/g, '').slice(0, 4)}#
                    </div>
                    <div className="p-2 bg-white rounded-lg border border-slate-200">
                      <strong>UBA:</strong> *919*4*{rrr.replace(/-/g, '').slice(0, 4)}#
                    </div>
                  </div>
                </div>
              )}

              {paymentChannel === 'enaira' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs text-center">
                  <p className="font-bold text-slate-900">Scan eNaira Merchant QR with your eNaira Speed App</p>
                  <div className="w-28 h-28 bg-white p-2 mx-auto rounded-xl border border-slate-300 flex items-center justify-center">
                    <QRCodeDisplay value={`enaira://remita/${rrr}`} size={90} />
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono">eNaira ID: RGCHST.TSA.KANO</p>
                </div>
              )}

              {paymentChannel === 'branch' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
                  <p className="font-bold text-slate-900">Pay Over-the-Counter at Any Commercial Bank:</p>
                  <p className="text-slate-600 text-[11px]">
                    Walk into any bank branch nationwide (Zenith, First Bank, Access, UBA, Polaris, GTBank) and present this <strong>RRR: {rrr}</strong> with cash or cheque for RGCHST Kano TSA collection.
                  </p>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-black py-3 rounded-xl shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer text-xs sm:text-sm"
                >
                  <Lock className="w-4 h-4" />
                  <span>Authorize ₦{totalAmount.toLocaleString()} via Remita</span>
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>256-Bit Encrypted SSL • Central Bank of Nigeria (CBN) Certified</span>
              </div>
            </form>
          </div>
        )}

        {/* STEP 2: PROCESSING SIMULATION */}
        {step === 'processing' && (
          <div className="p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full border-4 border-orange-500 border-t-transparent animate-spin mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              Connecting to Remita Payment Switch & TSA Gateway...
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Please wait while your payment reference <strong>{rrr}</strong> is verified with the Central Bank TSA settlements engine.
            </p>
          </div>
        )}

        {/* STEP 3: OFFICIAL REMITA E-RECEIPT */}
        {step === 'success' && completedReceipt && (
          <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            {/* Success Notification */}
            <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center gap-3 text-emerald-950">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
              <div>
                <h4 className="font-extrabold text-xs">Payment Successful & TSA Cleared!</h4>
                <p className="text-[11px] text-emerald-800">
                  Your transaction has been confirmed by Remita and synced to RGCHST SIMS.
                </p>
              </div>
            </div>

            {/* Printable Remita Official Receipt */}
            <div id="remita-printable-receipt" className="bg-white border-2 border-slate-300 rounded-2xl p-5 space-y-4 text-xs">
              {/* Receipt Header */}
              <div className="flex items-start justify-between border-b pb-3 border-slate-200">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black uppercase text-orange-600 tracking-wider">
                    Federal Republic of Nigeria / Kano State
                  </span>
                  <h3 className="font-black text-slate-900 text-sm">
                    REMITA OFFICIAL E-RECEIPT
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Rikiya Gerawa College of Health Sciences and Technology, Kano
                  </p>
                </div>

                <div className="text-right">
                  <span className="inline-block bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                    TRANSACTION SUCCESSFUL
                  </span>
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">
                    {completedReceipt.paymentDate}
                  </p>
                </div>
              </div>

              {/* RRR and Amount Highlight */}
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">
                    Remita Retrieval Reference (RRR)
                  </span>
                  <span className="text-base font-black text-slate-900 font-mono tracking-wider">
                    {completedReceipt.rrr}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">
                    Total Amount Paid
                  </span>
                  <span className="text-base font-black text-emerald-800 font-mono">
                    ₦{completedReceipt.totalAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Transaction Metadata Table */}
              <div className="space-y-1.5 text-[11px] border-t border-b py-2 border-slate-200">
                <div className="flex justify-between">
                  <span className="text-slate-500">Payer Name:</span>
                  <span className="font-bold text-slate-900">{completedReceipt.payerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Matric / App No:</span>
                  <span className="font-bold font-mono text-slate-900">{completedReceipt.matricOrAppNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Service Description:</span>
                  <span className="font-bold text-slate-900">{completedReceipt.serviceType} ({completedReceipt.description})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Channel:</span>
                  <span className="font-bold text-slate-900">{completedReceipt.channel} ({completedReceipt.bankName})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Transaction Ref / Order ID:</span>
                  <span className="font-mono text-slate-900">{completedReceipt.orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Auth / Approval Code:</span>
                  <span className="font-mono text-emerald-700 font-bold">{completedReceipt.authorizationCode}</span>
                </div>
              </div>

              {/* QR Code and Stamping */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <div className="w-14 h-14 bg-white p-1 rounded-lg border border-slate-300">
                    <QRCodeDisplay value={`https://rgchst.edu.ng/verify-remita?rrr=${completedReceipt.rrr}`} size={50} />
                  </div>
                  <div className="text-[9px] text-slate-400 leading-tight">
                    <p>Scan to verify with</p>
                    <p>Remita Central Engine</p>
                    <p>RGCHST-BURSARY-KANO</p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="inline-block p-1.5 border border-emerald-600 rounded-lg text-emerald-800 text-[10px] font-black uppercase text-center leading-tight">
                    <span>★ BURSARY CLEARED ★</span>
                    <span className="block font-normal text-[8px]">ELECTRONIC SETTLEMENT</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Close & Return
              </button>

              <div className="flex gap-2">
                <button
                  onClick={handlePrint}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>

                <button
                  onClick={onClose}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black px-5 py-2 rounded-xl flex items-center gap-1.5 shadow-xs"
                >
                  <Check className="w-4 h-4" />
                  <span>Done</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
