import React, { useState, useEffect } from 'react';
import { Programme, Faculty, Department, Course } from '../../types';
import {
  BookOpen,
  GraduationCap,
  Clock,
  DollarSign,
  Award,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Search,
  Filter,
  Stethoscope
} from 'lucide-react';

interface ProgrammesViewProps {
  onNavigate: (view: string) => void;
}

export const ProgrammesView: React.FC<ProgrammesViewProps> = ({ onNavigate }) => {
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedFaculty, setSelectedFaculty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProg, setSelectedProg] = useState<Programme | null>(null);

  useEffect(() => {
    fetch('/api/public/data')
      .then(res => (res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null))
      .then(d => {
        if (!d) return;
        setProgrammes(d.programmes || []);
        setFaculties(d.faculties || []);
        setDepartments(d.departments || []);
        if (d.programmes && d.programmes.length > 0) {
          setSelectedProg(d.programmes[0]);
        }
      })
      .catch(err => console.error('Failed to load programmes:', err));
  }, []);

  const filteredProgrammes = programmes.filter(p => {
    const matchesFaculty = selectedFaculty === 'all' || p.facultyId === selectedFaculty;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFaculty && matchesSearch;
  });

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Title */}
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-xs">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold uppercase tracking-wider border border-emerald-200">
              <GraduationCap className="w-4 h-4 text-emerald-600" />
              Accredited Curricula & Academic Faculties
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              Faculties, Departments & Health Programmes
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Explore fully accredited professional programmes regulated by the Nursing and Midwifery Council of Nigeria (NMCN), Community Health Practitioners Board (CHPRBN), and Medical Laboratory Science Council of Nigeria (MLSCN).
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              <button
                onClick={() => setSelectedFaculty('all')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${selectedFaculty === 'all' ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
              >
                All Faculties ({programmes.length})
              </button>
              {faculties.map(fac => (
                <button
                  key={fac.id}
                  onClick={() => setSelectedFaculty(fac.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${selectedFaculty === fac.id ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  {fac.code}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search programme or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Main Programme Detail & Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Programme List */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-bold text-slate-900 text-base flex items-center justify-between">
              <span>Available Programmes ({filteredProgrammes.length})</span>
              <span className="text-xs font-normal text-slate-500">Click to view details</span>
            </h2>

            <div className="space-y-3">
              {filteredProgrammes.map((p) => {
                const isSelected = selectedProg?.id === p.id;
                const dept = departments.find(d => d.id === p.departmentId);
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProg(p)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${isSelected ? 'bg-white border-emerald-600 shadow-md ring-2 ring-emerald-500/20' : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'}`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono">
                            {p.code}
                          </span>
                          <span className="text-xs text-slate-500 font-medium">
                            {p.degreeType} • {p.durationYears} Years
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900 text-sm mt-1.5">
                          {p.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {dept?.name}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400 font-semibold uppercase">Annual Fee</p>
                        <p className="text-xs font-bold text-slate-900">
                          ₦{p.annualFee.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Selected Programme Deep-Dive */}
          <div className="lg:col-span-7">
            {selectedProg ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {selectedProg.degreeType} Programme
                      </span>
                      <span className="text-xs font-bold px-2.5 py-1 rounded bg-slate-100 text-slate-700">
                        Duration: {selectedProg.durationYears} Academic Years
                      </span>
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 mt-2">
                      {selectedProg.name}
                    </h2>
                    <p className="text-xs font-semibold text-emerald-700 mt-1">
                      {departments.find(d => d.id === selectedProg.departmentId)?.name}
                    </p>
                  </div>

                  <button
                    onClick={() => onNavigate('admission_wizard')}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl shadow-xs text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <span>Apply for this Programme</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Description */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Curriculum & Programme Overview
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {selectedProg.description}
                  </p>
                </div>

                {/* Requirements */}
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/80 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Statutory Admission Requirements</span>
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-700">
                    {selectedProg.admissionRequirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Financial Structure */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-emerald-950 text-white">
                  <div>
                    <p className="text-[10px] text-emerald-300 uppercase font-semibold">Acceptance Fee</p>
                    <p className="text-base font-bold text-white mt-0.5">
                      ₦{selectedProg.acceptanceFee.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-emerald-300 uppercase font-semibold">Tuition & Clinicals</p>
                    <p className="text-base font-bold text-white mt-0.5">
                      ₦{selectedProg.annualFee.toLocaleString()} / session
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-[10px] text-emerald-300 uppercase font-semibold">Study Mode</p>
                    <p className="text-base font-bold text-emerald-400 mt-0.5">
                      Full Time Clinical
                    </p>
                  </div>
                </div>

                {/* Action footer */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <p className="text-xs text-slate-500">
                    Need counselling or guidance? Contact Admissions Office at <span className="font-semibold text-slate-700">admissions@rgchst.edu.ng</span>
                  </p>
                  <button
                    onClick={() => onNavigate('admission_wizard')}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors"
                  >
                    Start Online Application →
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
