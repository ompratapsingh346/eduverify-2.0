import React, { useState, useEffect } from 'react';
import { Download, Filter, BarChart3, FileSpreadsheet, Check } from 'lucide-react';
import TopBar from '../components/TopBar';
import ReportCard from '../components/ReportCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import { getReports } from '../services/api';

export default function Reports() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getReports();
      if (res.success) {
        setReports(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleExport = () => {
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 3000);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <TopBar title="Attendance Analytics & Reports" subtitle="Semester 7 student compliance overview" />

      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight m-0">Department Analytics</h2>
            <p className="text-xs text-slate-500 font-medium">Compliance against mandatory 75% attendance threshold</p>
          </div>

          <div className="flex items-center gap-2">
            {exportSuccess ? (
              <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <Check className="w-4 h-4" />
                <span>Report Exported (CSV)</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all shadow-2xs cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Export Attendance Sheet</span>
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <LoadingSkeleton type="dashboard" />
        ) : error ? (
          <ErrorState onRetry={fetchReports} />
        ) : (
          <ReportCard reports={reports} />
        )}
      </div>
    </div>
  );
}
