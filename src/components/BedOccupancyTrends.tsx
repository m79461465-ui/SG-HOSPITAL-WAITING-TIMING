import React from 'react';
import { Hospital } from '../types';
import { BedDouble, AlertCircle, Sparkles } from 'lucide-react';

interface BedOccupancyTrendsProps {
  hospitals: Hospital[];
  onSelectHospital: (hospital: Hospital) => void;
}

export const BedOccupancyTrends: React.FC<BedOccupancyTrendsProps> = ({
  hospitals,
  onSelectHospital,
}) => {
  // Sort hospitals by Bed Occupancy Rate ascending (least crowded first)
  const sortedHospitals = [...hospitals].sort((a, b) => a.bedOccupancyRate - b.bedOccupancyRate);

  const avgBor = Math.round(
    hospitals.reduce((acc, h) => acc + h.bedOccupancyRate, 0) / (hospitals.length || 1)
  );

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BedDouble className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Singapore Public Hospitals Inpatient Bed Occupancy</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time MOH Bed Occupancy Rate (BOR) across acute public hospitals
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl text-xs font-semibold">
          <span className="text-slate-500">National Average BOR:</span>
          <span
            className={`font-bold ${
              avgBor >= 92 ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'
            }`}
          >
            {avgBor}%
          </span>
        </div>
      </div>

      {/* Hospital BOR List */}
      <div className="space-y-3">
        {sortedHospitals.map((h) => {
          const isHigh = h.bedOccupancyRate >= 92;
          const isModerate = h.bedOccupancyRate >= 85 && h.bedOccupancyRate < 92;

          return (
            <div
              key={h.id}
              onClick={() => onSelectHospital(h)}
              className="p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/30 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition cursor-pointer"
            >
              <div className="flex justify-between items-center mb-1.5 text-xs font-bold">
                <div className="flex items-center gap-2">
                  <span className="text-slate-900 dark:text-white">{h.name} ({h.shortName})</span>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">
                    {h.region}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-medium text-[11px]">
                    {h.availableBeds} beds available
                  </span>
                  <span
                    className={`font-black ${
                      isHigh
                        ? 'text-rose-600 dark:text-rose-400'
                        : isModerate
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {h.bedOccupancyRate}%
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    isHigh ? 'bg-rose-500' : isModerate ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${h.bedOccupancyRate}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
