import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '../services/api';
import { HistoryItem } from '../types';

export const History: React.FC = () => {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [mediaFilter, setMediaFilter] = useState<string>('all');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    setLoading(true);
    api.getHistory(mediaFilter, classFilter, 50, 0)
      .then((data) => {
        setItems(data.items);
        setTotal(data.total);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [mediaFilter, classFilter]);

  const filteredItems = items.filter((item) =>
    searchQuery === ''
      ? true
      : item.original_filename.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const badgeStyle = (classification: string) => {
    if (classification === 'REAL' || classification === 'LIKELY REAL') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (classification === 'SUSPICIOUS') {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  const typeStyle = (type: string) => {
    if (type === 'image') return 'bg-indigo-50 text-indigo-700';
    if (type === 'video') return 'bg-violet-50 text-violet-700';
    return 'bg-teal-50 text-teal-700';
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">History</h1>
          <p className="text-sm text-slate-600 mt-0.5">{total} total scans</p>
        </div>
        <Link
          to="/"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-md shadow-sm transition-colors"
        >
          New Scan
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search filename..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={mediaFilter}
          onChange={(e) => setMediaFilter(e.target.value)}
          className="bg-white border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Types</option>
          <option value="image">Image</option>
          <option value="video">Video</option>
          <option value="audio">Audio</option>
        </select>

        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="bg-white border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Verdicts</option>
          <option value="REAL">REAL</option>
          <option value="LIKELY REAL">LIKELY REAL</option>
          <option value="SUSPICIOUS">SUSPICIOUS</option>
          <option value="LIKELY FAKE">LIKELY FAKE</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading history...</div>
        ) : filteredItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No scans found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Verdict</th>
                  <th className="px-4 py-3">Confidence</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900 max-w-[200px] truncate">
                      {item.original_filename}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium uppercase ${typeStyle(item.media_type)}`}>
                        {item.media_type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2.5 py-0.5 rounded border text-xs font-medium ${badgeStyle(item.classification)}`}>
                        {item.classification}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{Math.round(item.confidence * 100)}%</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right space-x-3">
                      <Link
                        to={`/results/${item.id}`}
                        className="text-indigo-600 hover:underline font-medium"
                      >
                        View
                      </Link>
                      <a
                        href={api.getReportExportUrl(item.id, 'pdf')}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-600 hover:underline"
                      >
                        PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
