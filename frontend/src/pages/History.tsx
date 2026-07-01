import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchAnalyses } from '../features/analysis/analysisSlice';
import { Navbar } from '../components/Navbar';
import {
  Loader2,
  AlertTriangle,
  History as HistoryIcon,
  GitBranch,
  Calendar,
  FileCheck,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';

const History: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { analyses, loading, error } = useAppSelector((state) => state.analysis);

  useEffect(() => {
    dispatch(fetchAnalyses());
  }, [dispatch]);

  const handleRetry = () => {
    dispatch(fetchAnalyses());
    toast.success('Retrying history fetch...');
  };

  const countFiles = (report: string) => {
    if (!report) return 0;
    const matches = report.match(/FILE:\s*/gi);
    return matches ? matches.length : 0;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (e) {
      return dateStr;
    }
  };

  const getStatusBadge = (status: string) => {
    const s = (status || '').toUpperCase();
    if (s === 'COMPLETED') {
      return (
        <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-2.5 py-0.5 rounded-full font-semibold">
          Completed
        </span>
      );
    }
    if (s === 'PROCESSING' || s === 'PENDING') {
      return (
        <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs px-2.5 py-0.5 rounded-full font-semibold animate-pulse">
          Processing
        </span>
      );
    }
    return (
      <span className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-2.5 py-0.5 rounded-full font-semibold">
        Failed
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-slate-100 font-sans flex flex-col">
      {/* Navigation */}
      <Navbar />

      {/* Main Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <HistoryIcon className="w-6 h-6 text-purple-400" />
              <span>Analysis History</span>
            </h2>
            <p className="text-slate-400 mt-1 text-sm">
              Review reports and insights from your previously analyzed pull requests.
            </p>
          </div>
          
          {analyses.length > 0 && !loading && (
            <button
              onClick={handleRetry}
              className="p-2.5 text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 border border-gray-800 hover:border-gray-700 rounded-xl transition-all cursor-pointer"
              title="Refresh History"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Dynamic States */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
            <p className="text-slate-400 text-sm">Retrieving history logs...</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-center max-w-md mx-auto">
            <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center text-red-400 mb-6">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Sync Error</h3>
            <p className="text-slate-400 text-sm mb-6">{error}</p>
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl border border-gray-700 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Fetch</span>
            </button>
          </div>
        ) : analyses.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-center max-w-sm mx-auto">
            <div className="w-16 h-16 bg-purple-500/10 border border-purple-500/20 rounded-full flex items-center justify-center text-purple-400 mb-6">
              <HistoryIcon className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Reports Yet</h3>
            <p className="text-slate-400 text-sm">
              You haven't run any pull request analyses yet. Go to your Dashboard to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {analyses.map((an) => {
              const filesCount = countFiles(an.review_report);
              const score = an.risk_score || 5;
              const isHigh = score >= 7;
              const isMed = score >= 4 && score <= 6;
              const scoreColor = isHigh
                ? 'text-red-400 bg-red-500/10 border-red-500/20'
                : isMed
                ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';

              return (
                <div
                  key={an.id}
                  className="bg-[#161b22] border border-gray-800 rounded-2xl p-5 hover:border-purple-500/30 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6 group"
                >
                  <div className="space-y-2.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-mono text-slate-500 truncate max-w-[120px] md:max-w-none">
                        ID: {an.id}
                      </span>
                      {getStatusBadge(an.status)}
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${scoreColor}`}>
                        Risk: {score}/10
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white group-hover:text-purple-400 transition-colors truncate">
                      {an.pr_title || `PR #${an.pr_number}`}
                    </h3>

                    <div className="flex flex-wrap items-center gap-4 text-slate-400 text-xs font-medium">
                      <div className="flex items-center gap-1.5">
                        <GitBranch className="w-3.5 h-3.5 text-slate-500" />
                        <span>{an.repo_name}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <FileCheck className="w-3.5 h-3.5 text-slate-500" />
                        <span>{filesCount} Files Analyzed</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        <span>{formatDate(an.created_at)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    <button
                      onClick={() => navigate(`/history/${an.id}`)}
                      className="w-full md:w-auto inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-purple-600 text-white font-bold py-2.5 px-5 rounded-xl border border-gray-700 hover:border-purple-500/50 shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer"
                    >
                      <span>View Report</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default History;
