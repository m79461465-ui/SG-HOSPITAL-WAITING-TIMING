import React, { useEffect, useState } from 'react';
import { Newspaper, ExternalLink, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';

export const GroundingNewsSection: React.FC = () => {
  const [summary, setSummary] = useState<string>('');
  const [sources, setSources] = useState<{ title: string; uri: string }[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchGroundingNews = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/live-grounding');
      const data = await res.json();
      if (data.summaryText) {
        setSummary(data.summaryText);
        setSources(data.sources || []);
      } else if (data.updates) {
        setSummary(data.updates[0].snippet);
      }
    } catch (err) {
      console.warn('Failed to load live MOH grounding news:', err);
      setSummary(
        'Singapore Public Hospital Emergency Departments continue to monitor patient volumes closely. Non-emergency cases are encouraged to utilize 24-hr GP clinics or Urgent Care Centres.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGroundingNews();
  }, []);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-lg">
            <Newspaper className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <span>Live MOH & Singapore ED Crowd Advisories</span>
            <span className="text-[10px] font-bold bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Google Search Grounded
            </span>
          </h3>
        </div>

        <button
          onClick={fetchGroundingNews}
          disabled={isLoading}
          className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 transition cursor-pointer"
          title="Refresh grounding updates"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-500' : ''}`} />
        </button>
      </div>

      {isLoading ? (
        <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-xs text-slate-400 animate-pulse flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span>Searching latest MOH advisories & Singapore hospital updates...</span>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
            {summary}
          </div>

          {sources.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 pt-1">
              <span className="font-semibold">Sources:</span>
              {sources.slice(0, 3).map((src, idx) => (
                <a
                  key={idx}
                  href={src.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                >
                  <span>{src.title}</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
