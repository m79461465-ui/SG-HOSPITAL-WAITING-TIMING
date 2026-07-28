import React, { useState } from 'react';
import { Phone, RefreshCw, Activity, ShieldAlert, HeartPulse, Calendar, ExternalLink } from 'lucide-react';

interface NavbarProps {
  lastUpdated: string;
  onRefresh: () => void;
  isLoading: boolean;
  onOpenTriageAi: () => void;
  onOpenHealthHubBooking: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lastUpdated,
  onRefresh,
  isLoading,
  onOpenTriageAi,
  onOpenHealthHubBooking,
}) => {
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);

  return (
    <>
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm transition-colors sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
          
          {/* Left Title & Live Indicator */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                LIVE MONITOR
              </span>
              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full font-bold border border-slate-200 dark:border-slate-700">
                MOH SYNC
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
              SG Hospital Wait Times
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
              Accurate Emergency Department (ED) estimates across Singapore
            </p>
          </div>

          {/* Right Network Load & Actions */}
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-3">
            {/* Current Network Load Badge */}
            <div className="bg-indigo-50 dark:bg-indigo-950/50 px-3.5 py-1.5 rounded-xl border border-indigo-100 dark:border-indigo-900/60 inline-block text-left">
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-extrabold block uppercase tracking-wider">
                Current Network Load
              </span>
              <span className="text-sm sm:text-base font-bold text-indigo-900 dark:text-indigo-200">
                High Volume (82%)
              </span>
            </div>

            {/* Actions group */}
            <div className="flex items-center gap-2">
              {/* HealthHub Booking Quick Action */}
              <button
                onClick={onOpenHealthHubBooking}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-orange-600 hover:bg-orange-500 text-white transition shadow-md shadow-orange-600/20 active:scale-95 cursor-pointer"
                title="Book Outpatient & Clinic Appointments via HealthHub Singpass"
              >
                <Calendar className="w-4 h-4" />
                <span className="hidden sm:inline">HealthHub Booking</span>
                <span className="sm:hidden">HealthHub</span>
              </button>

              {/* AI Symptom Triage Button */}
              <button
                onClick={onOpenTriageAi}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 transition shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer"
              >
                <Activity className="w-4 h-4 text-blue-200" />
                <span className="hidden sm:inline">AI Symptom Triage</span>
                <span className="sm:hidden">AI Triage</span>
              </button>

              {/* Refresh Button */}
              <button
                onClick={onRefresh}
                disabled={isLoading}
                title="Refresh live MOH wait times"
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition border border-slate-200 dark:border-slate-800 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-500' : ''}`} />
              </button>

              {/* 995 Emergency Hotline Button */}
              <button
                onClick={() => setShowEmergencyModal(true)}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded-xl transition shadow-lg shadow-red-600/30 active:scale-95 cursor-pointer"
              >
                <Phone className="w-4 h-4 fill-white" />
                <span>Call 995</span>
              </button>
            </div>
          </div>
        </div>

        {/* Refreshed timestamp bar */}
        <div className="bg-slate-50 dark:bg-slate-950 px-4 sm:px-8 py-1.5 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[11px] text-slate-400">
          <span>Singapore Ministry of Health (MOH) A&E Live Feed</span>
          <span className="font-mono text-slate-500 dark:text-slate-400">Data refreshed: {lastUpdated}</span>
        </div>
      </header>

      {/* Emergency Hotline Modal */}
      {showEmergencyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative text-slate-900 dark:text-slate-100">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-500 mb-4">
              <ShieldAlert className="w-8 h-8" />
              <div>
                <h3 className="text-xl font-bold">Is this a Life Threatening Emergency?</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Singapore Emergency Services</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
              If the patient is experiencing chest pain, severe difficulty breathing, stroke symptoms (FAST), loss of consciousness, or major trauma, do NOT travel by private vehicle or public transport.
            </p>

            <div className="space-y-3 mb-6">
              <a
                href="tel:995"
                className="flex items-center justify-between p-3.5 bg-red-600 text-white rounded-xl font-bold text-center hover:bg-red-700 transition shadow-md"
              >
                <div className="flex items-center gap-2">
                  <Phone className="w-5 h-5" />
                  <span>Call 995 (SCDF Emergency Ambulance)</span>
                </div>
                <span className="text-xs bg-red-800 px-2 py-1 rounded">FREE</span>
              </a>

              <a
                href="tel:1777"
                className="flex items-center justify-between p-3.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition text-sm"
              >
                <div>
                  <p className="font-bold">Call 1777 (Non-Emergency Ambulance)</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Fee-based private medical transport</p>
                </div>
              </a>

              <a
                href="tel:18002254445"
                className="flex items-center justify-between p-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                <span>MOH HealthHub Hotline</span>
                <span className="font-mono text-blue-600 dark:text-blue-400">1800 225 4445</span>
              </a>
            </div>

            <button
              onClick={() => setShowEmergencyModal(false)}
              className="w-full py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
            >
              Close & Return to Wait Times
            </button>
          </div>
        </div>
      )}
    </>
  );
};
