import React from 'react';
import { Hospital, TriageCategory, UserLocation } from '../types';
import { formatDuration, getCrowdBadgeInfo, calculateDistanceKm } from '../utils/distance';
import { TRIAGE_INFO } from './TriageSelector';
import { X, Clock, MapPin, Phone, Navigation, BedDouble, AlertTriangle, Building2, CheckCircle2, ChevronRight, Share2, Calendar, ExternalLink } from 'lucide-react';

interface HospitalDetailModalProps {
  hospital: Hospital | null;
  userLocation: UserLocation;
  selectedCategory: TriageCategory;
  onClose: () => void;
  onOpenHealthHubBooking?: (hospital: Hospital) => void;
  onNavigateToDirections?: (hospital: Hospital) => void;
}

export const HospitalDetailModal: React.FC<HospitalDetailModalProps> = ({
  hospital,
  userLocation,
  selectedCategory,
  onClose,
  onOpenHealthHubBooking,
}) => {
  if (!hospital) return null;

  const crowdInfo = getCrowdBadgeInfo(hospital.crowdingStatus);
  const distanceKm = calculateDistanceKm(userLocation.lat, userLocation.lng, hospital.lat, hospital.lng);

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    hospital.name + ' ' + hospital.postalCode
  )}`;

  // Find peak hour and best hour from 24h trend
  const minWait = Math.min(...hospital.historicalHourlyWait);
  const maxWait = Math.max(...hospital.historicalHourlyWait);
  const bestHour = hospital.historicalHourlyWait.indexOf(minWait);
  const peakHour = hospital.historicalHourlyWait.indexOf(maxWait);

  const formatHour = (h: number) => {
    const pad = h < 10 ? `0${h}` : `${h}`;
    return `${pad}:00`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-3xl w-full p-6 shadow-2xl relative my-8 text-slate-900 dark:text-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {hospital.region.toUpperCase()} SINGAPORE • {distanceKm} KM AWAY
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${crowdInfo.bgClass} ${crowdInfo.textClass} ${crowdInfo.borderClass}`}
              >
                {crowdInfo.label}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {hospital.name} ({hospital.shortName})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>{hospital.address}</span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Action Row */}
        <div className="flex flex-wrap gap-2 mb-6">
          {onOpenHealthHubBooking && (
            <button
              onClick={() => {
                onClose();
                onOpenHealthHubBooking(hospital);
              }}
              className="flex-1 min-w-[180px] py-2.5 px-4 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-md shadow-orange-500/20 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment via HealthHub</span>
            </button>
          )}

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[140px] py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-md shadow-blue-500/20"
          >
            <Navigation className="w-4 h-4" />
            <span>Navigate (Maps)</span>
          </a>

          <a
            href={`tel:${hospital.phoneEmergency}`}
            className="py-2.5 px-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-md shadow-red-500/20"
          >
            <Phone className="w-4 h-4" />
            <span>ED Line</span>
          </a>
        </div>

        {/* Triage Breakdown Grid */}
        <div className="mb-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-blue-500" />
            <span>Live Waiting Times by Patient Acuity (Triage Scale)</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(['P1', 'P2', 'P3', 'P4'] as TriageCategory[]).map((cat) => {
              const wait = hospital.waitTimes[cat];
              const isCurrent = selectedCategory === cat;

              return (
                <div
                  key={cat}
                  className={`p-3.5 rounded-2xl border ${
                    isCurrent
                      ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-950/40 ring-2 ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                      {cat}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] bg-blue-600 text-white font-bold px-1.5 py-0.5 rounded">
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="text-lg font-black text-slate-900 dark:text-white">
                    {formatDuration(wait)}
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                    {TRIAGE_INFO[cat].sub}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 24-Hour Wait Time Trend Curve */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/80 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                24-Hour P3 A&E Wait Time Profile
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Average wait times throughout the day at {hospital.shortName}
              </p>
            </div>
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
              Lowest wait ~<strong className="text-emerald-600 dark:text-emerald-400">{formatHour(bestHour)}</strong> ({minWait}m)
            </div>
          </div>

          {/* Bar chart visualization */}
          <div className="h-28 flex items-end justify-between gap-1 pt-4 pb-1 px-1 border-b border-slate-200 dark:border-slate-700">
            {hospital.historicalHourlyWait.map((val, hour) => {
              const heightPct = Math.max(10, Math.round((val / maxWait) * 100));
              const isCurrentHour = new Date().getHours() === hour;

              return (
                <div key={hour} className="flex-1 flex flex-col items-center gap-1 group relative">
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition absolute -top-8 bg-slate-900 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow pointer-events-none z-10 whitespace-nowrap">
                    {formatHour(hour)}: {val}m
                  </div>

                  <div
                    className={`w-full rounded-t transition-all ${
                      isCurrentHour
                        ? 'bg-blue-600 ring-2 ring-blue-400'
                        : val > 180
                        ? 'bg-rose-400 dark:bg-rose-500'
                        : val > 120
                        ? 'bg-amber-400 dark:bg-amber-500'
                        : 'bg-emerald-400 dark:bg-emerald-500'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:00</span>
          </div>
        </div>

        {/* Hospital Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 text-xs">
          {/* Bed Occupancy & Capacity */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
              <BedDouble className="w-4 h-4 text-blue-500" />
              <span>Inpatient Bed Capacity</span>
            </h4>
            <div className="space-y-1.5">
              <div className="flex justify-between font-medium">
                <span className="text-slate-500">Occupancy Rate:</span>
                <span className="font-bold text-slate-900 dark:text-white">{hospital.bedOccupancyRate}%</span>
              </div>
              <div className="flex justify-between font-medium">
                <span className="text-slate-500">Available Inpatient Beds:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{hospital.availableBeds} beds</span>
              </div>
              <div className="flex justify-between font-medium">
                <span className="text-slate-500">Total Acute Beds:</span>
                <span className="text-slate-700 dark:text-slate-300">{hospital.totalBeds} beds</span>
              </div>
            </div>
          </div>

          {/* Specialities & Capabilities */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-purple-500" />
              <span>Clinical Specialties</span>
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {hospital.specialties.map((spec, idx) => (
                <span
                  key={idx}
                  className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-medium"
                >
                  {spec}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Public Transport & Access */}
        <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 rounded-2xl border border-blue-200 dark:border-blue-900/50 text-xs mb-6">
          <h4 className="font-bold text-blue-900 dark:text-blue-200 mb-1 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>Nearest MRT & Access Info</span>
          </h4>
          <p className="text-blue-800 dark:text-blue-300">{hospital.nearestMRT}</p>
        </div>

        {/* Notice alert if any */}
        {hospital.noticeText && (
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2 mb-6">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <h5 className="font-bold mb-0.5">Hospital Advisory</h5>
              <p>{hospital.noticeText}</p>
            </div>
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full py-3 font-bold text-sm bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
        >
          Close Breakdown
        </button>
      </div>
    </div>
  );
};
