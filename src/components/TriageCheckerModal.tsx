import React, { useState } from 'react';
import { SymptomTriageResult, UserLocation } from '../types';
import { Bot, X, Sparkles, AlertTriangle, PhoneCall, CheckCircle2, Hospital, Stethoscope, ArrowRight } from 'lucide-react';

interface TriageCheckerModalProps {
  isOpen: boolean;
  onClose: () => void;
  userLocation: UserLocation;
  onSelectTriageAndHospital?: (category: 'P1' | 'P2' | 'P3' | 'P4', hospitalId?: string) => void;
}

export const TriageCheckerModal: React.FC<TriageCheckerModalProps> = ({
  isOpen,
  onClose,
  userLocation,
  onSelectTriageAndHospital,
}) => {
  const [symptoms, setSymptoms] = useState('');
  const [age, setAge] = useState('');
  const [duration, setDuration] = useState('Today (Less than 24h)');
  const [painScale, setPainScale] = useState(5);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SymptomTriageResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/ai-triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms,
          age,
          duration,
          painScale,
          userLocation,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to evaluate symptoms');
      }

      const data: SymptomTriageResult = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyResult = () => {
    if (result && onSelectTriageAndHospital) {
      const recommendedHosp = result.suggestedHospitals[0]?.hospitalId;
      onSelectTriageAndHospital(result.triageCategory, recommendedHosp);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative my-8 text-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-purple-600 to-indigo-600 p-2.5 rounded-2xl text-white shadow-md shadow-indigo-500/30">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold flex items-center gap-2">
                <span>AI Triage Symptom Advisor</span>
                <span className="text-xs bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  MOH Protocol
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Singapore ED Triage Acuity Assessment & Facility Recommender
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input Form */}
        {!result ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Describe Patient Symptoms <span className="text-red-500">*</span>
              </label>
              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="E.g., High fever 38.8C with persistent vomiting since morning, mild breathlessness..."
                rows={3}
                required
                className="w-full p-3.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Patient Age
                </label>
                <input
                  type="text"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g., 34 years / 4 years child"
                  className="w-full p-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Duration
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full p-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none"
                >
                  <option value="Sudden onset (< 2 hours)">Sudden onset (&lt; 2 hours)</option>
                  <option value="Today (Less than 24h)">Today (Less than 24h)</option>
                  <option value="2-3 days">2 - 3 days</option>
                  <option value="More than a week">More than a week</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Pain / Discomfort Level: <span className="text-purple-600 dark:text-purple-400 font-bold">{painScale} / 10</span>
                </label>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={painScale}
                onChange={(e) => setPainScale(parseInt(e.target.value))}
                className="w-full accent-purple-600"
              />
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>1 - Mild Discomfort</span>
                <span>5 - Moderate Pain</span>
                <span>10 - Unbearable Pain</span>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-xl text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !symptoms.trim()}
              className="w-full py-3.5 font-bold rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Evaluating Clinical Triage Scale...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-purple-200" />
                  <span>Evaluate Symptoms & Find Best Hospital</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* Result Output */
          <div className="space-y-5 animate-fade-in">
            {/* Critical Alert if P1 or 995 */}
            {result.shouldCall995 && (
              <div className="p-4 bg-red-600 text-white rounded-2xl flex items-center justify-between shadow-lg shadow-red-600/30 animate-pulse">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-8 h-8 text-amber-300 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-base">EMERGENCY ALERT: CALL 995</h4>
                    <p className="text-xs text-red-100">
                      Symptoms indicate a potential P1 life-threatening condition.
                    </p>
                  </div>
                </div>
                <a
                  href="tel:995"
                  className="px-4 py-2 bg-white text-red-600 rounded-xl font-bold text-xs hover:bg-slate-100 flex items-center gap-1.5 shadow"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>DIAL 995</span>
                </a>
              </div>
            )}

            {/* Triage Category Card */}
            <div className="p-4 rounded-2xl border-2 border-purple-500/30 bg-purple-50/50 dark:bg-purple-950/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold uppercase px-3 py-1 rounded-full bg-purple-600 text-white">
                  Triage Category: {result.triageCategory}
                </span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {result.categoryTitle}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed mb-2">
                {result.summary}
              </p>
              <div className="text-xs text-purple-700 dark:text-purple-300 font-bold bg-purple-100 dark:bg-purple-900/40 p-2.5 rounded-xl border border-purple-200 dark:border-purple-800/50">
                👉 Recommended Action: {result.recommendedAction}
              </div>
            </div>

            {/* Key Red Flags */}
            {result.keyRedFlags?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Key Red Flags Assessed
                </h4>
                <div className="flex flex-wrap gap-2">
                  {result.keyRedFlags.map((flag, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-purple-500" />
                      <span>{flag}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Hospital Recommendations */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <Hospital className="w-4 h-4 text-purple-500" />
                <span>Recommended Hospital Facilities</span>
              </h4>
              <div className="space-y-2">
                {result.suggestedHospitals.map((hosp, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex justify-between items-center"
                  >
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white uppercase">
                        {hosp.hospitalId.toUpperCase()}
                      </span>
                      <p className="text-slate-600 dark:text-slate-300 mt-0.5">{hosp.reasoning}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setResult(null)}
                className="flex-1 py-2.5 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                Re-evaluate Symptoms
              </button>

              <button
                onClick={handleApplyResult}
                className="flex-1 py-2.5 text-xs font-bold bg-purple-600 text-white rounded-xl hover:bg-purple-500 transition flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/30 cursor-pointer"
              >
                <span>Filter List by {result.triageCategory}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
