import React from 'react';
import { Clock, ShieldCheck, Stethoscope, Building2, ExternalLink, Sparkles, MapPin } from 'lucide-react';

export const UrgentCareAlternatives: React.FC = () => {
  return (
    <div className="bg-gradient-to-br from-blue-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 shadow-xl border border-blue-800/50">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>MOH Smart Care Navigation</span>
          </div>
          <h3 className="text-xl font-bold tracking-tight">
            Avoid 4-Hour A&E Waits: Urgent Care Centres & 24h Clinics
          </h3>
          <p className="text-xs text-blue-200/80 mt-1 max-w-xl">
            If your condition is non-life threatening (P3/P4), visiting an Urgent Care Centre or CHAS 24-hr GP Clinic in Singapore is up to 3x faster and significantly more affordable.
          </p>
        </div>

        <a
          href="https://www.healthhub.sg"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2.5 bg-white text-slate-900 hover:bg-blue-50 rounded-xl font-bold text-xs flex items-center gap-1.5 transition self-start shadow"
        >
          <span>Find CHAS GP on HealthHub</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Grid comparing A&E vs UCC vs GP Clinic */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {/* Card 1: Urgent Care Centres */}
        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-2">
          <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
            <Clock className="w-4 h-4" />
            <span>Urgent Care Centres (UCC)</span>
          </div>
          <p className="text-slate-200 leading-relaxed">
            <strong>Where:</strong> UCC @ Tampines, Alexandra Hospital UCC.
          </p>
          <p className="text-slate-300">
            <strong>Best For:</strong> Minor fractures, sprains, persistent asthma, cuts requiring stitches, high fever.
          </p>
          <div className="text-emerald-300 font-bold bg-emerald-950/60 p-2 rounded-lg border border-emerald-500/30">
            ⏱ Avg Wait: 30 - 60 minutes
          </div>
        </div>

        {/* Card 2: 24-Hour GP Clinics */}
        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-2">
          <div className="flex items-center gap-2 text-blue-300 font-bold text-sm">
            <Stethoscope className="w-4 h-4" />
            <span>24-Hour CHAS GP Clinics</span>
          </div>
          <p className="text-slate-200 leading-relaxed">
            <strong>Where:</strong> Over 1,200 CHAS GP clinics islandwide across Singapore neighborhoods.
          </p>
          <p className="text-slate-300">
            <strong>Best For:</strong> Mild cough, cold, ear pain, diarrhea, skin rash, minor burns, MC requests.
          </p>
          <div className="text-blue-300 font-bold bg-blue-950/60 p-2 rounded-lg border border-blue-500/30">
            ⏱ Avg Wait: 15 - 30 minutes
          </div>
        </div>

        {/* Card 3: Polyclinics */}
        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-2">
          <div className="flex items-center gap-2 text-purple-300 font-bold text-sm">
            <Building2 className="w-4 h-4" />
            <span>Public Polyclinics</span>
          </div>
          <p className="text-slate-200 leading-relaxed">
            <strong>Where:</strong> SingHealth, NHGP, and NUP Polyclinics in all housing estates.
          </p>
          <p className="text-slate-300">
            <strong>Best For:</strong> Sub-acute illness, follow-ups, dressing changes, chronic disease management.
          </p>
          <div className="text-purple-300 font-bold bg-purple-950/60 p-2 rounded-lg border border-purple-500/30">
            💰 Heavily subsidized for Singaporeans
          </div>
        </div>
      </div>
    </div>
  );
};
