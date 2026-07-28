import React from 'react';
import { TriageCategory } from '../types';
import { Clock, HelpCircle, ShieldCheck, Stethoscope, AlertTriangle, UserX } from 'lucide-react';

interface TriageSelectorProps {
  selectedCategory: TriageCategory;
  onSelectCategory: (category: TriageCategory) => void;
  onOpenAiChecker: () => void;
}

export const TRIAGE_INFO: Record<
  TriageCategory,
  {
    title: string;
    sub: string;
    waitEstimate: string;
    examples: string;
    badgeBg: string;
    borderActive: string;
    icon: React.ReactNode;
  }
> = {
  P1: {
    title: 'P1 - Resuscitation',
    sub: 'Critical / Life Threatening',
    waitEstimate: '0 Mins (Immediate)',
    examples: 'Cardiac arrest, stroke, unconscious, severe trauma, choking',
    badgeBg: 'bg-red-500 text-white',
    borderActive: 'border-red-500 bg-red-50 dark:bg-red-950/30',
    icon: <AlertTriangle className="w-4 h-4 text-red-500" />,
  },
  P2: {
    title: 'P2 - Major Emergency',
    sub: 'Urgent Medical Attention',
    waitEstimate: '~20 - 50 mins',
    examples: 'Infant fever (>39C), severe fracture, acute asthma, deep cut',
    badgeBg: 'bg-amber-500 text-white',
    borderActive: 'border-amber-500 bg-amber-50 dark:bg-amber-950/30',
    icon: <ShieldCheck className="w-4 h-4 text-amber-500" />,
  },
  P3: {
    title: 'P3 - Minor Emergency',
    sub: 'Non-critical / Moderate',
    waitEstimate: '~1.5 - 3 hours',
    examples: 'Sprains, mild cuts, persistent vomiting, moderate fever',
    badgeBg: 'bg-blue-600 text-white',
    borderActive: 'border-blue-500 bg-blue-50 dark:bg-blue-950/30',
    icon: <Stethoscope className="w-4 h-4 text-blue-500" />,
  },
  P4: {
    title: 'P4 - Non-Emergency',
    sub: 'Stable / Mild Condition',
    waitEstimate: '~3 - 5+ hours',
    examples: 'Common cold, cough, mild skin rash, chronic backache, MC request',
    badgeBg: 'bg-slate-600 text-white',
    borderActive: 'border-slate-500 bg-slate-100 dark:bg-slate-800/40',
    icon: <UserX className="w-4 h-4 text-slate-500" />,
  },
};

export const TriageSelector: React.FC<TriageSelectorProps> = ({
  selectedCategory,
  onSelectCategory,
  onOpenAiChecker,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Singapore A&E Patient Triage Category</span>
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
              MOH Scale
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Select patient acuity to view accurate hospital waiting times
          </p>
        </div>

        <button
          onClick={onOpenAiChecker}
          className="flex items-center justify-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-500/20 transition active:scale-95 cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 text-purple-200" />
          <span>Unsure? Use AI Symptom Triage</span>
        </button>
      </div>

      {/* Triage Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {(Object.keys(TRIAGE_INFO) as TriageCategory[]).map((cat) => {
          const info = TRIAGE_INFO[cat];
          const isSelected = selectedCategory === cat;

          return (
            <div
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer relative ${
                isSelected
                  ? `${info.borderActive} shadow-sm ring-2 ring-blue-500/20`
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${info.badgeBg}`}>
                  {cat}
                </span>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {info.waitEstimate}
                </span>
              </div>

              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                {info.icon}
                <span>{info.title.split(' - ')[1]}</span>
              </h3>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {info.examples}
              </p>

              {isSelected && (
                <div className="mt-2 text-[11px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                  <span>✓ Showing wait times for {cat}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
