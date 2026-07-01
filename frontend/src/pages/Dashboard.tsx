import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../hooks/redux';
import { setSelectedRepository } from '../features/github/githubSlice';
import api from '../services/api';
import { Navbar } from '../components/Navbar';
import {
  GitBranch,
  FolderGit,
  User,
  ExternalLink,
  Search,
  Loader2,
  Terminal,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface Repository {
  owner: string;
  name: string;
}

const mockRepositories: Repository[] = [
  {
    owner: 'fastapi',
    name: 'fastapi',
  },
  {
    owner: 'microsoft',
    name: 'vscode',
  },
];

const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // Manual PR Review Form State
  const [formOwner, setFormOwner] = useState('');
  const [formRepo, setFormRepo] = useState('');
  const [formPr, setFormPr] = useState('');
  const [loading, setLoading] = useState(false);


  const handleOpenRepository = (repo: Repository) => {
    dispatch(setSelectedRepository(repo));
    console.log('Opening repository:', repo);
    navigate(`/repo/${repo.owner}/${repo.name}`);
  };

  const handleManualAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formOwner.trim() || !formRepo.trim() || !formPr.trim()) {
      toast.error('Please fill in all manual analysis fields.');
      return;
    }

    const prNumber = parseInt(formPr.trim(), 10);
    if (isNaN(prNumber)) {
      toast.error('Pull Request number must be a valid integer.');
      return;
    }

    setLoading(true);
    const toastId = toast.loading(`Initiating AI analysis for ${formOwner}/${formRepo} PR #${prNumber}...`);

    try {
      const response = await api.post('/github/review-pr', {
        owner: formOwner.trim(),
        repo: formRepo.trim(),
        pull_number: prNumber,
      });

      const analysisId = response.data?.analysis_id;
      if (analysisId) {
        toast.success('AI Review generated successfully!', { id: toastId });
        navigate(`/analysis/${analysisId}`);
      } else {
        throw new Error('Analysis ID was not returned from the server.');
      }
    } catch (err: any) {
      console.error(err);
      const errMsg = err.response?.data?.detail || err.message || 'An error occurred during analysis.';
      toast.error(`Analysis failed: ${errMsg}`, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-slate-100 font-sans flex flex-col">
      {/* Navigation Bar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        
        {/* Section 1: Repositories list */}
        <section className="space-y-6">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <FolderGit className="w-6 h-6 text-purple-400" />
              <span>Repositories</span>
            </h2>
            <p className="text-slate-400 mt-1.5 text-sm max-w-xl">
              Select one of your pre-configured repositories to review active PRs.
            </p>
          </div>

          {/* Repositories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {mockRepositories.map((repo, idx) => (
              <div
                key={`${repo.owner}-${repo.name}-${idx}`}
                className="bg-[#161b22] border border-gray-800 hover:border-purple-500/40 rounded-2xl p-6 shadow-xl hover:shadow-purple-500/5 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="w-10 h-10 bg-purple-500/5 rounded-xl border border-gray-800 flex items-center justify-center mb-5 group-hover:border-purple-500/20 group-hover:bg-purple-500/10 transition-colors">
                    <GitBranch className="w-5 h-5 text-purple-400" />
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-purple-400 transition-colors truncate">
                    {repo.name}
                  </h3>

                  <div className="flex items-center gap-1.5 text-slate-400 text-sm mt-1.5 font-medium">
                    <User className="w-4 h-4 text-slate-500" />
                    <span>{repo.owner}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleOpenRepository(repo)}
                  disabled={loading}
                  className="mt-6 w-full bg-slate-800 hover:bg-purple-600 text-white font-semibold py-2.5 px-4 rounded-xl border border-gray-700 hover:border-purple-500/50 shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Open Repository</span>
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Visual Separator OR */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-gray-800/80"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="px-4 bg-[#0d1117] text-xs font-semibold text-slate-500 uppercase tracking-widest">
              OR
            </span>
          </div>
        </div>

        {/* Section 2: Manual PR Analysis Panel */}
        <section className="bg-[#161b22] border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
              <Terminal className="w-5 h-5 text-purple-400" />
              <span>Analyze Any Repository</span>
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Enter public details of any repository to run an automated AI review on a specific pull request.
            </p>
          </div>

          <form onSubmit={handleManualAnalyze} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="owner-input" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Owner
              </label>
              <input
                id="owner-input"
                type="text"
                value={formOwner}
                onChange={(e) => setFormOwner(e.target.value)}
                placeholder="e.g. fastapi"
                disabled={loading}
                className="bg-[#0d1117] border border-gray-800 focus:border-purple-500/60 rounded-xl px-4 py-2.5 outline-none text-slate-100 text-sm focus:ring-1 focus:ring-purple-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="repo-input" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Repository
              </label>
              <input
                id="repo-input"
                type="text"
                value={formRepo}
                onChange={(e) => setFormRepo(e.target.value)}
                placeholder="e.g. fastapi"
                disabled={loading}
                className="bg-[#0d1117] border border-gray-800 focus:border-purple-500/60 rounded-xl px-4 py-2.5 outline-none text-slate-100 text-sm focus:ring-1 focus:ring-purple-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="pr-input" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Pull Request Number
              </label>
              <input
                id="pr-input"
                type="text"
                value={formPr}
                onChange={(e) => setFormPr(e.target.value)}
                placeholder="e.g. 14074"
                disabled={loading}
                className="bg-[#0d1117] border border-gray-800 focus:border-purple-500/60 rounded-xl px-4 py-2.5 outline-none text-slate-100 text-sm focus:ring-1 focus:ring-purple-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                required
              />
            </div>

            <div className="md:col-span-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3.5 px-6 rounded-xl border border-purple-500 hover:border-purple-400 transition-all shadow-md active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    <span>Analyze PR</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-[#0d1117] py-6 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} GitHub PR Analyzer. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Dashboard;
