import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchAnalysisById, clearSelectedAnalysis } from '../features/analysis/analysisSlice';
import { parseReviewReport } from '../utils/reviewParser';
import { Navbar } from '../components/Navbar';
import {
  Loader2,
  ArrowLeft,
  AlertTriangle,
  Shield,
  Bug,
  ListTodo,
  FileText,
  Activity,
  Calendar,
  GitBranch,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AnalysisReport: React.FC = () => {
  const { analysisId } = useParams<{ analysisId: string }>();
  const dispatch = useAppDispatch();

  const { selectedAnalysis, loading, error } = useAppSelector((state) => state.analysis);

  useEffect(() => {
    if (analysisId) {
      dispatch(fetchAnalysisById(analysisId));
    }
    return () => {
      dispatch(clearSelectedAnalysis());
    };
  }, [analysisId, dispatch]);

  const handleRetry = () => {
    if (analysisId) {
      dispatch(fetchAnalysisById(analysisId));
      toast.success('Retrying analysis fetch...');
    }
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

  // Helper to parse text and wrap code snippets
  const renderSectionText = (text: string) => {
    if (!text) return null;

    const parts = text.split(/(```[\s\S]*?```)/g);

    return parts.map((part, index) => {
      if (part.startsWith('```')) {
        const match = part.match(/```(\w*)\n([\s\S]*?)```/);
        const language = match ? match[1] : '';
        const code = match ? match[2] : part.slice(3, -3);

        return (
          <div
            key={index}
            className="my-4 overflow-hidden rounded-xl border border-gray-800 bg-[#0d1117] font-mono text-xs"
          >
            {language && (
              <div className="flex items-center justify-between border-b border-gray-800 bg-[#161b22] px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <span>{language}</span>
              </div>
            )}
            <pre className="overflow-x-auto p-4 text-emerald-400/90 leading-relaxed">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      const inlineParts = part.split(/(`[^`]+`)/g);
      return (
        <span key={index} className="whitespace-pre-wrap font-sans">
          {inlineParts.map((inlinePart, inlineIndex) => {
            if (inlinePart.startsWith('`') && inlinePart.endsWith('`')) {
              return (
                <code
                  key={inlineIndex}
                  className="bg-slate-800 text-purple-300 px-1.5 py-0.5 rounded font-mono text-xs border border-slate-700"
                >
                  {inlinePart.slice(1, -1)}
                </code>
              );
            }
            return inlinePart;
          })}
        </span>
      );
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d1117] text-slate-100 font-sans flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
          <p className="text-slate-400 text-sm">Loading historical analysis report...</p>
        </div>
      </div>
    );
  }

  if (error || !selectedAnalysis) {
    return (
      <div className="min-h-screen bg-[#0d1117] text-slate-100 font-sans flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center text-red-400 mb-6">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Report Not Found</h3>
          <p className="text-slate-400 text-sm mb-6">
            {error || 'The requested analysis record is empty or invalid.'}
          </p>
          <div className="flex gap-4">
            <Link
              to="/history"
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold rounded-xl border border-gray-700 transition-colors"
            >
              Back to History
            </Link>
            <button
              onClick={handleRetry}
              className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl border border-purple-500 transition-colors cursor-pointer"
            >
              Retry Load
            </button>
          </div>
        </div>
      </div>
    );
  }

  const parsed = parseReviewReport(
    selectedAnalysis.review_report,
    selectedAnalysis.summary,
    selectedAnalysis.security_report,
    selectedAnalysis.test_report,
    selectedAnalysis.risk_score
  );

  const score = parsed.riskScore;
  const isHighRisk = score >= 7;
  const isMediumRisk = score >= 4 && score <= 6;
  const riskColor = isHighRisk
    ? 'text-red-400'
    : isMediumRisk
    ? 'text-amber-400'
    : 'text-emerald-400';
  const riskBg = isHighRisk
    ? 'bg-red-500/10 border-red-500/20'
    : isMediumRisk
    ? 'bg-amber-500/10 border-amber-500/20'
    : 'bg-emerald-500/10 border-emerald-500/20';

  return (
    <div className="min-h-screen bg-[#0d1117] text-slate-100 font-sans flex flex-col">
      {/* Navigation */}
      <Navbar />

      {/* Main Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Breadcrumb Header */}
        <div className="flex items-center gap-4 border-b border-gray-800/80 pb-4">
          <Link
            to="/history"
            className="inline-flex items-center justify-center p-2 rounded-lg bg-slate-800/40 hover:bg-slate-800 border border-gray-800 hover:border-gray-700 transition-colors text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              {selectedAnalysis.pr_title || `PR #${selectedAnalysis.pr_number}`}
            </h1>
            <div className="flex items-center gap-3 text-slate-400 text-xs mt-1 font-medium">
              <span className="flex items-center gap-1">
                <GitBranch className="w-3.5 h-3.5 text-slate-500" />
                {selectedAnalysis.repo_name}
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                {formatDate(selectedAnalysis.created_at)}
              </span>
            </div>
          </div>
        </div>

        {/* Risk Score Summary Banner */}
        <div
          className={`border ${riskBg} rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl`}
        >
          <div className="space-y-1.5">
            <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
              <Activity className="w-6 h-6 text-purple-400" />
              <span>AI Review Evaluation</span>
            </h2>
            <p className="text-slate-400 text-sm max-w-md">
              A comprehensive risk profile compiled using static code analysis, logic audits, and dependency evaluations.
            </p>
          </div>

          <div className="flex items-center gap-4 self-start sm:self-center bg-[#0d1117] px-6 py-4 rounded-2xl border border-gray-800">
            <div className="text-center">
              <span className={`text-4xl font-black ${riskColor}`}>{score}</span>
              <span className="text-slate-500 text-lg font-bold">/10</span>
            </div>
            <div className="w-px h-10 bg-gray-800" />
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                Risk Level
              </p>
              <p className={`text-sm font-bold ${riskColor} uppercase mt-0.5`}>
                {isHighRisk ? 'High Risk' : isMediumRisk ? 'Medium Risk' : 'Low Risk'}
              </p>
            </div>
          </div>
        </div>

        {/* Progress Score Bar */}
        <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-6 shadow-xl">
          <div className="flex justify-between text-xs font-semibold text-slate-400 mb-2">
            <span>Low Risk</span>
            <span>Medium Risk</span>
            <span>High Risk</span>
          </div>
          <div className="w-full bg-[#0d1117] rounded-full h-3 overflow-hidden border border-gray-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isHighRisk ? 'bg-red-500' : isMediumRisk ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${(score / 10) * 100}%` }}
            />
          </div>
        </div>

        {/* Structured Sections */}
        <div className="space-y-6">
          {/* Summary Card */}
          {parsed.summary && (
            <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white flex items-center gap-2.5 mb-4 border-b border-gray-800/60 pb-3">
                <FileText className="w-5 h-5 text-blue-400" />
                <span>Summary</span>
              </h3>
              <div className="text-sm text-slate-300 leading-relaxed">
                {renderSectionText(parsed.summary)}
              </div>
            </div>
          )}

          {/* High Risk Changes Card */}
          {parsed.highRiskChanges && (
            <div className="bg-[#161b22] border border-red-900/30 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white flex items-center gap-2.5 mb-4 border-b border-red-900/30 pb-3">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <span>High Risk Changes</span>
              </h3>
              <div className="text-sm text-slate-300 leading-relaxed">
                {renderSectionText(parsed.highRiskChanges)}
              </div>
            </div>
          )}

          {/* Security Findings Card */}
          {parsed.security && (
            <div className="bg-[#161b22] border border-emerald-900/30 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white flex items-center gap-2.5 mb-4 border-b border-emerald-900/30 pb-3">
                <Shield className="w-5 h-5 text-emerald-400" />
                <span>Security Review</span>
              </h3>
              <div className="text-sm text-slate-300 leading-relaxed">
                {renderSectionText(parsed.security)}
              </div>
            </div>
          )}

          {/* Potential Bugs Card */}
          {parsed.potentialBugs && (
            <div className="bg-[#161b22] border border-amber-900/30 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white flex items-center gap-2.5 mb-4 border-b border-amber-900/30 pb-3">
                <Bug className="w-5 h-5 text-amber-400" />
                <span>Potential Bugs</span>
              </h3>
              <div className="text-sm text-slate-300 leading-relaxed">
                {renderSectionText(parsed.potentialBugs)}
              </div>
            </div>
          )}

          {/* Testing Recommendations Card */}
          {parsed.testing && (
            <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white flex items-center gap-2.5 mb-4 border-b border-gray-800/60 pb-3">
                <ListTodo className="w-5 h-5 text-indigo-400" />
                <span>Testing Suggestions</span>
              </h3>
              <div className="text-sm text-slate-300 leading-relaxed">
                {renderSectionText(parsed.testing)}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AnalysisReport;
