import React, { useState } from 'react';
import {
  MessageSquare,
  ShieldCheck,
  Send,
  Lock,
  CheckCircle2,
  AlertCircle,
  Search,
  Clock,
  EyeOff,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Building2,
  ThumbsUp,
  Flame
} from 'lucide-react';
import { StudentGrievance, GrievanceCategory } from '../../types';

interface SuggestionGrievanceBoxProps {
  onClose?: () => void;
}

export const SuggestionGrievanceBox: React.FC<SuggestionGrievanceBoxProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'submit' | 'track' | 'bulletin'>('submit');
  
  // Submission Form State
  const [category, setCategory] = useState<GrievanceCategory>('Academic & Lectures');
  const [urgency, setUrgency] = useState<'Routine' | 'Important' | 'Urgent / Safety'>('Important');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [suggestedSolution, setSuggestedSolution] = useState('');
  const [departmentScope, setDepartmentScope] = useState('All Departments / College Wide');
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  // Tracking State
  const [trackingCodeInput, setTrackingCodeInput] = useState('');
  const [searchedGrievance, setSearchedGrievance] = useState<StudentGrievance | null>(null);
  const [searchError, setSearchError] = useState(false);

  // Simulated Database of Anonymous Grievances & Resolutions
  const [grievanceHistory, setGrievanceHistory] = useState<StudentGrievance[]>([
    {
      id: 'grv-1',
      ticketCode: 'GRV-2026-8941',
      category: 'Clinical Postings & Hospitals',
      urgency: 'Important',
      subject: 'Request for additional clinical bus shuttle on Friday night shift',
      details: 'Students assigned to Murtala Muhammad Specialist Hospital paediatric night duties face transportation delays when closing at 08:30 PM.',
      suggestedSolution: 'Schedule an extra college coaster bus pickup at 08:45 PM outside the Emergency Gate.',
      departmentScope: 'Community Health & Nursing',
      status: 'Action Implemented',
      createdAt: '2026-08-15',
      adminResponse: 'Approved by Provost & Directorate of Works. Dedicated 32-seater college transit bus now departs AKTH / MMSH hospital gate at 08:45 PM nightly for student safety.',
      adminResolvedAt: '2026-08-20'
    },
    {
      id: 'grv-2',
      ticketCode: 'GRV-2026-7812',
      category: 'Academic & Lectures',
      urgency: 'Important',
      subject: 'Microbiology Laboratory Slide Staining Reagent Shortage',
      details: 'Gram-staining crystal violet and safranin indicators were low during Wednesday CHEW practical session.',
      suggestedSolution: 'Provide replenished bulk reagent kits prior to practical examination weeks.',
      departmentScope: 'Medical Laboratory Science',
      status: 'Action Implemented',
      createdAt: '2026-08-18',
      adminResponse: 'Chief Technologist has restocked all microbiological stains and quality-checked all 24 binocular microscope stations.',
      adminResolvedAt: '2026-08-22'
    },
    {
      id: 'grv-3',
      ticketCode: 'GRV-2026-9023',
      category: 'Hostel & Living Conditions',
      urgency: 'Routine',
      subject: 'Solar Inverter backup in Block B Study Common Room',
      details: 'The study room power trips during peak evening revision hours.',
      suggestedSolution: 'Isolate study room lighting circuit directly onto the 10kVA solar inverter bank.',
      departmentScope: 'Student Hostel Directorate',
      status: 'Under Investigation',
      createdAt: '2026-08-24',
      adminResponse: 'Campus Works Electrical Engineering team currently inspecting battery load distribution for Block B common rooms.'
    }
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const randomCode = `GRV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newGrievance: StudentGrievance = {
      id: `grv-${Date.now()}`,
      ticketCode: randomCode,
      category,
      urgency,
      subject,
      details,
      suggestedSolution,
      departmentScope,
      status: 'Received',
      createdAt: new Date().toISOString().split('T')[0],
      adminResponse: 'Feedback received by the Dean of Student Affairs & Provost Disciplinary Committee. Under preliminary review.'
    };

    setGrievanceHistory([newGrievance, ...grievanceHistory]);
    setSubmittedTicket(randomCode);
    setSubject('');
    setDetails('');
    setSuggestedSolution('');
  };

  const handleTrackCode = (e: React.FormEvent) => {
    e.preventDefault();
    const found = grievanceHistory.find(
      g => g.ticketCode.trim().toUpperCase() === trackingCodeInput.trim().toUpperCase()
    );
    if (found) {
      setSearchedGrievance(found);
      setSearchError(false);
    } else {
      setSearchedGrievance(null);
      setSearchError(true);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      
      {/* Header & Anonymity Assurance Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black uppercase tracking-wider mb-2">
            <Lock className="w-3.5 h-3.5" />
            <span>100% Cryptographically Anonymous & Confidential</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-emerald-600" />
            <span>Student Suggestion & Grievance Box</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Your voice drives institutional excellence. Feedback submitted here is stripped of all student identifiers (name, IP, matric number) and routed directly to the Dean of Student Affairs and Provost Disciplinary Committee.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setActiveTab('submit')}
            className={`px-4 py-2 rounded-lg font-bold text-xs transition-all ${
              activeTab === 'submit' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Submit Feedback
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`px-4 py-2 rounded-lg font-bold text-xs transition-all ${
              activeTab === 'track' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Track My Ticket
          </button>
          <button
            onClick={() => setActiveTab('bulletin')}
            className={`px-4 py-2 rounded-lg font-bold text-xs transition-all ${
              activeTab === 'bulletin' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Resolution Action Feed
          </button>
        </div>
      </div>

      {/* TAB 1: SUBMIT FEEDBACK */}
      {activeTab === 'submit' && (
        <div>
          {submittedTicket ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-8 text-center space-y-4 max-w-xl mx-auto">
              <div className="w-16 h-16 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-lg">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-black text-emerald-950">
                Grievance / Suggestion Received!
              </h3>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Thank you for contributing to the growth and welfare of RIGCHEST. Your anonymous ticket code is:
              </p>
              
              <div className="p-4 bg-white rounded-2xl border-2 border-emerald-400 font-mono text-xl font-black text-emerald-900 tracking-wider shadow-inner inline-block">
                {submittedTicket}
              </div>

              <p className="text-[11px] text-slate-500">
                Save this code. You can use it in the "Track My Ticket" tab to see real-time investigation findings and action notices without revealing who you are.
              </p>

              <button
                onClick={() => setSubmittedTicket(null)}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors"
              >
                Submit Another Suggestion
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 max-w-3xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Grievance / Suggestion Category
                  </label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-medium"
                  >
                    <option value="Academic & Lectures">Academic & Lectures</option>
                    <option value="Hostel & Living Conditions">Hostel & Living Conditions</option>
                    <option value="Clinical Postings & Hospitals">Clinical Postings & Hospitals</option>
                    <option value="Bursary & Payments">Bursary & Payments</option>
                    <option value="Campus Security & Clinic">Campus Security & Clinic</option>
                    <option value="General Suggestion">General Suggestion</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Urgency Level
                  </label>
                  <select
                    value={urgency}
                    onChange={e => setUrgency(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-medium"
                  >
                    <option value="Routine">Routine (Quality Improvement)</option>
                    <option value="Important">Important (Action within 48h)</option>
                    <option value="Urgent / Safety">Urgent / Safety & Welfare (Immediate)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Department / Area Concerned
                  </label>
                  <input
                    type="text"
                    value={departmentScope}
                    onChange={e => setDepartmentScope(e.target.value)}
                    placeholder="e.g. Community Health Clinic Lab, Hostel Block C, Main E-Library, or Bursary Office"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Subject / Summary of Concern <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Broken fans in lecture theatre 3 or clinical supervisor punctuality..."
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Detailed Explanation & Facts <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide precise details (dates, venues, circumstances) to help Student Affairs and the Provost investigate quickly. Do NOT include your name or matric number..."
                  value={details}
                  onChange={e => setDetails(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Your Suggested Solution (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="What practical solution or adjustment do you recommend?"
                  value={suggestedSolution}
                  onChange={e => setSuggestedSolution(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3 text-xs text-slate-600">
                <EyeOff className="w-5 h-5 text-emerald-600 shrink-0" />
                <p>
                  Security Guarantee: No cookies, IP addresses, or user tokens are attached to this packet. You will receive an anonymous tracking code upon dispatch.
                </p>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-900/30 transition-transform active:scale-95 flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Submit Anonymous Grievance</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 2: TRACK TICKET */}
      {activeTab === 'track' && (
        <div className="space-y-6 max-w-2xl">
          <form onSubmit={handleTrackCode} className="space-y-3">
            <label className="block text-xs font-bold text-slate-700">
              Enter Your Anonymous Tracking Reference Code
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. GRV-2026-8941"
                  value={trackingCodeInput}
                  onChange={e => setTrackingCodeInput(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-mono font-bold uppercase"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                Check Status
              </button>
            </div>
          </form>

          {searchError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Ticket reference not found. Please verify the code and retry. (Try demo code: GRV-2026-8941)</span>
            </div>
          )}

          {searchedGrievance && (
            <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                    {searchedGrievance.ticketCode}
                  </span>
                  <span className="text-xs text-slate-500">Submitted: {searchedGrievance.createdAt}</span>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    searchedGrievance.status === 'Action Implemented'
                      ? 'bg-emerald-100 text-emerald-800'
                      : searchedGrievance.status === 'Under Investigation'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  ● {searchedGrievance.status}
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Category: {searchedGrievance.category} • Urgency: {searchedGrievance.urgency}
                </p>
                <h4 className="font-extrabold text-slate-900 text-base">
                  {searchedGrievance.subject}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {searchedGrievance.details}
                </p>
              </div>

              {searchedGrievance.adminResponse && (
                <div className="p-4 rounded-2xl bg-white border border-emerald-200 space-y-1.5 shadow-sm">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-emerald-800 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Official Student Affairs & Provost Response:</span>
                    </span>
                    {searchedGrievance.adminResolvedAt && (
                      <span className="text-[11px] text-slate-400 font-medium">
                        Resolved on {searchedGrievance.adminResolvedAt}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {searchedGrievance.adminResponse}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: RESOLUTION ACTION BULLETIN */}
      {activeTab === 'bulletin' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Public Institutional Action & Resolution Board</span>
            </h3>
            <span className="text-xs text-slate-500">
              Updated weekly by Student Affairs Registry
            </span>
          </div>

          <div className="space-y-3">
            {grievanceHistory.map(item => (
              <div
                key={item.id}
                className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-emerald-300 transition-colors space-y-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {item.category}
                    </span>
                    <h4 className="font-extrabold text-sm text-slate-900 mt-1">
                      {item.subject}
                    </h4>
                  </div>
                  <span
                    className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${
                      item.status === 'Action Implemented'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="text-xs text-slate-600">
                  {item.details}
                </p>

                {item.adminResponse && (
                  <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Implemented Action: </span>
                      <span>{item.adminResponse}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
