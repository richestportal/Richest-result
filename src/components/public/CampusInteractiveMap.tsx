import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Search, Info, Clock, Building, Compass, Sparkles, Phone, ShieldCheck, Layers } from 'lucide-react';

interface CampusLocation {
  id: string;
  name: string;
  category: string;
  description: string;
  coordinates: { x: number; y: number };
  buildingNumber: string;
  openingHours: string;
  facilities: string[];
  image: string;
}

export const CampusInteractiveMap: React.FC = () => {
  const [locations, setLocations] = useState<CampusLocation[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<CampusLocation | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchLocations = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/campus-map/locations');
        if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
          const data = await res.json();
          if (data.success && Array.isArray(data.locations)) {
            setLocations(data.locations);
            if (data.locations.length > 0) {
              setSelectedLocation(data.locations[0]);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load campus locations:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLocations();
  }, []);

  const categories = ['All', 'Administration', 'Academic & Clinical', 'Laboratories', 'Examinations', 'Library & Study', 'Residential', 'Healthcare & Emergency'];

  const filteredLocations = locations.filter((loc) => {
    const matchesCategory = activeCategory === 'All' || loc.category === activeCategory;
    const matchesSearch = loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.buildingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.facilities.some(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div id="campus-interactive-map" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 rounded-2xl p-6 text-white border border-emerald-800/40 shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-semibold uppercase tracking-wider border border-emerald-400/30">
              <Compass className="w-3.5 h-3.5" />
              Interactive Campus Navigator
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              RGCHST Kano Campus Layout & Virtual Directory
            </h2>
            <p className="text-emerald-100/80 text-xs max-w-xl">
              Plot 14-22 Gerawa Health Sciences Complex, Along Zaria Road, Kano State. Explore lecture theatres, simulation suites, CBT examination halls, and hostels.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3.5 py-2 bg-white/10 rounded-xl text-xs font-semibold backdrop-blur-sm border border-white/15 flex items-center gap-2 text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              24/7 Monitored Campus Complex
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search building, lab, or office..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Map Visualizer & Location Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Visual Map Stage (8 Cols) */}
        <div className="lg:col-span-8 bg-slate-950 rounded-2xl p-6 border border-slate-800 shadow-lg relative min-h-[480px] flex flex-col justify-between overflow-hidden">
          {/* Map Compass & Scale Badge */}
          <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-xs text-slate-300">
            <Compass className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-white">RGCHST Master Plan</span>
            <span className="text-slate-500">• Scale 1:500</span>
          </div>

          {/* SVG Map Canvas */}
          <div className="relative w-full h-[400px] my-auto">
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full filter drop-shadow-md select-none"
            >
              {/* Campus Grounds Background */}
              <rect x="5" y="5" width="90" height="90" rx="6" fill="#0d2818" stroke="#1b4332" strokeWidth="0.8" />

              {/* Internal Walkways / Roads */}
              <path d="M 10 50 L 90 50" stroke="#2d6a4f" strokeWidth="2.5" strokeDasharray="1 1" />
              <path d="M 50 10 L 50 90" stroke="#2d6a4f" strokeWidth="2.5" strokeDasharray="1 1" />
              <circle cx="50" cy="50" r="8" fill="#1b4332" stroke="#40916c" strokeWidth="1" />
              <text x="50" y="51" fill="#95d5b2" fontSize="2.5" textAnchor="middle" fontWeight="bold">Central Quadrangle</text>

              {/* Building Blocks */}
              <rect x="30" y="28" width="16" height="14" rx="2" fill="#1e3a8a" opacity="0.6" />
              <rect x="47" y="20" width="16" height="14" rx="2" fill="#065f46" opacity="0.6" />
              <rect x="60" y="40" width="16" height="16" rx="2" fill="#92400e" opacity="0.6" />
              <rect x="20" y="55" width="16" height="14" rx="2" fill="#3730a3" opacity="0.6" />
              <rect x="34" y="65" width="16" height="14" rx="2" fill="#155e75" opacity="0.6" />
              <rect x="72" y="62" width="16" height="16" rx="2" fill="#4c1d95" opacity="0.6" />
              <rect x="14" y="18" width="16" height="14" rx="2" fill="#991b1b" opacity="0.6" />

              {/* Interactive Location Pins */}
              {filteredLocations.map((loc) => {
                const isSelected = selectedLocation?.id === loc.id;
                return (
                  <g
                    key={loc.id}
                    onClick={() => setSelectedLocation(loc)}
                    className="cursor-pointer transition-transform hover:scale-125"
                    style={{ transformOrigin: `${loc.coordinates.x}% ${loc.coordinates.y}%` }}
                  >
                    {/* Pulsing ring for selected pin */}
                    {isSelected && (
                      <circle
                        cx={loc.coordinates.x}
                        cy={loc.coordinates.y}
                        r="5"
                        fill="none"
                        stroke="#34d399"
                        strokeWidth="0.8"
                        className="animate-ping"
                      />
                    )}
                    <circle
                      cx={loc.coordinates.x}
                      cy={loc.coordinates.y}
                      r={isSelected ? 3.5 : 2.5}
                      fill={isSelected ? '#10b981' : '#f59e0b'}
                      stroke="#ffffff"
                      strokeWidth="0.8"
                    />
                    <text
                      x={loc.coordinates.x}
                      y={loc.coordinates.y - 4}
                      fill="#ffffff"
                      fontSize="2.8"
                      textAnchor="middle"
                      fontWeight="bold"
                      className="drop-shadow-sm"
                    >
                      {loc.buildingNumber}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Map Footer Legend */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-3 border-t border-white/10 z-10 flex-wrap gap-2">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                Selected Facility
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                Active Campus Building
              </span>
            </div>
            <span>Click any pin to inspect facilities</span>
          </div>
        </div>

        {/* Selected Facility Details Sidebar (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          {selectedLocation ? (
            <div className="space-y-4">
              {/* Image Preview */}
              <div className="relative rounded-xl overflow-hidden aspect-16/9 border border-slate-200 shadow-xs">
                <img
                  src={selectedLocation.image}
                  alt={selectedLocation.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 px-2.5 py-1 bg-black/75 text-white rounded-md text-[10px] font-bold font-mono">
                  {selectedLocation.buildingNumber}
                </span>
                <span className="absolute bottom-2 left-2 px-2.5 py-1 bg-emerald-800/90 text-white rounded-md text-[10px] font-bold">
                  {selectedLocation.category}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  {selectedLocation.name}
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {selectedLocation.description}
                </p>
              </div>

              {/* Hours */}
              <div className="p-3 bg-slate-50 rounded-xl text-xs flex items-center gap-2 text-slate-700 border border-slate-100">
                <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
                <div>
                  <span className="font-bold block text-slate-900">Access Hours:</span>
                  <span className="text-[11px] text-slate-600">{selectedLocation.openingHours}</span>
                </div>
              </div>

              {/* Facilities Included */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Key Units & Offices Inside:
                </span>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {selectedLocation.facilities.map((f, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 space-y-2 my-auto">
              <MapPin className="w-8 h-8 mx-auto" />
              <p className="text-xs">Select a campus pin on the master map to view details.</p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-semibold">Need directions on arrival?</span>
            <a
              href="https://maps.google.com"
              target="_blank"
              rel="noreferrer"
              className="font-bold text-emerald-800 hover:underline flex items-center gap-1"
            >
              <span>Open in Google Maps</span>
              <Navigation className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
