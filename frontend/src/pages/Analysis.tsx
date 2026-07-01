import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppDispatch } from '../hooks/redux';
import { setLatestAnalysis } from '../features/github/githubSlice';
import api from '../services/api';
import { parseReviewReport } from '../utils/reviewParser';
import {
  Loader2,
  ArrowLeft,
  AlertTriangle,
  Shield,
  Bug,
  ListTodo,
  FileText,
  Activity,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface AnalysisReport {
  id: string;
  repo_name: string;
  pr_number: number;
  pr_title: string;
  summary: string;
  security_report: string;
  test_report: string;
  review_report: string;
  risk_score: number;
  status: string;
  error_message?: string;
  created_at: string;
}

const Analysis: React.FC = () => {
  const { analysisId } = useParams<{ analysisId: string }>();
  const dispatch = useAppDispatch();
  const [analysis, setAnalysisState] = useState<AnalysisReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (analysisId) {
      fetchAnalysis();
    }
  }, [analysisId]);

  const fetchAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/github/analyses/${analysisId}`);
      setAnalysisState(response.data);
      dispatch(setLatestAnalysis(response.data));
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to fetch analysis details.');
      toast.error('Failed to load analysis');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d1117] text-slate-100 font-sans flex flex-col">
        <header className="border-b border-gray-800 bg-[#161b22]/70 backdrop-blur-md py-4">
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-4">
            <Link
              to="/dashboard"
              className="p-2 rounded-lg bg-slate-800/40 border border-gray-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <span className="text-sm font-semibold">AI Analysis Report</span>
          </div>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
          <p className="text-slate-400 text-sm">Loading code review report...</p>
        </div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="min-h-screen bg-[#0d1117] text-slate-100 font-sans flex flex-col">
        <header className="border-b border-gray-800 bg-[#161b22]/70 backdrop-blur-md py-4">
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-4">
            <Link
              to="/dashboard"
              className="p-2 rounded-lg bg-slate-800/40 border border-gray-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <span className="text-sm font-semibold">AI Analysis Report</span>
          </div>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center text-red-400 mb-6">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Analysis Unretrievable</h3>
          <p className="text-slate-400 text-sm mb-6">
            {error || 'The requested analysis was not found.'}
          </p>
          <Link
            to="/dashboard"
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl border border-gray-700 transition-colors"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const parsed = parseReviewReport(
    analysis.review_report,
    analysis.summary,
    analysis.security_report,
    analysis.test_report,
    analysis.risk_score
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
      {/* Header */}
      <header className="border-b border-gray-800 bg-[#161b22]/70 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center p-2 rounded-lg bg-slate-800/40 hover:bg-slate-800 border border-gray-800 hover:border-gray-700 transition-colors text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight">Analysis Results</h1>
            <p className="text-xs text-slate-400">
              {analysis.repo_name} &bull; {analysis.pr_title}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Risk Score Highlight Card */}
        <div
          className={`border ${riskBg} rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl`}
        >
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
              <Activity className="w-6 h-6 text-purple-400" />
              <span>Pull Request Risk Rating</span>
            </h2>
            <p className="text-slate-400 text-sm max-w-md">
              Our AI evaluated changes based on code modifications, complexity, security
              vulnerabilities, and logic flaws.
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
                Risk Class
              </p>
              <p className={`text-sm font-bold ${riskColor} uppercase mt-0.5`}>
                {isHighRisk ? 'High Risk' : isMediumRisk ? 'Medium Risk' : 'Low Risk'}
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar representation */}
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

        {/* Sections Grid */}
        <div className="space-y-6">
          {/* Summary Card */}
          {parsed.summary && (
            <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white flex items-center gap-2.5 mb-4 border-b border-gray-800/60 pb-3">
                <FileText className="w-5 h-5 text-blue-400" />
                <span>Summary</span>
              </h3>
              <p className="whitespace-pre-wrap text-sm text-slate-300 leading-relaxed font-sans">
                {parsed.summary}
              </p>
            </div>
          )}

          {/* High Risk Changes Card */}
          {parsed.highRiskChanges && (
            <div className="bg-[#161b22] border border-red-900/30 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white flex items-center gap-2.5 mb-4 border-b border-red-900/30 pb-3">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <span>High Risk Changes</span>
              </h3>
              <p className="whitespace-pre-wrap text-sm text-slate-300 leading-relaxed font-sans">
                {parsed.highRiskChanges}
              </p>
            </div>
          )}

          {/* Security Findings Card */}
          {parsed.security && (
            <div className="bg-[#161b22] border border-emerald-900/30 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white flex items-center gap-2.5 mb-4 border-b border-emerald-900/30 pb-3">
                <Shield className="w-5 h-5 text-emerald-400" />
                <span>Security Analysis</span>
              </h3>
              <p className="whitespace-pre-wrap text-sm text-slate-300 leading-relaxed font-sans">
                {parsed.security}
              </p>
            </div>
          )}

          {/* Potential Bugs Card */}
          {parsed.potentialBugs && (
            <div className="bg-[#161b22] border border-amber-900/30 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white flex items-center gap-2.5 mb-4 border-b border-amber-900/30 pb-3">
                <Bug className="w-5 h-5 text-amber-400" />
                <span>Potential Bugs</span>
              </h3>
              <p className="whitespace-pre-wrap text-sm text-slate-300 leading-relaxed font-sans">
                {parsed.potentialBugs}
              </p>
            </div>
          )}

          {/* Testing Recommendations Card */}
          {parsed.testing && (
            <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white flex items-center gap-2.5 mb-4 border-b border-gray-800/60 pb-3">
                <ListTodo className="w-5 h-5 text-indigo-400" />
                <span>Testing Recommendations</span>
              </h3>
              <p className="whitespace-pre-wrap text-sm text-slate-300 leading-relaxed font-sans">
                {parsed.testing}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Analysis;
