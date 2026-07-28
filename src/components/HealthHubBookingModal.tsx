import React, { useState } from 'react';
import { Hospital } from '../types';
import {
  Calendar,
  ExternalLink,
  ShieldCheck,
  Building2,
  Clock,
  UserCheck,
  ArrowRight,
  X,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Hospital as HospitalIcon,
} from 'lucide-react';

interface HealthHubBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  hospital?: Hospital | null;
}

export const HealthHubBookingModal: React.FC<HealthHubBookingModalProps> = ({
  isOpen,
  onClose,
  hospital,
}) => {
  const [selectedCluster, setSelectedCluster] = useState<'singhealth' | 'nhg' | 'nuhs'>(
    hospital?.cluster === 'SingHealth'
      ? 'singhealth'
      : hospital?.cluster === 'NHG'
      ? 'nhg'
      : 'nuhs'
  );

  const [bookingType, setBookingType] = useState<'polyclinic' | 'soc' | 'urgent_care' | 'gp'>('polyclinic');

  if (!isOpen) return null;

  const clusterPortals = {
    singhealth: {
      name: 'SingHealth Cluster',
      hospitals: ['Singapore General Hospital (SGH)', 'Changi General Hospital (CGH)', 'KK Women’s & Children’s (KKH)', 'Sengkang General Hospital (SKH)'],
      url: 'https://www.healthhub.sg/e-services/singhealth',
      appUrl: 'https://www.singhealth.com.sg/mobileapp',
      color: 'from-orange-600 to-amber-600',
      badge: 'SingHealth HealthHub Portal',
    },
    nhg: {
      name: 'National Healthcare Group (NHG)',
      hospitals: ['Tan Tock Seng Hospital (TTSH)', 'Khoo Teck Puat Hospital (KTPH)', 'Woodlands Health (WH)'],
      url: 'https://www.healthhub.sg/e-services/nhg',
      appUrl: 'https://www.nhg.com.sg',
      color: 'from-emerald-600 to-teal-600',
      badge: 'NHG Cares & HealthHub Portal',
    },
    nuhs: {
      name: 'National University Health System (NUHS)',
      hospitals: ['National University Hospital (NUH)', 'Ng Teng Fong General Hospital (NTFGH)', 'Alexandra Hospital (AH)'],
      url: 'https://www.healthhub.sg/e-services/nuhs',
      appUrl: 'https://www.nuhs.edu.sg',
      color: 'from-blue-600 to-indigo-600',
      badge: 'OneNUHS & HealthHub Portal',
    },
  };

  const currentPortal = clusterPortals[selectedCluster];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl relative my-8 text-slate-900 dark:text-slate-100 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                OFFICIAL MOH SINGPASS INTEGRATED
              </span>
            </div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <span>HealthHub Hospital & Outpatient Booking</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Skip long A&E queues by scheduling appointments or consultations via HealthHub Singpass.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Selected Hospital Context Notice if provided */}
        {hospital && (
          <div className="mb-6 p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 text-white rounded-xl font-bold">
                <HospitalIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-extrabold text-blue-950 dark:text-blue-100">
                  Target Hospital: {hospital.name} ({hospital.shortName})
                </p>
                <p className="text-blue-700 dark:text-blue-300">
                  Cluster: <strong>{hospital.cluster}</strong> • Region: {hospital.region.toUpperCase()}
                </p>
              </div>
            </div>

            <a
              href={clusterPortals[hospital.cluster === 'SingHealth' ? 'singhealth' : hospital.cluster === 'NHG' ? 'nhg' : 'nuhs'].url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center gap-1 transition flex-shrink-0 shadow-sm"
            >
              <span>Direct Singpass Login</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {/* Cluster Selection Selector */}
        <div className="mb-6">
          <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 block">
            1. Select Public Healthcare Cluster:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setSelectedCluster('singhealth')}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                selectedCluster === 'singhealth'
                  ? 'border-orange-500 bg-orange-50/80 dark:bg-orange-950/40 ring-2 ring-orange-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-black text-orange-900 dark:text-orange-200">
                  SingHealth
                </span>
                {selectedCluster === 'singhealth' && (
                  <CheckCircle2 className="w-4 h-4 text-orange-600" />
                )}
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                SGH, CGH, KKH, SKH, NCCS, SNEC
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCluster('nhg')}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                selectedCluster === 'nhg'
                  ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-black text-emerald-900 dark:text-emerald-200">
                  NHG Cluster
                </span>
                {selectedCluster === 'nhg' && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                TTSH, KTPH, WH, NCSC, IMH
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCluster('nuhs')}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                selectedCluster === 'nuhs'
                  ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-black text-blue-900 dark:text-blue-200">
                  NUHS Cluster
                </span>
                {selectedCluster === 'nuhs' && (
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                )}
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                NUH, NTFGH, AH, NCIS, NUCOHS
              </p>
            </button>
          </div>
        </div>

        {/* Appointment Type Options */}
        <div className="mb-6">
          <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 block">
            2. Choose Appointment Category:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { id: 'polyclinic', label: 'Polyclinic', sub: 'Sub-acute / General' },
              { id: 'soc', label: 'Specialist (SOC)', sub: 'Hospital Specialist' },
              { id: 'urgent_care', label: 'Urgent Care', sub: 'Tampines / Alexandra' },
              { id: 'gp', label: 'CHAS 24h GP', sub: '1,200+ GP Clinics' },
            ].map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => setBookingType(type.id as any)}
                className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                  bookingType === type.id
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold border-transparent shadow'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-extrabold">{type.label}</div>
                <div className="text-[10px] opacity-75 mt-0.5">{type.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* HealthHub Singpass Step-by-Step Instructions */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 mb-6 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-500" />
            <span>How to Book via HealthHub App / Portal</span>
          </h4>

          <ol className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 list-decimal list-inside leading-relaxed">
            <li>
              <strong className="text-slate-900 dark:text-white">Authenticate with Singpass:</strong> Open the HealthHub App or click the link below to sign in securely.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white">Navigate to Appointments:</strong> Tap <em>"Services"</em> &rarr; <em>"Appointments"</em> or select <em>"{currentPortal.name}"</em>.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white">Select Location & Doctor:</strong> Choose your preferred hospital / polyclinic, consultation reason, and date slot.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white">Receive Mobile E-Queue Ticket:</strong> Get instant SMS confirmation and an e-queue ticket on your phone.
            </li>
          </ol>
        </div>

        {/* Portal Direct Launch Links */}
        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href={currentPortal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-3 px-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-blue-500/20 active:scale-98"
          >
            <Smartphone className="w-4 h-4" />
            <span>Open HealthHub Web Portal (Singpass)</span>
            <ExternalLink className="w-4 h-4 ml-auto" />
          </a>

          <a
            href="https://www.healthhub.sg/download"
            target="_blank"
            rel="noopener noreferrer"
            className="py-3 px-5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition border border-slate-200 dark:border-slate-700"
          >
            <span>Get HealthHub Mobile App</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Footer Helpline Note */}
        <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center mt-6">
          Need booking assistance over the phone? Call HealthHub Hotline at{' '}
          <a href="tel:18002254445" className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
            1800 225 4445
          </a>{' '}
          (Mon-Fri: 8am-6pm).
        </p>

      </div>
    </div>
  );
};
