import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAppDispatch } from '../hooks/redux';
import { setSelectedRepository, setSelectedPullRequest } from '../features/github/githubSlice';
import api from '../services/api';
import { Loader2, ArrowLeft, GitPullRequest, Calendar, User, Play, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface PRUser {
  login: string;
  avatar_url?: string;
}

interface PullRequest {
  number: number;
  title: string;
  user: PRUser;
  state: string;
  created_at: string;
}

const PullRequests: React.FC = () => {
  const { owner, repo } = useParams<{ owner: string; repo: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [pulls, setPulls] = useState<PullRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analyzingPrNumber, setAnalyzingPrNumber] = useState<number | null>(null);

  useEffect(() => {
    if (owner && repo) {
      dispatch(setSelectedRepository({ owner, name: repo }));
      fetchPullRequests();
    }
  }, [owner, repo, dispatch]);

  const fetchPullRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/github/repos/${owner}/${repo}/pulls`);
      setPulls(response.data || []);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          'Failed to fetch pull requests. Ensure the repository exists and is accessible.'
      );
      toast.error('Failed to load pull requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (pr: PullRequest) => {
    if (!owner || !repo) return;

    setAnalyzingPrNumber(pr.number);
    dispatch(setSelectedPullRequest(pr));

    const toastId = toast.loading(`Running AI review on PR #${pr.number}...`);
    try {
      const response = await api.post('/github/review-pr', {
        owner,
        repo,
        pull_number: pr.number,
      });

      const analysisId = response.data?.analysis_id;
      if (analysisId) {
        toast.success(`AI analysis completed successfully!`, { id: toastId });
        navigate(`/analysis/${analysisId}`);
      } else {
        throw new Error('Analysis ID was not returned from the server.');
      }
    } catch (err: any) {
      console.error(err);
      const errMsg = err.response?.data?.detail || err.message || 'An error occurred during analysis.';
      toast.error(`Analysis failed: ${errMsg}`, { id: toastId });
    } finally {
      setAnalyzingPrNumber(null);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-slate-100 font-sans flex flex-col">
      {/* Sticky Header */}
      <header className="border-b border-gray-800 bg-[#161b22]/70 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center p-2 rounded-lg bg-slate-800/40 hover:bg-slate-800 border border-gray-800 hover:border-gray-700 transition-colors text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight">
              {owner} / {repo}
            </h1>
            <p className="text-xs text-slate-400">Pull Requests List</p>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col justify-start">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
            <p className="text-slate-400 text-sm">Fetching pull requests from GitHub...</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-center max-w-lg mx-auto">
            <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center text-red-400 mb-6">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Failed to load repository</h3>
            <p className="text-slate-400 text-sm mb-6">{error}</p>
            <button
              onClick={fetchPullRequests}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl border border-gray-700 transition-colors cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        ) : pulls.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto">
            <div className="w-16 h-16 bg-purple-500/10 border border-purple-500/20 rounded-full flex items-center justify-center text-purple-400 mb-6">
              <GitPullRequest className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Pull Requests</h3>
            <p className="text-slate-400 text-sm">
              We couldn't find any open pull requests in this repository.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-gray-800 pb-4">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
                <GitPullRequest className="w-6 h-6 text-purple-400" />
                <span>Pull Requests</span>
                <span className="text-sm bg-purple-500/10 border border-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full font-medium ml-2">
                  {pulls.length}
                </span>
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {pulls.map((pr) => {
                const isAnalyzing = analyzingPrNumber === pr.number;
                return (
                  <div
                    key={pr.number}
                    className="bg-[#161b22] border border-gray-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-purple-500/30 transition-all duration-300"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 font-mono text-sm font-semibold">
                          #{pr.number}
                        </span>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${
                            pr.state.toLowerCase() === 'open'
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                              : 'bg-red-500/10 border-red-500/20 text-red-400'
                          }`}
                        >
                          {pr.state}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white mt-1.5 hover:text-purple-400 transition-colors truncate">
                        {pr.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 text-slate-400 text-xs mt-3 font-medium">
                        <div className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-500" />
                          <span>{pr.user.login}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span>Created {formatDate(pr.created_at)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex-shrink-0">
                      <button
                        onClick={() => handleAnalyze(pr)}
                        disabled={analyzingPrNumber !== null}
                        className={`w-full md:w-auto inline-flex items-center justify-center gap-2 font-bold px-6 py-3 rounded-xl shadow-md transition-all duration-200 cursor-pointer ${
                          isAnalyzing
                            ? 'bg-purple-900/40 border border-purple-500/30 text-purple-300'
                            : analyzingPrNumber !== null
                            ? 'bg-slate-800 border border-gray-800 text-slate-500 cursor-not-allowed'
                            : 'bg-purple-600 hover:bg-purple-500 border border-purple-500 hover:border-purple-400 text-white active:scale-[0.98]'
                        }`}
                      >
                        {isAnalyzing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                            <span>Analyzing...</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-current text-white" />
                            <span>Analyze</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PullRequests;
