import React from 'react';
import { Sparkles, ShieldCheck, Zap, Bot } from 'lucide-react';
import { GithubIcon } from '../components/GithubIcon';

const Login: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background glowing blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Login Card */}
      <div className="w-full max-w-md bg-[#161b22]/80 backdrop-blur-md border border-gray-800 rounded-2xl shadow-2xl p-8 md:p-12 hover:border-purple-500/30 transition-all duration-500 relative z-10">
        
        {/* GitHub & AI Logo Badge */}
        <div className="mx-auto w-24 h-24 bg-[#0d1117] rounded-full flex items-center justify-center border border-gray-800 shadow-inner mb-8 group hover:border-purple-500/50 hover:shadow-purple-500/10 transition-all duration-300 relative">
          <div className="absolute inset-0 rounded-full bg-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-ping" />
          <div className="relative">
            <GithubIcon className="w-12 h-12 text-white group-hover:scale-110 transition-transform duration-300" />
            <Sparkles className="absolute -top-1 -right-2 w-5 h-5 text-purple-400 animate-pulse" />
          </div>
        </div>

        {/* Title & Subtitle */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-purple-400 tracking-tight">
            GitHub PR Analyzer
          </h1>
          <p className="text-sm font-semibold text-purple-400 tracking-wider uppercase mt-2.5 flex items-center justify-center gap-1.5">
            <Bot className="w-4 h-4" /> AI Powered Pull Request Review
          </p>
        </div>

        {/* Feature List (Aesthetics Boost) */}
        <div className="mb-8 space-y-4 border-y border-gray-800/60 py-6">
          <div className="flex items-start gap-3 text-slate-300 text-sm">
            <Zap className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Instant Code Insights</p>
              <p className="text-xs text-slate-400">Receive comprehensive code reviews in seconds.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 text-slate-300 text-sm">
            <ShieldCheck className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Security Auditing</p>
              <p className="text-xs text-slate-400">Detect security vulnerabilities and coding anti-patterns.</p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div>
          <a
            href="http://localhost:8000/auth/github/login"
            className="w-full bg-white hover:bg-gray-100 text-[#0d1117] font-bold py-3.5 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer group active:scale-[0.98]"
          >
            <GithubIcon className="w-5 h-5 text-[#0d1117] group-hover:scale-110 transition-transform" />
            <span>Login with GitHub</span>
          </a>
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-slate-500 mt-8">
          Secure authentication powered by GitHub OAuth
        </p>

      </div>
    </div>
  );
};

export default Login;
