import React from 'react';
import { SingaporeRegion, UserLocation } from '../types';
import { SINGAPORE_REGIONS, PRESET_LOCATIONS } from '../data/singaporeHospitals';
import { Search, MapPin, Car, Train, ArrowUpDown, Filter } from 'lucide-react';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedRegion: SingaporeRegion | 'all';
  onRegionChange: (region: SingaporeRegion | 'all') => void;
  selectedCluster?: 'all' | 'SingHealth' | 'NHG' | 'NUHS';
  onClusterChange?: (cluster: 'all' | 'SingHealth' | 'NHG' | 'NUHS') => void;
  userLocation: UserLocation;
  onLocationChange: (loc: UserLocation) => void;
  travelMode: 'drive' | 'transit';
  onTravelModeChange: (mode: 'drive' | 'transit') => void;
  sortBy: 'totalTime' | 'waitTime' | 'bedOccupancy' | 'distance';
  onSortByChange: (sort: 'totalTime' | 'waitTime' | 'bedOccupancy' | 'distance') => void;
  facilityType: 'all' | 'public_ae' | 'women_children_ae' | 'urgent_care';
  onFacilityTypeChange: (type: 'all' | 'public_ae' | 'women_children_ae' | 'urgent_care') => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedRegion,
  onRegionChange,
  selectedCluster = 'all',
  onClusterChange,
  userLocation,
  onLocationChange,
  travelMode,
  onTravelModeChange,
  sortBy,
  onSortByChange,
  facilityType,
  onFacilityTypeChange,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-4">
      {/* Top row: Search, Location, Travel mode, Sort */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search SGH, TTSH, MRT station..."
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        {/* Location Selector */}
        <div className="relative">
          <MapPin className="w-4 h-4 text-red-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <select
            value={userLocation.districtName || 'Current Location'}
            onChange={(e) => {
              const preset = PRESET_LOCATIONS.find((p) => p.name === e.target.value);
              if (preset) {
                onLocationChange({
                  lat: preset.lat,
                  lng: preset.lng,
                  districtName: preset.name,
                  isCustom: preset.name !== 'Current Location',
                });
              }
            }}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none appearance-none font-medium cursor-pointer"
          >
            {PRESET_LOCATIONS.map((loc) => (
              <option key={loc.name} value={loc.name}>
                📍 Location: {loc.name}
              </option>
            ))}
          </select>
        </div>

        {/* Sort By Dropdown */}
        <div className="relative">
          <ArrowUpDown className="w-4 h-4 text-blue-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as any)}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none appearance-none font-semibold cursor-pointer"
          >
            <option value="totalTime">⚡ Sort: Fastest Total Time (Travel + Wait)</option>
            <option value="waitTime">⏱️ Sort: Shortest A&E Wait Time</option>
            <option value="bedOccupancy">🛏️ Sort: Lowest Bed Occupancy %</option>
            <option value="distance">📍 Sort: Closest Distance (km)</option>
          </select>
        </div>

        {/* Travel Mode Toggle */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => onTravelModeChange('drive')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
              travelMode === 'drive'
                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>Taxi / Drive</span>
          </button>
          <button
            onClick={() => onTravelModeChange('transit')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
              travelMode === 'transit'
                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Train className="w-3.5 h-3.5" />
            <span>MRT / Bus</span>
          </button>
        </div>
      </div>

      {/* Bottom row: Region Pills, Cluster Pills & Facility Type Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        {/* Region Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            Region:
          </span>
          <button
            onClick={() => onRegionChange('all')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg border transition cursor-pointer ${
              selectedRegion === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-sm'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300'
            }`}
          >
            All Regions
          </button>
          {SINGAPORE_REGIONS.map((r) => (
            <button
              key={r.key}
              onClick={() => onRegionChange(r.key)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition cursor-pointer ${
                selectedRegion === r.key
                  ? 'bg-blue-600 text-white border-transparent shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300'
              }`}
            >
              <span>{r.icon} {r.label}</span>
            </button>
          ))}
        </div>

        {/* Cluster Filter Pills */}
        {onClusterChange && (
          <div className="flex flex-wrap items-center gap-1 text-xs">
            <span className="font-bold text-slate-400 uppercase tracking-wider mr-1">Cluster:</span>
            <button
              onClick={() => onClusterChange('all')}
              className={`px-2.5 py-1 font-semibold rounded-lg border transition cursor-pointer ${
                selectedCluster === 'all'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
              }`}
            >
              All Clusters
            </button>
            <button
              onClick={() => onClusterChange('SingHealth')}
              className={`px-2.5 py-1 font-semibold rounded-lg border transition cursor-pointer ${
                selectedCluster === 'SingHealth'
                  ? 'bg-orange-600 text-white border-transparent shadow-sm'
                  : 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800'
              }`}
            >
              SingHealth
            </button>
            <button
              onClick={() => onClusterChange('NHG')}
              className={`px-2.5 py-1 font-semibold rounded-lg border transition cursor-pointer ${
                selectedCluster === 'NHG'
                  ? 'bg-emerald-600 text-white border-transparent shadow-sm'
                  : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              }`}
            >
              NHG
            </button>
            <button
              onClick={() => onClusterChange('NUHS')}
              className={`px-2.5 py-1 font-semibold rounded-lg border transition cursor-pointer ${
                selectedCluster === 'NUHS'
                  ? 'bg-blue-600 text-white border-transparent shadow-sm'
                  : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
              }`}
            >
              NUHS
            </button>
          </div>
        )}

        {/* Facility Type Filter */}
        <div className="flex items-center gap-1 text-xs">
          <span className="font-bold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">Type:</span>
          <button
            onClick={() => onFacilityTypeChange('all')}
            className={`px-2.5 py-1 font-medium rounded-lg border cursor-pointer ${
              facilityType === 'all'
                ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700 font-bold'
                : 'text-slate-500 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            All
          </button>
          <button
            onClick={() => onFacilityTypeChange('public_ae')}
            className={`px-2.5 py-1 font-medium rounded-lg border cursor-pointer ${
              facilityType === 'public_ae'
                ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700 font-bold'
                : 'text-slate-500 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Public A&E
          </button>
          <button
            onClick={() => onFacilityTypeChange('women_children_ae')}
            className={`px-2.5 py-1 font-medium rounded-lg border cursor-pointer ${
              facilityType === 'women_children_ae'
                ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700 font-bold'
                : 'text-slate-500 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Pediatrics / Women
          </button>
          <button
            onClick={() => onFacilityTypeChange('urgent_care')}
            className={`px-2.5 py-1 font-medium rounded-lg border cursor-pointer ${
              facilityType === 'urgent_care'
                ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700 font-bold'
                : 'text-slate-500 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Urgent Care Centre
          </button>
        </div>
      </div>
    </div>
  );
};
