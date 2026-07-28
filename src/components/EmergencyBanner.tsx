import React, { useState } from 'react';
import { AlertTriangle, Info, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';

export const EmergencyBanner: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
            <AlertTriangle className="w-5 h-5 text-amber-300 flex-shrink-0 animate-bounce" />
            <span>
              <strong>Life-Threatening Emergency?</strong> Chest pain, stroke signs (FAST), severe breathlessness or heavy bleeding → <a href="tel:995" className="underline font-bold hover:text-amber-200">Call 995 immediately</a>
            </span>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-xs font-semibold bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-md transition cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
            <span>{isExpanded ? 'Hide FAST Guide' : 'Stroke & Heart Attack Warning'}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {isExpanded && (
          <div className="mt-3 pt-3 border-t border-white/20 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* FAST Stroke Check */}
            <div className="bg-black/20 p-3 rounded-lg border border-white/10">
              <h4 className="font-bold text-amber-300 mb-1.5 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                <span>Stroke Recognition - F.A.S.T Test</span>
              </h4>
              <ul className="space-y-1 text-slate-100">
                <li><strong>F - Face:</strong> Is one side of the face drooping when smiling?</li>
                <li><strong>A - Arms:</strong> Can the person raise both arms without one drifting down?</li>
                <li><strong>S - Speech:</strong> Is speech slurred or strange when repeating a simple phrase?</li>
                <li><strong>T - Time:</strong> Call 995 immediately if any of these signs are present!</li>
              </ul>
            </div>

            {/* Heart Attack Warnings */}
            <div className="bg-black/20 p-3 rounded-lg border border-white/10">
              <h4 className="font-bold text-amber-300 mb-1.5 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                <span>Heart Attack Warning Signs</span>
              </h4>
              <ul className="space-y-1 text-slate-100">
                <li>• Heavy pressure, crushing, or squeezing tightness in chest</li>
                <li>• Pain spreading to left arm, neck, jaw or back</li>
                <li>• Cold sweat, dizziness, and sudden severe shortness of breath</li>
                <li>• Do not drive yourself; call 995 for SCDF paramedic care en route</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
