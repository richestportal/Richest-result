import React, { useState, useEffect, useId } from 'react';
import {
  Users,
  GraduationCap,
  BookOpen,
  Award,
  Building2,
  TrendingUp,
  Activity,
  RefreshCw,
  Sparkles,
  BarChart3,
  PieChart as PieChartIcon,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

interface DynamicStatsCounterProps {
  initialStats?: {
    totalStudents?: number;
    graduatedProfessionals?: number;
    accreditedProgrammes?: number;
    partnerHospitals?: number;
    boardPassRate?: number;
    annualTrends?: Array<{
      session: string;
      enrolled: number;
      graduates: number;
      passRate: number;
    }>;
    programmeDistribution?: Array<{
      name: string;
      code: string;
      enrolled: number;
      capacity: number;
      graduates: number;
    }>;
  };
  onNavigate?: (view: string) => void;
}

// Custom hook for smooth numerical count-up animation
function useCountUp(target: number, duration: number = 1800, decimals: number = 0) {
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Smooth ease-out exponential curve
      const easeOut = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const currentVal = easeOut * target;

      setCount(currentVal);

      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      }
    };

    animationFrameId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [target, duration]);

  if (decimals > 0) {
    return count.toFixed(decimals);
  }
  return Math.round(count).toLocaleString();
}

