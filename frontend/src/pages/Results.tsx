import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Download, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { AnalysisResult } from '../types';

interface ResultsProps {
  addToast: (type: 'info' | 'success' | 'warning' | 'error', text: string) => void;
}

export const Results: React.FC<ResultsProps> = ({ addToast }) => {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.getAnalysis(id)
      .then((data) => {
        setResult(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load analysis results.');
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="py-20 text-center flex flex-col items-center gap-3 text-slate-600">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
        <p className="text-sm">Loading analysis results...</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="py-20 text-center flex flex-col items-center gap-3">
        <AlertCircle className="w-8 h-8 text-rose-500" />
        <h2 className="text-lg font-semibold text-slate-900">Result Not Found</h2>
        <p className="text-sm text-slate-600">{error || 'No analysis found for this ID.'}</p>
        <Link
          to="/"
          className="mt-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
        >
          Analyze Another File
        </Link>
      </div>
    );
  }

  const isLocalHost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const mediaUrl =
    (result as any).preview_data_url ||
    (isLocalHost ? `http://localhost:8000/uploads/${result.filename}` : `/uploads/${result.filename}`);

  const isReal = result.classification === 'REAL' || result.classification === 'LIKELY REAL';
  const isSuspicious = result.classification === 'SUSPICIOUS';

  const verdictCardStyle = isReal
    ? 'bg-emerald-50/70 border-emerald-200'
    : isSuspicious
      ? 'bg-amber-50/70 border-amber-200'
      : 'bg-rose-50/70 border-rose-200';

  const badgeStyle = isReal
    ? 'bg-emerald-600 text-white'
    : isSuspicious
      ? 'bg-amber-500 text-white'
      : 'bg-rose-600 text-white';

  const barColor = isReal ? 'bg-emerald-500' : isSuspicious ? 'bg-amber-500' : 'bg-rose-500';
  const rawRiskPct = Math.round(result.confidence * 100);
  // Display confidence in the shown verdict (for REAL verdicts, invert fake-risk score)
  const confidencePct = Math.min(97, Math.max(3, isReal ? 100 - rawRiskPct : rawRiskPct));

  const severityStyle = (severity: string) => {
    if (severity === 'high' || severity === 'critical') return 'bg-rose-100 text-rose-700';
    if (severity === 'medium') return 'bg-amber-100 text-amber-800';
    return 'bg-emerald-100 text-emerald-700';
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link to={`/analyze-${result.media_type}`} className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800 font-medium mb-2">
            <ArrowLeft className="w-4 h-4" />
            Analyze Another {result.media_type.charAt(0).toUpperCase() + result.media_type.slice(1)}
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Analysis Result</h1>
          <p className="text-sm text-slate-600 mt-0.5">{result.original_filename}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              window.open(api.getReportExportUrl(result.analysis_id, 'pdf'), '_blank');
              addToast('info', 'Downloading PDF report...');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium bg-indigo-600 text-white rounded-md hover:bg-indigo-700 shadow-sm"
          >
            <Download className="w-4 h-4" />
            PDF
          </button>
          <button
            type="button"
            onClick={() => {
              window.open(api.getReportExportUrl(result.analysis_id, 'json'), '_blank');
              addToast('info', 'Downloading JSON report...');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            JSON
          </button>
        </div>
      </div>

      {/* Verdict Summary */}
      <div className={`border rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${verdictCardStyle}`}>
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Verdict</span>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-md text-sm font-semibold ${badgeStyle}`}>
              {result.classification}
            </span>
            <span className="text-sm text-slate-700">
              Confidence: <strong className="text-slate-900">{confidencePct}%</strong>
            </span>
          </div>
          <div className="w-48 h-1.5 bg-white/80 rounded-full overflow-hidden mt-1">
            <div className={`h-full ${barColor}`} style={{ width: `${confidencePct}%` }} />
          </div>
        </div>

        <div className="text-xs text-slate-600 sm:text-right">
          <div>Type: <span className="uppercase text-slate-900 font-semibold">{result.media_type}</span></div>
        </div>
      </div>

      {/* Media Preview + Findings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-slate-900">Media Preview</h2>
          <div className="bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center min-h-[220px] overflow-hidden">
            {result.media_type === 'image' && (
              <img src={mediaUrl} alt={result.original_filename} className="max-h-72 object-contain" />
            )}
            {result.media_type === 'video' && (
              <video src={mediaUrl} controls className="max-h-72 w-full" />
            )}
            {result.media_type === 'audio' && (
              <audio src={mediaUrl} controls className="w-full p-4" />
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-slate-900">Findings</h2>
          {result.explanations.length === 0 ? (
            <p className="text-sm text-slate-500">No anomalies detected.</p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {result.explanations.map((exp, idx) => (
                <li key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded ${severityStyle(exp.severity)}`}>
                      {exp.severity} severity
                    </span>
                    {exp.timestamp !== null && exp.timestamp !== undefined && (
                      <span className="text-xs text-slate-500 font-medium">@ {exp.timestamp}s</span>
                    )}
                  </div>
                  <p className="text-slate-800">{exp.reason}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Metrics */}
      {(() => {
        const visibleMetrics = Object.entries(result.metrics).filter(
          ([key, val]) =>
            val !== undefined &&
            (key === 'visual_consistency' || key === 'face_consistency')
        );
        if (visibleMetrics.length === 0) return null;

        return (
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Metrics</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {visibleMetrics.map(([key, val]) => {
                const pct = Math.round((val as number) * 100);
                const label = key.replace(/_/g, ' ');
                return (
                  <div key={key} className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="capitalize text-slate-600">{label}</span>
                      <span className="font-semibold text-slate-900">{pct}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
