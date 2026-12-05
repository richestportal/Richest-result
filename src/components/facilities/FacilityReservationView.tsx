import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Sparkles,
  BookOpen,
  Activity,
  Microscope,
  ChevronRight,
  Printer,
  X,
  FileText,
  ShieldCheck,
  Tag
} from 'lucide-react';
import { FacilityItem, FacilityBooking, FacilityCategory } from '../../types';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { OfficialSealLogo } from '../common/OfficialSealLogo';

interface FacilityReservationViewProps {
  onNavigate?: (view: string) => void;
  userRole?: 'student' | 'staff' | 'public';
}

export const FacilityReservationView: React.FC<FacilityReservationViewProps> = ({
  onNavigate,
  userRole = 'student'
}) => {
  const [activeCategory, setActiveCategory] = useState<FacilityCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFacility, setSelectedFacility] = useState<FacilityItem | null>(null);
  const [activeTab, setActiveTab] = useState<'browse' | 'my_bookings'>('browse');

  // Booking Form State
  const [bookingDate, setBookingDate] = useState('2026-09-02');
  const [startTime, setStartTime] = useState('10:00 AM');
  const [endTime, setEndTime] = useState('12:00 PM');
  const [attendeesCount, setAttendeesCount] = useState(2);
  const [purpose, setPurpose] = useState('Medical Biochemistry revision group study');
  const [bookerName, setBookerName] = useState('Maryam Bello Kabir');
  const [bookerId, setBookerId] = useState('RGCHST/CHEW/2024/088');
  const [bookerEmail, setBookerEmail] = useState('m.bello@student.rigchest.edu.ng');
  const [latestConfirmedBooking, setLatestConfirmedBooking] = useState<FacilityBooking | null>(null);

  // Available Facilities Database
  const facilities: FacilityItem[] = [
    // Library Study Rooms
    {
      id: 'fac-lib-1',
      name: 'Collaborative Clinical Case Study Room A',
      category: 'library_study_room',
      location: 'Main E-Library Complex, 1st Floor, Room L-102',
      capacityOrUnits: 'Up to 6 Persons',
      availableHours: '08:00 AM - 08:00 PM (Mon - Sat)',
      equipmentSpecs: ['55-inch UHD Smart Display for presentation', 'Whiteboard & Markers', 'Power sockets with surge protectors', 'High-Speed Wi-Fi 6'],
      rules: ['No food or open beverage cups allowed', 'Keep noise within conversational levels', 'Maximum 3 hours per slot'],
      requiresApproval: false,
      status: 'available',
      imageUrl: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=400'
    },
    {
      id: 'fac-lib-2',
      name: 'Silent Research & Thesis Carrel Pod #08',
      category: 'library_study_room',
      location: 'E-Library Quiet Zone, Ground Floor',
      capacityOrUnits: '1 Person (Private Carrel)',
      availableHours: '08:00 AM - 09:00 PM (Daily)',
      equipmentSpecs: ['Ergonomic Task Chair', 'LED Desk Lamp with dimming', 'LAN Ethernet Port', 'Dual USB-C Power Hub'],
      rules: ['Absolute silence required', 'No phone calls'],
      requiresApproval: false,
      status: 'available',
      imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=400'
    },
    {
      id: 'fac-lib-3',
      name: 'Digital Health Informatics Terminal Suite',
      category: 'library_study_room',
      location: 'Health Science Library, Room L-204',
      capacityOrUnits: '4 Persons',
      availableHours: '09:00 AM - 05:00 PM',
      equipmentSpecs: ['Dedicated workstations with SPSS / Epi Info software', 'PubMed / Hinari portal offline mirror', 'Direct Network Printer'],
      rules: ['Reserved for data analysis and research projects'],
      requiresApproval: true,
      status: 'available',
      imageUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=400'
    },

    // Sports & Recreation
    {
      id: 'fac-sport-1',
      name: 'Synthetic Turf Futsal / Mini-Football Pitch',
      category: 'sports_facility',
      location: 'Sports & Student Activity Complex (West Campus)',
      capacityOrUnits: 'Up to 20 Players',
      availableHours: '04:00 PM - 07:00 PM (Daily)',
      equipmentSpecs: ['FIFA-grade synthetic astroturf', 'Night floodlighting', 'Scoreboard & spectator benches', 'First Aid Station on-site'],
      rules: ['Appropriate sports footwear only (no metal studs)', 'Must clean up after use'],
      requiresApproval: false,
      status: 'available',
      imageUrl: 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&q=80&w=400'
    },
    {
      id: 'fac-sport-2',
      name: 'Outdoor Badminton & Volleyball Court',
      category: 'sports_facility',
      location: 'North Campus Sports Quad',
      capacityOrUnits: '4 - 12 Players',
      availableHours: '07:00 AM - 06:30 PM',
      equipmentSpecs: ['Standard regulation net', 'Non-slip acrylic court surface', 'Rackets & balls available from sports store'],
      rules: ['Register with Sports Officer prior to play'],
      requiresApproval: false,
      status: 'available',
      imageUrl: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=400'
    },

    // Laboratory Equipment & Clinical Simulation
    {
      id: 'fac-lab-1',
      name: 'Automated 5-Part Hematology Analyzer Station',
      category: 'laboratory_equipment',
      location: 'Central Medical Laboratory, Hematology Bench #03',
      capacityOrUnits: '1 - 2 Students with Technologist',
      availableHours: '09:00 AM - 04:00 PM (Mon - Fri)',
      equipmentSpecs: ['Mindray BC-5000 5-Part Auto Hematology Analyzer', 'Calibrated control reagents', 'Barcode sample tube reader', 'Digital differential counter'],
      rules: ['Mandatory Lab Coat and PPE', 'Supervision by a licensed MLT Technologist required', 'Log QC results in bench registry'],
      requiresApproval: true,
      status: 'available',
      imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=400'
    },
    {
      id: 'fac-lab-2',
      name: 'High-Resolution Binocular Research Microscope #06',
      category: 'laboratory_equipment',
      location: 'Medical Microbiology & Parasitology Lab, Station 6',
      capacityOrUnits: '1 Student',
      availableHours: '08:30 AM - 05:00 PM',
      equipmentSpecs: ['Olympus CX23 Binocular Microscope with 100x Oil Immersion', 'Built-in LED illumination', 'Immersion oil and lens paper provided'],
      rules: ['Clean oil lens with ethanol solution after use', 'Cover with dust shield when finished'],
      requiresApproval: false,
      status: 'available',
      imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=400'
    },
    {
      id: 'fac-lab-3',
      name: 'Maternal Birthing & Neonatal CPR Simulation Manikin',
      category: 'laboratory_equipment',
      location: 'Clinical Skills & Nursing Demonstration Suite, Ward Sim 2',
      capacityOrUnits: 'Up to 4 Students',
      availableHours: '10:00 AM - 04:00 PM',
      equipmentSpecs: ['Gaumard Advanced Birthing Simulator with fetal delivery mechanism', 'Auscultation sound simulator (fetal heart rate)', 'Neonatal resuscitation kit'],
      rules: ['Only approved water-based lubricants to be used', 'Clinical supervisor endorsement required for independent drills'],
      requiresApproval: true,
      status: 'available',
      imageUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=400'
    }
  ];

  // User's active booking history (simulated state)
  const [userBookings, setUserBookings] = useState<FacilityBooking[]>([
    {
      id: 'bk-1',
      bookingCode: 'RIG-RES-2026-9142',
      facilityId: 'fac-lib-1',
      facilityName: 'Collaborative Clinical Case Study Room A',
      category: 'library_study_room',
      bookerName: 'Maryam Bello Kabir',
      bookerRole: 'Student',
      bookerId: 'RGCHST/CHEW/2024/088',
      bookerEmail: 'm.bello@student.rigchest.edu.ng',
      date: '2026-08-30',
      startTime: '02:00 PM',
      endTime: '04:00 PM',
      attendeesCount: 4,
      purpose: 'Integrated Community Health diagnosis case study discussion',
      status: 'Confirmed',
      createdAt: '2026-08-26'
    }
  ]);

  const filteredFacilities = facilities.filter(fac => {
    const matchesCat = activeCategory === 'all' || fac.category === activeCategory;
    const matchesSearch = fac.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fac.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fac.capacityOrUnits.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacility) return;

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newBooking: FacilityBooking = {
      id: `bk-${Date.now()}`,
      bookingCode: `RIG-RES-2026-${randomNum}`,
      facilityId: selectedFacility.id,
      facilityName: selectedFacility.name,
      category: selectedFacility.category,
      bookerName,
      bookerRole: 'Student',
      bookerId,
      bookerEmail,
      date: bookingDate,
      startTime,
      endTime,
      attendeesCount,
      purpose,
      status: selectedFacility.requiresApproval ? 'Pending Review' : 'Confirmed',
      createdAt: new Date().toISOString().split('T')[0]
    };

    setUserBookings([newBooking, ...userBookings]);
    setLatestConfirmedBooking(newBooking);
    setSelectedFacility(null);
  };

  const handleCancelBooking = (bookingId: string) => {
    if (confirm('Are you sure you wish to cancel this reservation?')) {
      setUserBookings(userBookings.map(b => b.id === bookingId ? { ...b, status: 'Cancelled' as const } : b));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header Hero */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-emerald-950 text-white rounded-3xl p-8 shadow-xl border border-emerald-500/30 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black uppercase tracking-wider border border-emerald-400/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>CENTRAL CAMPUS RESOURCE & FACILITY SCHEDULER</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white">
              Campus Facility & <span className="text-emerald-400">Equipment Reservation</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Book library collaborative study suites, outdoor sports fields, and advanced medical laboratory diagnostic equipment for group studies, clinical drills, and academic research.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setActiveTab('browse')}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                activeTab === 'browse'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/40'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Browse Facilities
            </button>
            <button
              onClick={() => setActiveTab('my_bookings')}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-1.5 ${
                activeTab === 'my_bookings'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/40'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>My Reservations ({userBookings.length})</span>
            </button>
          </div>
        </div>

        {/* TAB 1: BROWSE & BOOK */}
        {activeTab === 'browse' && (
          <div className="space-y-6">
            {/* Filter & Search Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search rooms, sports courts, lab equipment..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" /> Category:
                </span>
                {[
                  { id: 'all', label: 'All Resources' },
                  { id: 'library_study_room', label: 'Library Study Rooms' },
                  { id: 'sports_facility', label: 'Sports Facilities' },
                  { id: 'laboratory_equipment', label: 'Lab & Clinical Equipment' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id as any)}
                    className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-colors shrink-0 ${
                      activeCategory === cat.id
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Facilities Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFacilities.map(fac => (
                <div
                  key={fac.id}
                  className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    {/* Image Header */}
                    <div className="relative h-44 w-full bg-slate-900">
                      <img
                        src={fac.imageUrl}
                        alt={fac.name}
                        className="w-full h-full object-cover opacity-85"
                      />
                      <div className="absolute top-3 left-3">
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase text-white bg-slate-900/80 backdrop-blur-sm border border-white/20">
                          {fac.category === 'library_study_room' && '📚 Library Suite'}
                          {fac.category === 'sports_facility' && '⚽ Sports Arena'}
                          {fac.category === 'laboratory_equipment' && '🔬 Clinical Lab'}
                        </span>
                      </div>
                      <div className="absolute bottom-3 right-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300">
                          ● {fac.status.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-3">
                      <h3 className="font-extrabold text-slate-900 text-base leading-tight">
                        {fac.name}
                      </h3>

                      <div className="space-y-1.5 text-xs text-slate-600">
                        <p className="flex items-center gap-2">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{fac.location}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>Capacity: {fac.capacityOrUnits}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>Hours: {fac.availableHours}</span>
                        </p>
                      </div>

                      {/* Equipment Specs Pills */}
                      {fac.equipmentSpecs && (
                        <div className="pt-2 border-t border-slate-100">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                            Key Equipment / Features:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {fac.equipmentSpecs.slice(0, 3).map((spec, sIdx) => (
                              <span
                                key={sIdx}
                                className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium"
                              >
                                {spec}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action button footer */}
                  <div className="p-5 pt-0">
                    <button
                      onClick={() => setSelectedFacility(fac)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider transition-colors shadow-sm flex items-center justify-center gap-2"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Reserve This Facility</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: MY BOOKINGS */}
        {activeTab === 'my_bookings' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    My Facility Reservations History
                  </h3>
                  <p className="text-xs text-slate-500">
                    Manage and present your official reservation access codes upon arrival.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('browse')}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors"
                >
                  + Book Another Facility
                </button>
              </div>

              {userBookings.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  No reservations on record. Browse available facilities to make a booking.
                </div>
              ) : (
                <div className="space-y-4">
                  {userBookings.map(bk => (
                    <div
                      key={bk.id}
                      className="p-5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                            {bk.bookingCode}
                          </span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              bk.status === 'Confirmed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : bk.status === 'Pending Review'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            ● {bk.status}
                          </span>
                        </div>
                        <h4 className="font-extrabold text-sm text-slate-900">
                          {bk.facilityName}
                        </h4>
                        <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            Date: {bk.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            Time: {bk.startTime} - {bk.endTime}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-slate-400" />
                            Attendees: {bk.attendeesCount}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 italic">
                          Purpose: {bk.purpose}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => setLatestConfirmedBooking(bk)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1"
                        >
                          <FileText className="w-3.5 h-3.5 text-emerald-600" />
                          <span>View Pass / QR</span>
                        </button>
                        {bk.status !== 'Cancelled' && (
                          <button
                            onClick={() => handleCancelBooking(bk.id)}
                            className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* MODAL: BOOKING FORM */}
        {selectedFacility && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h4 className="font-black text-slate-900 text-base">
                    Facility Reservation Booking
                  </h4>
                  <p className="text-xs text-slate-500 truncate max-w-xs">{selectedFacility.name}</p>
                </div>
                <button
                  onClick={() => setSelectedFacility(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateBooking} className="space-y-4">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-emerald-700" />
                    <span>{selectedFacility.location}</span>
                  </p>
                  <p className="text-[11px] text-emerald-800">
                    Capacity: {selectedFacility.capacityOrUnits} • Available: {selectedFacility.availableHours}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Reservation Date</label>
                    <input
                      type="date"
                      required
                      value={bookingDate}
                      onChange={e => setBookingDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Number of Attendees</label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      required
                      value={attendeesCount}
                      onChange={e => setAttendeesCount(parseInt(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Start Time</label>
                    <select
                      value={startTime}
                      onChange={e => setStartTime(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                    >
                      {['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">End Time</label>
                    <select
                      value={endTime}
                      onChange={e => setEndTime(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                    >
                      {['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Purpose of Booking / Course Code</label>
                  <textarea
                    rows={2}
                    required
                    value={purpose}
                    onChange={e => setPurpose(e.target.value)}
                    placeholder="e.g. CHEW 214 Maternal Anatomy Revision or Histopathology Slide Reading..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Booker Name</label>
                    <input
                      type="text"
                      required
                      value={bookerName}
                      onChange={e => setBookerName(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Matric / Staff ID</label>
                    <input
                      type="text"
                      required
                      value={bookerId}
                      onChange={e => setBookerId(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                    />
                  </div>
                </div>

                {selectedFacility.rules && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="text-[11px] font-bold text-slate-700 mb-1">Facility Usage Rules:</p>
                    <ul className="text-[10px] text-slate-500 space-y-0.5 list-disc pl-4">
                      {selectedFacility.rules.map((rule, rI) => (
                        <li key={rI}>{rule}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-950/30 transition-transform active:scale-95 flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Reservation Slip</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: PRINTABLE RESERVATION PASS / RECEIPT */}
        {latestConfirmedBooking && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <OfficialSealLogo size="sm" />
                  <span className="font-black text-slate-900 text-xs uppercase">
                    RIGCHEST Facility Pass
                  </span>
                </div>
                <button
                  onClick={() => setLatestConfirmedBooking(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Pass Ticket Design */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-emerald-950 text-white space-y-4 border border-emerald-500/40 shadow-inner">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
                      Reservation Reference
                    </span>
                    <h3 className="text-base font-black font-mono text-white">
                      {latestConfirmedBooking.bookingCode}
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                    {latestConfirmedBooking.status}
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-slate-300 font-semibold">Facility Reserved:</p>
                  <p className="text-sm font-bold text-white leading-tight">
                    {latestConfirmedBooking.facilityName}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-800 pt-3">
                  <div>
                    <span className="text-[10px] text-slate-400">Date & Slot</span>
                    <p className="font-bold text-slate-200">{latestConfirmedBooking.date}</p>
                    <p className="text-[11px] text-emerald-300">{latestConfirmedBooking.startTime} - {latestConfirmedBooking.endTime}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Booked By</span>
                    <p className="font-bold text-slate-200 truncate">{latestConfirmedBooking.bookerName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{latestConfirmedBooking.bookerId}</p>
                  </div>
                </div>

                {/* QR Code Center */}
                <div className="flex items-center justify-center pt-2">
                  <div className="p-2 bg-white rounded-xl shadow-md">
                    <QRCodeDisplay value={latestConfirmedBooking.bookingCode} size={110} />
                  </div>
                </div>
                <p className="text-center text-[10px] text-slate-400">
                  Scan at facility entrance / security check desk.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Slip</span>
                </button>
                <button
                  onClick={() => { setLatestConfirmedBooking(null); setActiveTab('my_bookings'); }}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