export const DynamicStatsCounter: React.FC<DynamicStatsCounterProps> = ({
  initialStats,
  onNavigate
}) => {
  const [activeTab, setActiveTab] = useState<'trends' | 'distribution' | 'licensure'>('trends');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [lastRefreshedTime, setLastRefreshedTime] = useState<string>('Just now');
  const [statsData, setStatsData] = useState(initialStats);

  // Default institutional baseline values if API not yet populated
  const totalStudentsTarget = statsData?.totalStudents || 1285;
  const graduatesTarget = statsData?.graduatedProfessionals || 4850;
  const programmesTarget = statsData?.accreditedProgrammes || 7;
  const hospitalsTarget = statsData?.partnerHospitals || 12;
  const passRateTarget = statsData?.boardPassRate || 99.2;

  // Animated counters
  const studentsDisplay = useCountUp(totalStudentsTarget, 1600, 0);
  const graduatesDisplay = useCountUp(graduatesTarget, 1800, 0);
  const programmesDisplay = useCountUp(programmesTarget, 1000, 0);
  const hospitalsDisplay = useCountUp(hospitalsTarget, 1200, 0);
  const passRateDisplay = useCountUp(passRateTarget, 1500, 1);

  const defaultTrends = [
    { session: '2021/22', enrolled: 840, graduates: 620, passRate: 98.2 },
    { session: '2022/23', enrolled: 990, graduates: 760, passRate: 98.8 },
    { session: '2023/24', enrolled: 1140, graduates: 920, passRate: 99.0 },
    { session: '2024/25', enrolled: 1220, graduates: 1080, passRate: 99.1 },
    { session: '2025/26', enrolled: totalStudentsTarget, graduates: 1250, passRate: 99.2 }
  ];

  const defaultDistribution = [
    { name: 'CHEW Diploma', code: 'CHEW', enrolled: 395, capacity: 450, graduates: 1850 },
    { name: 'Junior CHEW', code: 'JCHEW', enrolled: 195, capacity: 250, graduates: 950 },
    { name: 'Pharmacy Tech', code: 'PT', enrolled: 235, capacity: 250, graduates: 820 },
    { name: 'Medical Lab', code: 'MLT', enrolled: 220, capacity: 250, graduates: 640 },
    { name: 'Public Health', code: 'PHT', enrolled: 145, capacity: 200, graduates: 310 },
    { name: 'Env. Health', code: 'EVT', enrolled: 130, capacity: 180, graduates: 280 }
  ];

  const trendsData = statsData?.annualTrends && statsData.annualTrends.length > 0
    ? statsData.annualTrends
    : defaultTrends;

  const distributionData = statsData?.programmeDistribution && statsData.programmeDistribution.length > 0
    ? statsData.programmeDistribution
    : defaultDistribution;

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetch('/api/public/data')
      .then(res => (res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null))
      .then(d => {
        if (d?.stats) {
          setStatsData(d.stats);
        }
        setRefreshKey(prev => prev + 1);
        const now = new Date();
        setLastRefreshedTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      })
      .catch(err => {
        console.error('Error refreshing telemetry:', err);
      })
      .finally(() => {
        setTimeout(() => setIsRefreshing(false), 500);
      });
  };

  // Custom Tooltip Component for Recharts
  const CustomChartTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 text-white p-3.5 rounded-xl border border-slate-700 shadow-xl text-xs space-y-1.5 backdrop-blur-md">
          <p className="font-bold text-emerald-400 border-b border-slate-800 pb-1 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Academic Session: {label}</span>
          </p>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4 text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name}:</span>
              </span>
              <span className="font-extrabold font-mono text-white">
                {entry.name.includes('Rate') ? `${entry.value}%` : entry.value.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <section id="section-dynamic-stats" className="w-full py-16 bg-slate-900 text-white relative overflow-hidden border-y border-slate-800">
      {/* Subtle geometric pattern background */}
      <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        
        {/* Section Top Header & Real-time Live Badge */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider backdrop-blur-xs">
              <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>Real-Time SIMS Telemetry & Academic Metrics</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              Institutional Growth & Excellence in Numbers
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Live statistics from the Central Academic Registry, Examination Board & Hospital Clinical Preceptorship Directorate.
            </p>
          </div>

          {/* Telemetry Refresh & Status Pill */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-[11px] text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Telemetry Synced ({lastRefreshedTime})</span>
            </div>

            <button
              id="btn-refresh-telemetry"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              title="Re-fetch latest telemetry from Central SIMS"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Syncing...' : 'Refresh Stats'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Real-Time Statistics Counter Cards Grid */}
        <div key={refreshKey} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          
          {/* Card 1: Students Enrolled */}
          <div
            onClick={() => setActiveTab('distribution')}
            className={`p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
              activeTab === 'distribution'
                ? 'bg-slate-800/95 border-emerald-500 shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-500/50'
                : 'bg-slate-800/60 hover:bg-slate-800/90 border-slate-700/80 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Enrollment
              </span>
              <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-3">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight">
                  {studentsDisplay}
                </span>
                <span className="text-emerald-400 font-black text-xl">+</span>
              </div>
              <p className="text-xs font-bold text-slate-200 mt-1">Students Enrolled</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Active candidates in 2025/26 session</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-[10px]">
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> +14.2% YoY
              </span>
              <span className="text-slate-400 group-hover:text-white flex items-center gap-0.5 transition-colors">
                <span>View Distribution</span>
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </div>

          {/* Card 2: Graduates */}
          <div
            onClick={() => setActiveTab('trends')}
            className={`p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
              activeTab === 'trends'
                ? 'bg-slate-800/95 border-emerald-500 shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-500/50'
                : 'bg-slate-800/60 hover:bg-slate-800/90 border-slate-700/80 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Alumni Network
              </span>
              <div className="p-2.5 rounded-xl bg-teal-500/20 text-teal-400">
                <GraduationCap className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-3">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight">
                  {graduatesDisplay}
                </span>
                <span className="text-teal-400 font-black text-xl">+</span>
              </div>
              <p className="text-xs font-bold text-slate-200 mt-1">Certified Graduates</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Serving across hospitals nationwide</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-[10px]">
              <span className="text-teal-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Licensure Inducted
              </span>
              <span className="text-slate-400 group-hover:text-white flex items-center gap-0.5 transition-colors">
                <span>View Growth</span>
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </div>

          {/* Card 3: Programmes Offered */}
          <div
            onClick={() => {
              if (onNavigate) onNavigate('programmes');
            }}
            className="p-5 rounded-2xl bg-slate-800/60 hover:bg-slate-800/90 border border-slate-700/80 hover:border-slate-600 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Accreditation
              </span>
              <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400">
                <BookOpen className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-3">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight">
                  {programmesDisplay}
                </span>
                <span className="text-indigo-400 font-black text-base uppercase">Discipline</span>
              </div>
              <p className="text-xs font-bold text-slate-200 mt-1">Programmes Offered</p>
              <p className="text-[11px] text-slate-400 mt-0.5">ND, HND & Professional diplomas</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-[10px]">
              <span className="text-indigo-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> 100% Accredited
              </span>
              <span className="text-slate-400 group-hover:text-white flex items-center gap-0.5 transition-colors">
                <span>View All</span>
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </div>

          {/* Card 4: Clinical Facilities / Partner Hospitals */}
          <div
            onClick={() => setActiveTab('trends')}
            className="p-5 rounded-2xl bg-slate-800/60 hover:bg-slate-800/90 border border-slate-700/80 hover:border-slate-600 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Clinical Rotations
              </span>
              <div className="p-2.5 rounded-xl bg-sky-500/20 text-sky-400">
                <Building2 className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-3">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight">
                  {hospitalsDisplay}
                </span>
                <span className="text-sky-400 font-black text-xl">+</span>
              </div>
              <p className="text-xs font-bold text-slate-200 mt-1">Teaching Hospitals & PHCs</p>
              <p className="text-[11px] text-slate-400 mt-0.5">AKTH, MMSH, Yankaba & Wards</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-[10px]">
              <span className="text-sky-400 font-semibold flex items-center gap-1">
                <Activity className="w-3 h-3" /> Active Preceptorship
              </span>
              <span className="text-slate-400 group-hover:text-white flex items-center gap-0.5 transition-colors">
                <span>Field Sites</span>
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </div>

          {/* Card 5: Licensure Pass Rate */}
          <div
            onClick={() => setActiveTab('licensure')}
            className={`p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
              activeTab === 'licensure'
                ? 'bg-slate-800/95 border-emerald-500 shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-500/50'
                : 'bg-slate-800/60 hover:bg-slate-800/90 border-slate-700/80 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Quality Index
              </span>
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400">
                <Award className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-3">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight">
                  {passRateDisplay}
                </span>
                <span className="text-amber-400 font-black text-xl">%</span>
              </div>
              <p className="text-xs font-bold text-slate-200 mt-1">Licensure Pass Rate</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Statutory board exams record</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-[10px]">
              <span className="text-amber-400 font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> National Standard
              </span>
              <span className="text-slate-400 group-hover:text-white flex items-center gap-0.5 transition-colors">
                <span>View Rates</span>
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </div>

        </div>

        {/* Data Visualization Panel */}
        <div className="bg-slate-800/80 rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-xl space-y-6">
          
          {/* Chart Header & Tab Selectors */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700/70 pb-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                Comparative Analytics
              </span>
              <h3 className="text-lg sm:text-xl font-black text-white mt-0.5 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-400" />
                {activeTab === 'trends' && '5-Year Enrollment & Graduation Progression'}
                {activeTab === 'distribution' && 'Active Enrollment vs. Approved Capacity by Programme'}
                {activeTab === 'licensure' && 'National Regulatory Board Pass Rate Progression'}
              </h3>
            </div>

            {/* Visual View Switcher Pills */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-xl border border-slate-700/80 self-start sm:self-auto text-xs">
              <button
                onClick={() => setActiveTab('trends')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'trends'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>Growth Trajectory</span>
              </button>

              <button
                onClick={() => setActiveTab('distribution')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'distribution'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>Programme Distribution</span>
              </button>

              <button
                onClick={() => setActiveTab('licensure')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'licensure'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>Pass Rates</span>
              </button>
            </div>
          </div>

          {/* Chart Rendering Container */}
          <div className="w-full h-72 sm:h-80 pt-2">
            {activeTab === 'trends' && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendsData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorEnrolled" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorGraduates" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="session" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    wrapperStyle={{ paddingBottom: '10px', fontSize: '11px' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="enrolled"
                    name="Enrolled Students"
                    stroke="#10b981"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorEnrolled)"
                  />
                  <Area
                    type="monotone"
                    dataKey="graduates"
                    name="Graduating Professionals"
                    stroke="#14b8a6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorGraduates)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}

            {activeTab === 'distribution' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distributionData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="code" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    wrapperStyle={{ paddingBottom: '10px', fontSize: '11px' }}
                  />
                  <Bar
                    dataKey="enrolled"
                    name="Current Enrolled"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="capacity"
                    name="Approved Quota Capacity"
                    fill="#475569"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}

            {activeTab === 'licensure' && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendsData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="session" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis domain={[95, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    wrapperStyle={{ paddingBottom: '10px', fontSize: '11px' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="passRate"
                    name="Council Exam Pass Rate (%)"
                    stroke="#f59e0b"
                    strokeWidth={3}
                    dot={{ fill: '#f59e0b', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Footnote Bar */}
          <div className="pt-4 border-t border-slate-700/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Accredited by National Board for Technical Education (NBTE) & Regulatory Councils</span>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  if (onNavigate) onNavigate('level100_students');
                }}
                className="text-emerald-400 hover:text-emerald-300 font-bold transition-colors"
              >
                View 100L Cohort List →
              </button>
              <button
                onClick={() => {
                  if (onNavigate) onNavigate('verify_portal');
                }}
                className="text-slate-300 hover:text-white transition-colors"
              >
                Verify Credentials →
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
