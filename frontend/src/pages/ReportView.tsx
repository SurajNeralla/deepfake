import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, Printer } from 'lucide-react';
import { api } from '../services/api';
import { AnalysisResult } from '../types';

export const ReportView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [report, setReport] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.getAnalysis(id)
      .then((data) => {
        setReport(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading || !report) {
    return (
      <div className="py-20 text-center text-sm text-gray-500">
        Loading report...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link to={`/results/${report.analysis_id}`} className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" />
          Back to Result
        </Link>

        <div className="flex items-center gap-2">
          <a
            href={api.getReportExportUrl(report.analysis_id, 'pdf')}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Download className="w-4 h-4" />
            PDF
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6 flex flex-col gap-5">
        <div className="border-b border-gray-200 pb-4">
          <h1 className="text-xl font-semibold text-gray-900">Deepfake Detector Analysis Report</h1>
          <p className="text-xs text-gray-500 mt-1">ID: {report.analysis_id}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-xs text-gray-500 block">File</span>
            <span className="font-medium text-gray-900">{report.original_filename}</span>
          </div>
          <div>
            <span className="text-xs text-gray-500 block">Type</span>
            <span className="font-medium text-gray-900 uppercase">{report.media_type}</span>
          </div>
          <div>
            <span className="text-xs text-gray-500 block">Verdict</span>
            <span className="font-semibold text-gray-900">{report.classification}</span>
          </div>
          <div>
            <span className="text-xs text-gray-500 block">Confidence</span>
            <span className="font-semibold text-gray-900">{Math.round(report.confidence * 100)}%</span>
          </div>
        </div>

        {report.explanations.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-gray-900 mb-2">Findings</h2>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              {report.explanations.map((exp, i) => (
                <li key={i}>{exp.reason}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
