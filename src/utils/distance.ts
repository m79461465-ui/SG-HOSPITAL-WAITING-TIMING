import { Hospital, TriageCategory, UserLocation } from '../types';

/**
 * Calculates distance between two coordinates in kilometers using Haversine formula
 */
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Estimates driving and transit time based on Singapore road/MRT factors
 */
export function estimateTravelTimeMinutes(distanceKm: number): { driveMinutes: number; transitMinutes: number } {
  // Singapore average driving speed ~35-45 km/h in city/expressways + 5 min parking/walk
  const driveMinutes = Math.max(5, Math.round((distanceKm / 35) * 60 + 5));
  // Singapore MRT/Bus average ~25 km/h + 8 min waiting/walk
  const transitMinutes = Math.max(8, Math.round((distanceKm / 22) * 60 + 10));

  return { driveMinutes, transitMinutes };
}

/**
 * Calculates Total Time to See Doctor (Travel + ED Wait Time)
 */
export function calculateTotalTimeMinutes(
  hospital: Hospital,
  userLoc: UserLocation,
  category: TriageCategory,
  travelMode: 'drive' | 'transit' = 'drive'
): {
  distanceKm: number;
  travelMinutes: number;
  waitMinutes: number;
  totalMinutes: number;
} {
  const distanceKm = calculateDistanceKm(userLoc.lat, userLoc.lng, hospital.lat, hospital.lng);
  const { driveMinutes, transitMinutes } = estimateTravelTimeMinutes(distanceKm);
  const travelMinutes = travelMode === 'drive' ? driveMinutes : transitMinutes;
  const waitMinutes = hospital.waitTimes[category] || 0;

  return {
    distanceKm,
    travelMinutes,
    waitMinutes,
    totalMinutes: travelMinutes + waitMinutes,
  };
}

/**
 * Formats minutes into human-readable hours and minutes (e.g. 2h 15m or 45m)
 */
export function formatDuration(minutes: number): string {
  if (minutes < 1) return 'Immediate (< 5 mins)';
  if (minutes < 60) return `${minutes} mins`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) return `${hours} hr${hours > 1 ? 's' : ''}`;
  return `${hours}h ${mins}m`;
}

/**
 * Get crowd badge style and label
 */
export function getCrowdBadgeInfo(status: Hospital['crowdingStatus']): {
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  dotClass: string;
} {
  switch (status) {
    case 'low':
      return {
        label: 'Low Crowding',
        bgClass: 'bg-emerald-500/10 dark:bg-emerald-500/20',
        textClass: 'text-emerald-700 dark:text-emerald-300',
        borderClass: 'border-emerald-200 dark:border-emerald-800',
        dotClass: 'bg-emerald-500',
      };
    case 'moderate':
      return {
        label: 'Moderate Load',
        bgClass: 'bg-blue-500/10 dark:bg-blue-500/20',
        textClass: 'text-blue-700 dark:text-blue-300',
        borderClass: 'border-blue-200 dark:border-blue-800',
        dotClass: 'bg-blue-500',
      };
    case 'high':
      return {
        label: 'High Surge',
        bgClass: 'bg-amber-500/10 dark:bg-amber-500/20',
        textClass: 'text-amber-700 dark:text-amber-300',
        borderClass: 'border-amber-200 dark:border-amber-800',
        dotClass: 'bg-amber-500',
      };
    case 'critical':
      return {
        label: 'Severe Congestion',
        bgClass: 'bg-rose-500/10 dark:bg-rose-500/20',
        textClass: 'text-rose-700 dark:text-rose-300',
        borderClass: 'border-rose-200 dark:border-rose-800',
        dotClass: 'bg-rose-500 animate-pulse',
      };
  }
}
