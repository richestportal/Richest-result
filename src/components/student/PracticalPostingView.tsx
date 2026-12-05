import React, { useState, useEffect } from 'react';
import { PracticalPostingItem } from '../../types';
import {
  Building2,
  Search,
  Filter,
  Printer,
  Download,
  Plus,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  UserCheck,
  GraduationCap,
  Calendar,
  FileText,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  Stethoscope,
  Info,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { OfficialSealLogo } from '../common/OfficialSealLogo';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import confetti from 'canvas-confetti';

interface PracticalPostingViewProps {
  currentStudentRegistrationNo?: string;
  currentStudentName?: string;
  isAdmin?: boolean;
}

export const PracticalPostingView: React.FC<PracticalPostingViewProps> = ({
  currentStudentRegistrationNo,
  currentStudentName,
  isAdmin = false
}) => {
  const [postings, setPostings] = useState<PracticalPostingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCenter, setSelectedCenter] = useState('all');
  const [selectedPosting, setSelectedPosting] = useState<PracticalPostingItem | null>(null);
  const [showSlipModal, setShowSlipModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'directory' | 'centers' | 'logbook'>('directory');

  // Form for new practical posting
  const [newPostingForm, setNewPostingForm] = useState({
    studentName: '',
    registrationNo: '',
    address: 'TOKARAWA',
    facilityType: 'Primary Health Care Centre',
    localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
    level: 100,
    programme: 'Community Health Extension Workers (CHEW)',
    supervisorName: '',
    supervisorPhone: '',
    notes: ''
  });

  // Practical Field Log state
  const [fieldLogs, setFieldLogs] = useState([
    {
      id: 'flog-1',
      date: '2025-04-10',
      activity: 'EPI Child Immunization & Cold Chain Temperature Monitoring',
      facility: 'Tokarawa Primary Health Care Centre',
      summary: 'Maintained vaccine cold chain at 2-8°C, administered Pentavalent and OPV vaccines to 18 infants with sterile technique.',
      supervisor: 'CHO Mal. Yusuf Tokarawa',
      status: 'verified'
    },
    {
      id: 'flog-2',
      date: '2025-04-14',
      activity: 'Community Sanitation & Environmental Disease Vector Profiling',
      facility: 'Kawaji Community Outreach Depot',
      summary: 'Conducted household health surveys, inspected drainage systems, and provided water disinfection guidance to 12 households.',
      supervisor: 'Malama Jamila Kawaji (CHO)',
      status: 'verified'
    },
    {
      id: 'flog-3',
      date: '2025-04-20',
      activity: 'Antenatal Triage, Blood Pressure Profiling & Nutrition Counseling',
      facility: 'Nassarawa Comprehensive PHC',
      summary: 'Assisted in taking vital signs for 24 pregnant mothers and conducted group counseling on iron supplementation and balanced diet.',
      supervisor: 'Sister Hauwa Nassarawa, RN',
      status: 'pending'
    }
  ]);

  const [showFieldLogModal, setShowFieldLogModal] = useState(false);
  const [newLogForm, setNewLogForm] = useState({
    date: new Date().toISOString().split('T')[0],
    activity: '',
    facility: 'Tokarawa Primary Health Care Centre',
    summary: '',
    supervisor: 'CHO Mal. Yusuf Tokarawa'
  });

  const fetchPostings = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/practical/postings');
      if (res.ok) {
        const data = await res.json();
        setPostings(data.postings || []);
      }
    } catch (e) {
      console.error('Error fetching practical postings:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPostings();
  }, []);

  // Filtered postings
  const filteredPostings = postings.filter(item => {
    const matchesSearch =
      item.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.registrationNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.supervisorName && item.supervisorName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCenter = selectedCenter === 'all' || item.address.toUpperCase() === selectedCenter.toUpperCase();

    return matchesSearch && matchesCenter;
  });

  // Unique centers
  const availableCenters = Array.from(new Set(postings.map(p => p.address))).sort();

  // Find current student posting if any
  const myPosting = postings.find(
    p =>
      (currentStudentRegistrationNo && p.registrationNo.toUpperCase() === currentStudentRegistrationNo.toUpperCase()) ||
      (currentStudentName && p.studentName.toUpperCase().includes(currentStudentName.toUpperCase()))
  ) || postings[0];

  const handlePrintSlip = (posting: PracticalPostingItem) => {
    setSelectedPosting(posting);
    setShowSlipModal(true);
  };

  const handleCreatePosting = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/practical/postings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPostingForm)
      });

      if (res.ok) {
        confetti({ particleCount: 70, spread: 60 });
        setShowAddModal(false);
        setNewPostingForm({
          studentName: '',
          registrationNo: '',
          address: 'TOKARAWA',
          facilityType: 'Primary Health Care Centre',
          localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
          level: 100,
          programme: 'Community Health Extension Workers (CHEW)',
          supervisorName: '',
          supervisorPhone: '',
          notes: ''
        });
        fetchPostings();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateFieldLog = (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry = {
      id: `flog-${Date.now()}`,
      date: newLogForm.date,
      activity: newLogForm.activity,
      facility: newLogForm.facility,
      summary: newLogForm.summary,
      supervisor: newLogForm.supervisor,
      status: 'pending'
    };
    setFieldLogs([newEntry, ...fieldLogs]);
    setShowFieldLogModal(false);
    confetti({ particleCount: 50, spread: 50 });
    setNewLogForm({
      date: new Date().toISOString().split('T')[0],
      activity: '',
      facility: 'Tokarawa Primary Health Care Centre',
      summary: '',
      supervisor: 'CHO Mal. Yusuf Tokarawa'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-emerald-800">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 uppercase tracking-wider">
                Official Institutional Placement
              </span>
              <span className="text-[11px] font-mono text-emerald-200 bg-emerald-950/60 px-2.5 py-0.5 rounded border border-emerald-700/50">
                2025/2026 Academic Session
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              LEVEL 100 PRACTICAL POSTING
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 font-medium max-w-2xl leading-relaxed">
              RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST) — Community Health Extension Workers (CHEW) Clinical & Field Practicum across Nassarawa Local Government Health Centers.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {myPosting && (
              <button
                onClick={() => handlePrintSlip(myPosting)}
                className="bg-white hover:bg-emerald-50 text-emerald-950 text-xs font-bold px-4 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
              >
                <Printer className="w-4 h-4 text-emerald-700" />
                <span>My Posting Slip</span>
              </button>
            )}

            <button
              onClick={() => setShowAddModal(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add / Register Posting</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Posted</span>
            <GraduationCap className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{postings.length} Students</div>
          <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Level 100 CHEW Cohort
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Host LGA</span>
            <MapPin className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-lg font-black text-slate-900">NASSARAWA LGA</div>
          <div className="text-[11px] text-slate-500">Kano State Primary Health Area</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Posting Centers</span>
            <Building2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{availableCenters.length} Centers</div>
          <div className="text-[11px] text-slate-500">PHCs & Outreach Depots</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Practicum Status</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-lg font-black text-emerald-700">IN PROGRESS</div>
          <div className="text-[11px] text-slate-500">April – June 2025 (12 Weeks)</div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-bold">
        <button
          onClick={() => setActiveTab('directory')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'directory'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Full Practical Posting Directory ({filteredPostings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('centers')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'centers'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Nassarawa LGA PHC Directory</span>
        </button>

        <button
          onClick={() => setActiveTab('logbook')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'logbook'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Stethoscope className="w-4 h-4" />
          <span>Community Field Logbook</span>
        </button>
      </div>

      {/* ================= TAB 1: DIRECTORY TABLE ================= */}
      {activeTab === 'directory' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden space-y-4 p-5">
          {/* Filter and Search Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by Student Name, Reg No, or Address..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:border-emerald-500 transition-all"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Filter Center:</span>
              <select
                value={selectedCenter}
                onChange={e => setSelectedCenter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700"
              >
                <option value="all">All Posting Centers ({postings.length})</option>
                {availableCenters.map(center => (
                  <option key={center} value={center}>
                    {center} ({postings.filter(p => p.address === center).length})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4 w-12 text-center">S/N</th>
                  <th className="py-3 px-4">Student Full Name</th>
                  <th className="py-3 px-4">Registration No</th>
                  <th className="py-3 px-4">Posting Address / Center</th>
                  <th className="py-3 px-4">Local Government</th>
                  <th className="py-3 px-4">Supervisor / Preceptor</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Loading practical postings schedule...
                    </td>
                  </tr>
                ) : filteredPostings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No practical postings found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredPostings.map((item, idx) => (
                    <tr
                      key={item.id}
                      className="hover:bg-emerald-50/50 transition-colors group"
                    >
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-500">
                        {item.sn || idx + 1}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 group-hover:text-emerald-900">
                        {item.studentName}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-emerald-800 bg-emerald-50/30">
                        {item.registrationNo}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 font-bold text-[11px]">
                          <MapPin className="w-3 h-3 text-emerald-600" />
                          {item.address}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {item.localGovernment}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <div className="font-semibold text-slate-800">{item.supervisorName || 'Designated CHO Preceptor'}</div>
                        {item.supervisorPhone && (
                          <div className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Phone className="w-2.5 h-2.5" /> {item.supervisorPhone}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handlePrintSlip(item)}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-700 hover:text-white text-slate-700 text-[11px] font-bold transition-all inline-flex items-center gap-1"
                        >
                          <Printer className="w-3 h-3" /> Posting Slip
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
            <span>Showing {filteredPostings.length} of {postings.length} allocated Level 100 students</span>
            <span className="font-mono text-[11px]">Verified by RGCHST Academic Registry</span>
          </div>
        </div>
      )}

      {/* ================= TAB 2: NASSARAWA LGA PHC DIRECTORY ================= */}
      {activeTab === 'centers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: 'TOKARAWA PHC', count: 10, preceptor: 'CHO Mal. Yusuf Tokarawa', contact: '+234 803 666 0014', focus: 'MCH, Routine Immunization, General Outpatient, Vital Signs' },
            { name: 'YANKABA PHC', count: 6, preceptor: 'CHO Mal. Sani Yankaba', contact: '+234 803 333 0034', focus: 'EPI Vaccination, Family Planning, Community Sanitation' },
            { name: 'NASSARAWA COMPREHENSIVE PHC', count: 4, preceptor: 'Sister Hauwa Nassarawa, RN', contact: '+234 803 222 0040', focus: 'ANC Triage, Nutrition Depot, Maternal Delivery Unit' },
            { name: 'JIGIRYA PHC', count: 3, preceptor: 'CHO Mal. Haruna Jigirya', contact: '+234 803 123 0074', focus: 'Community Health Surveys, Neonatal Care, Home Visitations' },
            { name: 'HOTORO PHC', count: 3, preceptor: 'Mal. Bello Hotoro, CHEW', contact: '+234 803 777 0077', focus: 'EPI Cold Chain, Malaria RDT, Health Education' },
            { name: 'KAWAJI PHC', count: 2, preceptor: 'Malama Jamila Kawaji (CHO)', contact: '+234 803 555 0029', focus: 'Household Hygiene Profiling, Child Growth Monitoring' },
            { name: 'HAYI PHC', count: 1, preceptor: 'CHO Mal. Aminu Hayi', contact: '+234 803 111 0033', focus: 'Primary Health Care Clinical Triage, Immunization' },
            { name: 'D/WADA NSS PHC', count: 1, preceptor: 'Mal. Ibrahim D/Wada, CHEW', contact: '+234 803 444 0015', focus: 'Community Mobilization, School Health Programs' },
            { name: 'T/WADA PHC', count: 1, preceptor: 'Sister Zainab T/Wada, RN', contact: '+234 803 888 0008', focus: 'Maternal Child Health, Community Census' },
            { name: 'K/DAKATA PHC', count: 1, preceptor: 'Mal. Suleiman K/Dakata (CHO)', contact: '+234 803 999 0046', focus: 'Environmental Sanitation, Water Quality Monitoring' },
            { name: 'SAUNA PHC', count: 1, preceptor: 'CHO Mal. Usman Sauna', contact: '+234 803 234 0080', focus: 'Outpatient Triage, Community Health Survey' },
            { name: 'DAKATA PHC', count: 1, preceptor: 'Mal. Kabiru Dakata (CHO)', contact: '+234 803 456 0046', focus: 'Primary Health Clinical Rotations & Immunization Registers' }
          ].map(facility => (
            <div key={facility.name} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3 hover:border-emerald-300 transition-all">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{facility.name}</h3>
                  <p className="text-[11px] text-emerald-800 font-semibold">Nassarawa Local Government, Kano</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 font-mono">
                  {facility.count} Students
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span><strong>Preceptor:</strong> {facility.preceptor}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span><strong>Contact:</strong> {facility.contact}</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-500">
                <span className="font-semibold text-slate-700">Clinical Focus:</span> {facility.focus}
              </div>

              <button
                onClick={() => {
                  setSelectedCenter(facility.name.replace(' PHC', '').replace(' COMPREHENSIVE', ''));
                  setActiveTab('directory');
                }}
                className="w-full py-1.5 text-center text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
              >
                View Assigned Students →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ================= TAB 3: COMMUNITY FIELD LOGBOOK ================= */}
      {activeTab === 'logbook' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Community Health Practicum Field Logbook</h2>
              <p className="text-xs text-slate-500">CHEW Competency Tracking & Supervisor Sign-Off Records</p>
            </div>

            <button
              onClick={() => setShowFieldLogModal(true)}
              className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 self-start shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" /> Log Practical Activity
            </button>
          </div>

          <div className="space-y-4">
            {fieldLogs.map(log => (
              <div
                key={log.id}
                className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50 hover:bg-white hover:border-emerald-300 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 uppercase font-mono">
                      {log.facility}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm">{log.activity}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {log.status === 'verified' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified by {log.supervisor}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        <Clock className="w-3.5 h-3.5" /> Pending Sign-Off ({log.supervisor})
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-600 italic bg-white p-3 rounded-lg border border-slate-100 leading-relaxed">
                  "{log.summary}"
                </p>

                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-200/60">
                  <span>Logged Date: <strong>{log.date}</strong></span>
                  <span>Competency Category: <strong>Field Health Extension</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= MODAL 1: OFFICIAL POSTING SLIP ================= */}
      {showSlipModal && selectedPosting && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 border border-slate-200 max-h-[90vh] overflow-y-auto">
            {/* Action Bar */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-200">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Official Practicum Allocation Slip</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Slip
                </button>
                <button
                  onClick={() => setShowSlipModal(false)}
                  className="text-slate-400 hover:text-slate-700 text-sm font-bold px-2 py-1"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Printable Document Box */}
            <div className="border-2 border-emerald-800 rounded-2xl p-6 sm:p-8 bg-gradient-to-b from-emerald-50/20 via-white to-emerald-50/10 space-y-6 relative overflow-hidden">
              {/* College Header */}
              <div className="text-center space-y-1 pb-4 border-b-2 border-emerald-800/40">
                <div className="flex justify-center mb-2">
                  <OfficialSealLogo className="w-16 h-16" />
                </div>
                <h2 className="font-black text-lg sm:text-xl text-emerald-950 uppercase tracking-tight">
                  RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY
                </h2>
                <div className="text-xs font-bold text-slate-700 tracking-wider">
                  (RIGCHEST) — KANO STATE, NIGERIA
                </div>
                <div className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wide">
                  Department of Community Health Extension Workers (CHEW)
                </div>
                <div className="inline-block mt-2 px-4 py-1 rounded-full bg-emerald-800 text-white font-mono font-bold text-xs">
                  LEVEL 100 PRACTICAL POSTING LETTER
                </div>
              </div>

              {/* Student Details Grid */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Student Full Name</span>
                  <div className="font-black text-slate-900 text-sm">{selectedPosting.studentName}</div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Registration Number</span>
                  <div className="font-mono font-bold text-emerald-800 text-sm">{selectedPosting.registrationNo}</div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Academic Programme</span>
                  <div className="font-semibold text-slate-800">{selectedPosting.programme}</div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Academic Level & Session</span>
                  <div className="font-semibold text-slate-800">Level {selectedPosting.level} • {selectedPosting.academicSession}</div>
                </div>
              </div>

              {/* Posting Center Highlight */}
              <div className="bg-emerald-900 text-white rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Allocated Center / Facility</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-800 text-emerald-200">Official Placement</span>
                </div>
                <div className="text-lg font-black text-white">{selectedPosting.address} PRIMARY HEALTH CARE CENTRE</div>
                <div className="text-xs text-emerald-200 font-medium">{selectedPosting.localGovernment}, KANO STATE</div>
                <div className="text-[11px] text-emerald-100 pt-1 border-t border-emerald-700/50 flex justify-between">
                  <span>Supervisor: <strong>{selectedPosting.supervisorName || 'Designated Preceptor'}</strong></span>
                  <span>Duration: <strong>12 Weeks Practicum</strong></span>
                </div>
              </div>

              {/* Instructions & Guidelines */}
              <div className="space-y-1 text-[11px] text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-emerald-700" /> Student Practicum Instructions:
                </div>
                <p>1. Report to the Officer-in-Charge (OIC) at the designated PHC facility on or before the commencement date.</p>
                <p>2. Maintain 100% adherence to college clinical dress code (crisp white lab coat, identification badge, and practical kit).</p>
                <p>3. Complete daily log entries in your field logbook and obtain weekly signatures from your supervisor.</p>
              </div>

              {/* QR Code and Signatures */}
              <div className="flex items-end justify-between pt-4 border-t border-slate-200">
                <div className="space-y-1 text-center">
                  <QRCodeDisplay value={`RIGCHEST-POSTING-${selectedPosting.registrationNo}-${selectedPosting.address}`} size={64} />
                  <div className="text-[9px] font-mono text-slate-400">Security Encrypted</div>
                </div>

                <div className="text-center space-y-1">
                  <div className="w-36 border-b border-slate-400 mx-auto"></div>
                  <div className="text-[10px] font-bold text-slate-800">Mal. Ibrahim Haruna</div>
                  <div className="text-[9px] text-slate-500">Coordinator, Clinical Postings</div>
                </div>

                <div className="text-center space-y-1">
                  <div className="w-36 border-b border-slate-400 mx-auto"></div>
                  <div className="text-[10px] font-bold text-slate-800">Dr. Aminu Gerawa</div>
                  <div className="text-[9px] text-slate-500">Provost / Dean of Health Sciences</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: ADD PRACTICAL POSTING ================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Register New Practical Posting</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreatePosting} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Student Full Name *</label>
                <input
                  type="text"
                  required
                  value={newPostingForm.studentName}
                  onChange={e => setNewPostingForm({ ...newPostingForm, studentName: e.target.value })}
                  placeholder="e.g. AISHA HAMZA UMAR"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Registration / Matric Number *</label>
                <input
                  type="text"
                  required
                  value={newPostingForm.registrationNo}
                  onChange={e => setNewPostingForm({ ...newPostingForm, registrationNo: e.target.value })}
                  placeholder="e.g. RIGCHEST/25A/CHEW/033"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Posting Address / Center *</label>
                  <select
                    value={newPostingForm.address}
                    onChange={e => setNewPostingForm({ ...newPostingForm, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="TOKARAWA">TOKARAWA</option>
                    <option value="YANKABA">YANKABA</option>
                    <option value="NASSARAWA">NASSARAWA</option>
                    <option value="JIGIRYA">JIGIRYA</option>
                    <option value="HOTORO">HOTORO</option>
                    <option value="KAWAJI">KAWAJI</option>
                    <option value="HAYI">HAYI</option>
                    <option value="D/WADA NSS">D/WADA NSS</option>
                    <option value="T/WADA">T/WADA</option>
                    <option value="K/DAKATA">K/DAKATA</option>
                    <option value="SAUNA">SAUNA</option>
                    <option value="DAKATA">DAKATA</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Local Government</label>
                  <input
                    type="text"
                    value={newPostingForm.localGovernment}
                    onChange={e => setNewPostingForm({ ...newPostingForm, localGovernment: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Supervisor Name</label>
                  <input
                    type="text"
                    value={newPostingForm.supervisorName}
                    onChange={e => setNewPostingForm({ ...newPostingForm, supervisorName: e.target.value })}
                    placeholder="e.g. CHO Mal. Yusuf Tokarawa"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Supervisor Phone</label>
                  <input
                    type="text"
                    value={newPostingForm.supervisorPhone}
                    onChange={e => setNewPostingForm({ ...newPostingForm, supervisorPhone: e.target.value })}
                    placeholder="e.g. +234 803 666 0014"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl transition-colors shadow-xs"
              >
                Save & Allocate Practical Posting
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL 3: ADD FIELD LOG ================= */}
      {showFieldLogModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-4 border border-slate-200">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Record Community Field Activity</h3>
              <button onClick={() => setShowFieldLogModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreateFieldLog} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Activity Date *</label>
                <input
                  type="date"
                  required
                  value={newLogForm.date}
                  onChange={e => setNewLogForm({ ...newLogForm, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Practical Activity / Competency *</label>
                <input
                  type="text"
                  required
                  value={newLogForm.activity}
                  onChange={e => setNewLogForm({ ...newLogForm, activity: e.target.value })}
                  placeholder="e.g. Child Growth Monitoring, Vital Signs Profiling & Nutrition Counseling"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Facility / Center Location *</label>
                <input
                  type="text"
                  required
                  value={newLogForm.facility}
                  onChange={e => setNewLogForm({ ...newLogForm, facility: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Clinical Reflection & Procedures Summary *</label>
                <textarea
                  rows={3}
                  required
                  value={newLogForm.summary}
                  onChange={e => setNewLogForm({ ...newLogForm, summary: e.target.value })}
                  placeholder="Detail activities conducted, patient responses, and aseptic/public health protocols observed..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl transition-colors shadow-xs"
              >
                Submit Log for Preceptor Signature
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
