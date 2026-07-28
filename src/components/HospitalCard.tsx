import React from 'react';
import { Hospital, TriageCategory, UserLocation } from '../types';
import { calculateTotalTimeMinutes, formatDuration, getCrowdBadgeInfo } from '../utils/distance';
import { Clock, MapPin, Phone, ExternalLink, Sparkles, AlertCircle, BedDouble, Navigation, ChevronRight, Calendar } from 'lucide-react';

interface HospitalCardProps {
  hospital: Hospital;
  userLocation: UserLocation;
  selectedCategory: TriageCategory;
  travelMode: 'drive' | 'transit';
  isRecommendedByAi?: boolean;
  onSelectHospital: (hospital: Hospital) => void;
  onOpenHealthHubBooking?: (hospital: Hospital) => void;
}

export const HospitalCard: React.FC<HospitalCardProps> = ({
  hospital,
  userLocation,
  selectedCategory,
  travelMode,
  isRecommendedByAi,
  onSelectHospital,
  onOpenHealthHubBooking,
}) => {
  const { distanceKm, travelMinutes, waitMinutes, totalMinutes } = calculateTotalTimeMinutes(
    hospital,
    userLocation,
    selectedCategory,
    travelMode
  );

  const crowdInfo = getCrowdBadgeInfo(hospital.crowdingStatus);

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    hospital.name + ' ' + hospital.postalCode
  )}`;

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all hover:shadow-lg relative overflow-hidden flex flex-col justify-between ${
        isRecommendedByAi
          ? 'border-purple-500 ring-2 ring-purple-500/30 dark:ring-purple-500/20 shadow-md'
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      {/* Top Banner if AI Recommended */}
      {isRecommendedByAi && (
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[11px] font-bold px-3 py-1 flex items-center gap-1.5 shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-purple-200" />
          <span>Recommended by AI Triage for your symptom profile</span>
        </div>
      )}

      {/* Main Card Content */}
      <div className="p-4 sm:p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {hospital.region.toUpperCase()} REGION
              </span>

              {hospital.cluster && (
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${
                    hospital.cluster === 'SingHealth'
                      ? 'bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 border-orange-200 dark:border-orange-800'
                      : hospital.cluster === 'NHG'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                  }`}
                >
                  {hospital.cluster}
                </span>
              )}

              {hospital.type === 'women_children_ae' && (
                <span className="text-[10px] font-bold bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 px-2 py-0.5 rounded-md border border-pink-200 dark:border-pink-800">
                  Pediatrics & Women
                </span>
              )}

              {hospital.type === 'urgent_care' && (
                <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                  Urgent Care Centre
                </span>
              )}
            </div>

            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
              {hospital.name} ({hospital.shortName})
            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="truncate">{hospital.nearestMRT}</span>
            </p>
          </div>

          {/* Crowding badge */}
          <div
            className={`px-2.5 py-1 rounded-full border text-xs font-bold flex items-center gap-1.5 flex-shrink-0 ${crowdInfo.bgClass} ${crowdInfo.textClass} ${crowdInfo.borderClass}`}
          >
            <span className={`w-2 h-2 rounded-full ${crowdInfo.dotClass}`} />
            <span>{crowdInfo.label}</span>
          </div>
        </div>

        {/* Highlight Box: Total Time to See Doctor */}
        <div className="my-3.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 grid grid-cols-3 gap-2 text-center">
          {/* Column 1: Travel */}
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400 block">
              {travelMode === 'drive' ? '🚗 Taxi/Drive' : '🚇 MRT/Bus'}
            </span>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {travelMinutes} mins
            </span>
            <span className="text-[10px] text-slate-400 block">{distanceKm} km away</span>
          </div>

          {/* Column 2: ED Wait */}
          <div className="border-x border-slate-200 dark:border-slate-700 px-1">
            <span className="text-[11px] font-bold uppercase text-slate-400 block flex items-center justify-center gap-1">
              <Clock className="w-3 h-3 text-blue-500" />
              <span>{selectedCategory} Wait</span>
            </span>
            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
              {formatDuration(waitMinutes)}
            </span>
            <span className="text-[10px] text-slate-400 block">At Hospital</span>
          </div>

          {/* Column 3: TOTAL TIME */}
          <div className="bg-blue-600/10 dark:bg-blue-500/20 p-1.5 rounded-lg border border-blue-500/30">
            <span className="text-[10px] font-extrabold uppercase text-blue-700 dark:text-blue-300 block">
              TOTAL TIME
            </span>
            <span className="text-base font-black text-blue-700 dark:text-blue-300">
              {formatDuration(totalMinutes)}
            </span>
            <span className="text-[9px] text-blue-600/80 dark:text-blue-300/80 block">
              Travel + See Dr
            </span>
          </div>
        </div>

        {/* Bed Occupancy Rate Bar */}
        <div className="space-y-1.5 mb-3">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1">
              <BedDouble className="w-3.5 h-3.5 text-slate-400" />
              <span>Bed Occupancy Rate (BOR)</span>
            </span>
            <span
              className={`font-bold ${
                hospital.bedOccupancyRate >= 95
                  ? 'text-red-600 dark:text-red-400'
                  : hospital.bedOccupancyRate >= 90
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {hospital.bedOccupancyRate}% ({hospital.availableBeds} beds free)
            </span>
          </div>

          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                hospital.bedOccupancyRate >= 95
                  ? 'bg-rose-500'
                  : hospital.bedOccupancyRate >= 90
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${hospital.bedOccupancyRate}%` }}
            />
          </div>
        </div>

        {/* Specialties Tags */}
        <div className="flex flex-wrap gap-1.5 mb-2">
          {hospital.specialties.slice(0, 3).map((s, idx) => (
            <span
              key={idx}
              className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-md"
            >
              {s}
            </span>
          ))}
          {hospital.specialties.length > 3 && (
            <span className="text-[11px] text-slate-400 font-medium">
              +{hospital.specialties.length - 3} more
            </span>
          )}
        </div>

        {/* Notice if any */}
        {hospital.noticeText && (
          <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-2 rounded-lg border border-amber-200 dark:border-amber-900/50 flex items-start gap-1.5 my-2">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-amber-600" />
            <span className="line-clamp-2">{hospital.noticeText}</span>
          </p>
        )}
      </div>

      {/* Card Footer Actions */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Open directions in Google Maps"
            className="p-1.5 px-2.5 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition border border-slate-200 dark:border-slate-700 flex items-center gap-1 text-xs font-semibold"
          >
            <Navigation className="w-3.5 h-3.5 text-blue-500" />
            <span className="hidden sm:inline">Directions</span>
          </a>

          <a
            href={`tel:${hospital.phoneEmergency}`}
            title="Call Hospital Emergency Line"
            className="p-1.5 px-2.5 text-slate-600 dark:text-slate-300 hover:text-red-600 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition border border-slate-200 dark:border-slate-700 flex items-center gap-1 text-xs font-semibold"
          >
            <Phone className="w-3.5 h-3.5 text-red-500" />
            <span className="hidden sm:inline">Call ED</span>
          </a>

          {onOpenHealthHubBooking && (
            <button
              onClick={() => onOpenHealthHubBooking(hospital)}
              title="Book Clinic/SOC Appointment via HealthHub Singpass"
              className="p-1.5 px-2.5 bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/60 rounded-lg transition border border-orange-200 dark:border-orange-800 flex items-center gap-1 text-xs font-bold cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
              <span>HealthHub Book</span>
            </button>
          )}
        </div>

        <button
          onClick={() => onSelectHospital(hospital)}
          className="px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition flex items-center gap-1 shadow-sm cursor-pointer ml-auto"
        >
          <span>Breakdown</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
