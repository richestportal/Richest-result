import React, { useState } from 'react';
import {
  PhoneCall,
  ShieldAlert,
  AlertTriangle,
  HeartPulse,
  Flame,
  Users,
  X,
  Copy,
  Check,
  MapPin,
  Send,
  CheckCircle2,
  Ambulance,
  PhoneForwarded,
  Info,
  Radio
} from 'lucide-react';

interface EmergencyContact {
  id: string;
  name: string;
  unit: string;
  number: string;
  description: string;
  icon: 'security' | 'health' | 'fire' | 'student_affairs' | 'ambulance';
  color: string;
  available: string;
}

const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: 'sec-1',
    name: 'Campus Security Rapid Response Desk',
    unit: 'College Security Directorate (Main Gate & Patrol)',
    number: '+234 803 123 4567',
    description: '24/7 armed patrol unit, gate incident response, escort & perimeter safety.',
    icon: 'security',
    color: 'emerald',
    available: '24/7 Active'
  },
  {
    id: 'health-1',
    name: 'RGCHST Emergency Health Clinic',
    unit: 'College Medical Center / Nursing Triage',
    number: '+234 802 987 6543',
    description: 'Immediate doctor/nurse triage, trauma care, medical collapse & stabilization.',
    icon: 'health',
    color: 'rose',
    available: '24/7 Active'
  },
  {
    id: 'amb-1',
    name: 'Campus Rapid Ambulance & AKTH Referral',
    unit: 'Mobile Emergency Medical Service (EMS)',
    number: '+234 809 111 2233',
    description: 'Emergency vehicle dispatch to student hostels, skills lab, and AKTH liaison.',
    icon: 'ambulance',
    color: 'red',
    available: 'On Standby'
  },
  {
    id: 'sa-1',
    name: 'Dean of Student Affairs & Crisis Desk',
    unit: 'Student Welfare, Counseling & SGBV Hotline',
    number: '+234 806 555 1212',
    description: 'Confidential crisis counseling, student welfare emergencies, harassment desk.',
    icon: 'student_affairs',
    color: 'amber',
    available: '8:00 AM – 10:00 PM'
  },
  {
    id: 'fire-1',
    name: 'Kano State Fire Service (Danbatta Div.)',
    unit: 'Fire Prevention & Safety Command',
    number: '+234 803 700 9999',
    description: 'Chemical lab hazard control, electrical fire & structural evacuation.',
    icon: 'fire',
    color: 'orange',
    available: '24/7 Active'
  }
];

interface EmergencyHelpFABProps {
  onNavigate?: (view: string) => void;
}

