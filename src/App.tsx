import React, { useEffect, useState, useMemo } from 'react';
import { Hospital, SingaporeRegion, TriageCategory, UserLocation } from './types';
import { calculateTotalTimeMinutes } from './utils/distance';
import { Navbar } from './components/Navbar';
import { EmergencyBanner } from './components/EmergencyBanner';
import { TriageSelector } from './components/TriageSelector';
import { FilterBar } from './components/FilterBar';
import { HospitalCard } from './components/HospitalCard';
import { HospitalDetailModal } from './components/HospitalDetailModal';
import { TriageCheckerModal } from './components/TriageCheckerModal';
import { HealthHubBookingModal } from './components/HealthHubBookingModal';
import { BedOccupancyTrends } from './components/BedOccupancyTrends';
import { UrgentCareAlternatives } from './components/UrgentCareAlternatives';
import { GroundingNewsSection } from './components/GroundingNewsSection';
import { Activity, Clock, Heart, ShieldAlert, Sparkles, MapPin, Building2, Layers, Calendar, ExternalLink } from 'lucide-react';

export default function App() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<string>('Syncing live MOH feed...');
  const [error, setError] = useState<string | null>(null);

  // User Preferences & Filters
  const [selectedCategory, setSelectedCategory] = useState<TriageCategory>('P3');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRegion, setSelectedRegion] = useState<SingaporeRegion | 'all'>('all');
  const [selectedClusterFilter, setSelectedClusterFilter] = useState<'all' | 'SingHealth' | 'NHG' | 'NUHS'>('all');
  const [facilityType, setFacilityType] = useState<'all' | 'public_ae' | 'women_children_ae' | 'urgent_care'>('all');
  const [travelMode, setTravelMode] = useState<'drive' | 'transit'>('drive');
  const [sortBy, setSortBy] = useState<'totalTime' | 'waitTime' | 'bedOccupancy' | 'distance'>('totalTime');

  // Location (default Central SG: Orchard/City Hall)
  const [userLocation, setUserLocation] = useState<UserLocation>({
    lat: 1.3048,
    lng: 103.8318,
    districtName: 'Orchard / City Hall (Central)',
    isCustom: false,
  });

  // Active Tab View: 'hospitals' | 'bed_occupancy' | 'care_guide'
  const [activeTab, setActiveTab] = useState<'hospitals' | 'bed_occupancy' | 'care_guide'>('hospitals');

  // Modals
  const [selectedHospitalForModal, setSelectedHospitalForModal] = useState<Hospital | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);
  const [isHealthHubModalOpen, setIsHealthHubModalOpen] = useState<boolean>(false);
  const [selectedHospitalForBooking, setSelectedHospitalForBooking] = useState<Hospital | null>(null);
  const [recommendedHospitalId, setRecommendedHospitalId] = useState<string | null>(null);

  // Fetch Live Hospital Data from Server
  const fetchHospitals = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/hospitals');
      const data = await res.json();
      if (data.hospitals) {
        setHospitals(data.hospitals);
        setLastUpdated(data.hospitals[0]?.lastUpdated || 'Live Sync');
      } else {
        throw new Error('Invalid data payload from server');
      }
    } catch (err: any) {
      console.warn('Error fetching live hospital wait times:', err);
      setError('Unable to refresh live MOH feed. Displaying latest cached wait times.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitals();

    // Auto-detect browser geolocation if available
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            districtName: 'Your Current Location (GPS)',
            isCustom: true,
          });
        },
        (err) => {
          console.log('Geolocation permission declined or unavailable:', err.message);
        }
      );
    }

    // Refresh every 2 minutes
    const interval = setInterval(fetchHospitals, 120000);
    return () => clearInterval(interval);
  }, []);

  // Filter and Sort Hospitals
  const filteredAndSortedHospitals = useMemo(() => {
    let list = [...hospitals];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.shortName.toLowerCase().includes(q) ||
          h.address.toLowerCase().includes(q) ||
          h.nearestMRT.toLowerCase().includes(q) ||
          h.specialties.some((s) => s.toLowerCase().includes(q))
      );
    }

    // Region filter
    if (selectedRegion !== 'all') {
      list = list.filter((h) => h.region === selectedRegion);
    }

    // Cluster filter
    if (selectedClusterFilter !== 'all') {
      list = list.filter((h) => h.cluster === selectedClusterFilter);
    }

    // Facility Type filter
    if (facilityType !== 'all') {
      list = list.filter((h) => h.type === facilityType);
    }

    // Sorting
    list.sort((a, b) => {
      if (sortBy === 'totalTime') {
        const timeA = calculateTotalTimeMinutes(a, userLocation, selectedCategory, travelMode).totalMinutes;
        const timeB = calculateTotalTimeMinutes(b, userLocation, selectedCategory, travelMode).totalMinutes;
        return timeA - timeB;
      }
      if (sortBy === 'waitTime') {
        return (a.waitTimes[selectedCategory] || 0) - (b.waitTimes[selectedCategory] || 0);
      }
      if (sortBy === 'bedOccupancy') {
        return a.bedOccupancyRate - b.bedOccupancyRate;
      }
      if (sortBy === 'distance') {
        const timeA = calculateTotalTimeMinutes(a, userLocation, selectedCategory, travelMode).distanceKm;
        const timeB = calculateTotalTimeMinutes(b, userLocation, selectedCategory, travelMode).distanceKm;
        return timeA - timeB;
      }
      return 0;
    });

    return list;
  }, [hospitals, searchQuery, selectedRegion, selectedClusterFilter, facilityType, sortBy, selectedCategory, userLocation, travelMode]);

  // Handle AI Triage result selection
  const handleSelectTriageFromAi = (cat: TriageCategory, hospId?: string) => {
    setSelectedCategory(cat);
    if (hospId) {
      setRecommendedHospitalId(hospId);
    }
    setActiveTab('hospitals');
  };

  const handleOpenBooking = (h?: Hospital) => {
    setSelectedHospitalForBooking(h || null);
    setIsHealthHubModalOpen(true);
  };

  return (
    <div className="min-[#100%] min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans flex flex-col selection:bg-blue-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        lastUpdated={lastUpdated}
        onRefresh={fetchHospitals}
        isLoading={isLoading}
        onOpenTriageAi={() => setIsAiModalOpen(true)}
        onOpenHealthHubBooking={() => handleOpenBooking()}
      />

      {/* Emergency Alert Banner */}
      <EmergencyBanner />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 space-y-6 w-full">
        {/* Triage Selector */}
        <TriageSelector
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onOpenAiChecker={() => setIsAiModalOpen(true)}
        />

        {/* View Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 sm:gap-6 overflow-x-auto pb-0">
          <button
            onClick={() => setActiveTab('hospitals')}
            className={`py-3 px-1 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'hospitals'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>A&E Wait Times ({filteredAndSortedHospitals.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('bed_occupancy')}
            className={`py-3 px-1 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'bed_occupancy'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Bed Occupancy Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('care_guide')}
            className={`py-3 px-1 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'care_guide'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Urgent Care & 24h GP Guide</span>
          </button>
        </div>

        {/* TAB 1: Hospitals List View */}
        {activeTab === 'hospitals' && (
          <div className="space-y-6">
            {/* Filter Bar */}
            <FilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedRegion={selectedRegion}
              onRegionChange={setSelectedRegion}
              selectedCluster={selectedClusterFilter}
              onClusterChange={setSelectedClusterFilter}
              userLocation={userLocation}
              onLocationChange={setUserLocation}
              travelMode={travelMode}
              onTravelModeChange={setTravelMode}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              facilityType={facilityType}
              onFacilityTypeChange={setFacilityType}
            />

            {/* Error state if fetch failed */}
            {error && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 rounded-xl text-xs flex items-center justify-between">
                <span>{error}</span>
                <button
                  onClick={fetchHospitals}
                  className="font-bold underline hover:text-amber-900 cursor-pointer"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Grounding News Section */}
            <GroundingNewsSection />

            {/* Hospital Cards Grid */}
            {filteredAndSortedHospitals.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  No Singapore hospitals match your selected filters.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedRegion('all');
                    setFacilityType('all');
                  }}
                  className="px-4 py-2 text-xs font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredAndSortedHospitals.map((hospital) => (
                  <HospitalCard
                    key={hospital.id}
                    hospital={hospital}
                    userLocation={userLocation}
                    selectedCategory={selectedCategory}
                    travelMode={travelMode}
                    isRecommendedByAi={recommendedHospitalId === hospital.id}
                    onSelectHospital={(h) => setSelectedHospitalForModal(h)}
                    onOpenHealthHubBooking={(h) => handleOpenBooking(h)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Bed Occupancy Dashboard */}
        {activeTab === 'bed_occupancy' && (
          <div className="space-y-6">
            <BedOccupancyTrends
              hospitals={hospitals}
              onSelectHospital={(h) => setSelectedHospitalForModal(h)}
            />
          </div>
        )}

        {/* TAB 3: Care Guide & Alternatives */}
        {activeTab === 'care_guide' && (
          <div className="space-y-6">
            <UrgentCareAlternatives />
          </div>
        )}
      </main>

      {/* Footer Legend Bar matching Sleek Interface specification */}
      <footer className="bg-slate-900 text-white p-4 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Stable (&lt; 2h)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-amber-400 rounded-full"></div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Moderate (2-3h)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                High Volume (&gt; 3h)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span>
              Emergency helpline: <a href="tel:995" className="text-white font-bold hover:underline">995</a> (Life-threatening only)
            </span>
            <button
              onClick={() => handleOpenBooking()}
              className="text-orange-400 hover:text-orange-300 font-bold underline flex items-center gap-1 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>HealthHub Appointments</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <HospitalDetailModal
        hospital={selectedHospitalForModal}
        userLocation={userLocation}
        selectedCategory={selectedCategory}
        onClose={() => setSelectedHospitalForModal(null)}
        onOpenHealthHubBooking={(h) => handleOpenBooking(h)}
      />

      <TriageCheckerModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        userLocation={userLocation}
        onSelectTriageAndHospital={handleSelectTriageFromAi}
      />

      <HealthHubBookingModal
        isOpen={isHealthHubModalOpen}
        onClose={() => {
          setIsHealthHubModalOpen(false);
          setSelectedHospitalForBooking(null);
        }}
        hospital={selectedHospitalForBooking}
      />
    </div>
  );
}