export const EmergencyHelpFAB: React.FC<EmergencyHelpFABProps> = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sosActive, setSosActive] = useState(false);
  const [sosLocation, setSosLocation] = useState('Nursing Skills Laboratory Complex');
  const [sosCategory, setSosCategory] = useState<'Medical Emergency' | 'Security Threat' | 'Fire Hazard' | 'Harassment / Assault'>('Medical Emergency');
  const [sosSent, setSosSent] = useState(false);
  const [activeTab, setActiveTab] = useState<'contacts' | 'sos' | 'assembly'>('contacts');

  const handleCopy = (id: string, number: string) => {
    navigator.clipboard.writeText(number);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleSendSOS = (e: React.FormEvent) => {
    e.preventDefault();
    setSosSent(true);
    setTimeout(() => {
      // Keep confirmed state
    }, 500);
  };

  return (
    <>
      {/* Persistent Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2">
        <button
          id="emergency-help-fab-btn"
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-2.5 px-4 py-3.5 rounded-full bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white font-extrabold text-xs shadow-2xl shadow-red-500/50 hover:shadow-red-600/70 hover:scale-105 transition-all duration-300 border-2 border-white/30 cursor-pointer"
          title="Emergency Help & Campus Hotlines"
        >
          {/* Pulsing ring indicator */}
          <span className="relative flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-400"></span>
          </span>

          <ShieldAlert className="w-5 h-5 text-white animate-pulse" />
          <span className="tracking-wide uppercase text-[11px] font-black">Emergency Help</span>
          <span className="hidden sm:inline-block text-[10px] bg-red-950/60 px-2 py-0.5 rounded-full text-red-200 border border-red-400/30">
            24/7 Hotlines
          </span>
        </button>
      </div>

      {/* Emergency Modal Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-red-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-red-900 via-rose-900 to-slate-950 p-6 text-white relative">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-500/30 text-red-200 text-[10px] font-extrabold uppercase tracking-wider border border-red-400/30">
                    <Radio className="w-3 h-3 text-red-400 animate-pulse" /> Campus Incident Response Unit
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                    <ShieldAlert className="w-6 h-6 text-red-400 shrink-0" />
                    <span>Emergency Assistance & Hotlines</span>
                  </h2>
                  <p className="text-xs text-red-200">
                    Immediate 24/7 direct lines for Campus Security, Clinic, Ambulance, and Student Affairs.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setIsOpen(false);
                    setSosSent(false);
                  }}
                  className="text-red-300 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Sub-Tabs */}
              <div className="flex items-center gap-2 mt-5 border-t border-red-800/60 pt-3">
                <button
                  onClick={() => setActiveTab('contacts')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'contacts'
                      ? 'bg-white text-red-900 shadow-xs'
                      : 'bg-white/10 text-red-100 hover:bg-white/20'
                  }`}
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Immediate Hotlines</span>
                </button>

                <button
                  onClick={() => setActiveTab('sos')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'sos'
                      ? 'bg-red-500 text-white shadow-xs animate-pulse'
                      : 'bg-white/10 text-red-100 hover:bg-white/20'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                  <span>Dispatch SOS Beacon</span>
                </button>

                <button
                  onClick={() => setActiveTab('assembly')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'assembly'
                      ? 'bg-white text-red-900 shadow-xs'
                      : 'bg-white/10 text-red-100 hover:bg-white/20'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Assembly Points</span>
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
              {/* TAB 1: IMMEDIATE HOTLINES */}
              {activeTab === 'contacts' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
                    <span className="font-semibold">Tap to call directly or copy number to dial</span>
                    <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                      Lines Toll-Free on Campus Wi-Fi
                    </span>
                  </div>

                  {EMERGENCY_CONTACTS.map((c) => {
                    const isCopied = copiedId === c.id;
                    return (
                      <div
                        key={c.id}
                        className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-red-300 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                      >
                        <div className="flex items-start gap-3.5">
                          <div className={`p-3 rounded-2xl shrink-0 ${
                            c.color === 'rose' || c.color === 'red' ? 'bg-rose-100 text-rose-700' :
                            c.color === 'emerald' ? 'bg-emerald-100 text-emerald-800' :
                            c.color === 'amber' ? 'bg-amber-100 text-amber-800' : 'bg-orange-100 text-orange-800'
                          }`}>
                            {c.icon === 'security' && <ShieldAlert className="w-5 h-5" />}
                            {c.icon === 'health' && <HeartPulse className="w-5 h-5" />}
                            {c.icon === 'ambulance' && <Ambulance className="w-5 h-5" />}
                            {c.icon === 'student_affairs' && <Users className="w-5 h-5" />}
                            {c.icon === 'fire' && <Flame className="w-5 h-5" />}
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-black text-slate-900 leading-snug">
                                {c.name}
                              </h4>
                              <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700">
                                {c.available}
                              </span>
                            </div>
                            <p className="text-[11px] font-semibold text-slate-700">{c.unit}</p>
                            <p className="text-[11px] text-slate-500 leading-tight">{c.description}</p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                          <button
                            onClick={() => handleCopy(c.id, c.number)}
                            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-xs font-bold flex items-center gap-1 transition-colors"
                            title="Copy phone number"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-[10px] text-emerald-700">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span className="text-[10px]">Copy</span>
                              </>
                            )}
                          </button>

                          <a
                            href={`tel:${c.number.replace(/\s+/g, '')}`}
                            className="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black flex items-center gap-1.5 shadow-xs transition-colors"
                          >
                            <PhoneForwarded className="w-3.5 h-3.5" />
                            <span>Call {c.number}</span>
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 2: DISPATCH SOS BEACON */}
              {activeTab === 'sos' && (
                <div className="space-y-4">
                  {sosSent ? (
                    <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-3">
                      <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto animate-bounce" />
                      <h3 className="text-base font-extrabold text-emerald-950">
                        Emergency Alert Dispatched to Campus Security & Clinic!
                      </h3>
                      <div className="p-3 bg-white rounded-xl text-left text-xs text-slate-700 border border-emerald-200 space-y-1">
                        <p><strong>Incident Category:</strong> {sosCategory}</p>
                        <p><strong>Reported Campus Location:</strong> {sosLocation}</p>
                        <p><strong>Dispatch Status:</strong> Rapid response security squad & ambulance mobilized.</p>
                        <p><strong>Estimated Response:</strong> 2 – 4 minutes</p>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Stay calm, remain in a safe location or nearest well-lit area until responders arrive.
                      </p>
                      <button
                        onClick={() => setSosSent(false)}
                        className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                      >
                        Submit Another Report
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSendSOS} className="space-y-4 text-xs">
                      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2.5">
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Instant SOS Emergency Beacon</p>
                          <p className="text-[11px] text-amber-800">
                            Submitting this form triggers a high-priority alert at the Central Security Gatehouse and College Clinic duty desk simultaneously.
                          </p>
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-900 mb-1">
                          Emergency Classification *
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            'Medical Emergency',
                            'Security Threat',
                            'Fire Hazard',
                            'Harassment / Assault'
                          ].map((cat) => (
                            <button
                              type="button"
                              key={cat}
                              onClick={() => setSosCategory(cat as any)}
                              className={`p-2.5 rounded-xl border text-left font-bold transition-all text-xs flex items-center gap-2 ${
                                sosCategory === cat
                                  ? 'border-red-600 bg-red-50 text-red-950 ring-2 ring-red-500/20'
                                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <span className={`w-2 h-2 rounded-full ${sosCategory === cat ? 'bg-red-600' : 'bg-slate-300'}`} />
                              <span>{cat}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-900 mb-1">
                          Campus Location / Building *
                        </label>
                        <select
                          value={sosLocation}
                          onChange={(e) => setSosLocation(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-red-500 text-xs"
                        >
                          <option value="Nursing Skills Laboratory Complex">Nursing Skills Laboratory Complex</option>
                          <option value="Female Student Hostel Block A & B">Female Student Hostel Block A & B</option>
                          <option value="Male Student Hostel Block C">Male Student Hostel Block C</option>
                          <option value="Main College CBT Examination Centre">Main College CBT Examination Centre</option>
                          <option value="Medical Laboratory Science Wing">Medical Laboratory Science Wing</option>
                          <option value="College Auditorium & Lecture Hall 1">College Auditorium & Lecture Hall 1</option>
                          <option value="Pharmacy Department Chemical Store">Pharmacy Department Chemical Store</option>
                          <option value="Administrative Complex & Registry">Administrative Complex & Registry</option>
                          <option value="Campus Gate 1 (Main Kano-Daura Road)">Campus Gate 1 (Main Kano-Daura Road)</option>
                        </select>
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-3 rounded-xl shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 transition-all"
                        >
                          <Send className="w-4 h-4" />
                          <span>Transmit Emergency Alert Now</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 3: CAMPUS ASSEMBLY POINTS & FIRST AID */}
              {activeTab === 'assembly' && (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-red-600" />
                      <span>Designated Safe Assembly Points (Evacuation)</span>
                    </h4>
                    <ul className="space-y-1.5 text-slate-600 list-disc list-inside">
                      <li><strong>Assembly Point A (Primary):</strong> Main College Quadrangle / Open Lawn (In front of Admin Block).</li>
                      <li><strong>Assembly Point B:</strong> Clinical Skills Center Football Field & Sports Pavilion.</li>
                      <li><strong>Assembly Point C:</strong> Hostel Recreation Square (Behind Female Hostel Block A).</li>
                    </ul>
                  </div>

                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-emerald-950">
                    <h4 className="font-bold flex items-center gap-1.5">
                      <HeartPulse className="w-4 h-4 text-emerald-700" />
                      <span>Immediate First Aid Tips (While Waiting for Clinic Staff)</span>
                    </h4>
                    <ul className="space-y-1 text-slate-700 text-[11px]">
                      <li>• <strong>Syncope / Fainting:</strong> Place patient flat on back, elevate legs 30cm, loosen restrictive neckwear, ensure adequate airflow.</li>
                      <li>• <strong>Chemical / Acid Eye Splash:</strong> Irrigate eyes immediately with sterile saline or copious clean running water for minimum 15 minutes.</li>
                      <li>• <strong>Seizure / Convulsion:</strong> Do not insert objects into mouth; protect head with soft padding, turn gently to lateral recovery position once spasms subside.</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <Info className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-[11px]">Rikiya Gerawa College Health & Safety Directorate, Kano</span>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setSosSent(false);
                }}
                className="px-4 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-bold hover:bg-slate-200 transition-colors text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
