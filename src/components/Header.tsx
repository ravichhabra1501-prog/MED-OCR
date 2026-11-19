import React from 'react';
import {
  Shield,
  AlertTriangle,
  Search,
  CheckCircle2,
  Upload,
  History,
  Stethoscope,
  HeartPulse,
  LogOut,
} from 'lucide-react';
import { UserProfile } from '../types/clinical';

interface HeaderProps {
  currentUser: UserProfile;
  isBreakGlassActive: boolean;
  onToggleBreakGlass: () => void;
  pendingReviewCount: number;
  onSignOut: () => void;
  onOpenUpload: () => void;
  onOpenSearch: () => void;
  onOpenLabTrends: () => void;
  onOpenReviewQueue: () => void;
  onOpenAuditLog: () => void;
  onOpenCompliance: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  isBreakGlassActive,
  onToggleBreakGlass,
  pendingReviewCount,
  onSignOut,
  onOpenUpload,
  onOpenSearch,
  onOpenLabTrends,
  onOpenReviewQueue,
  onOpenAuditLog,
  onOpenCompliance,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-md">
      {/* Emergency Break-Glass Warning Banner */}
      {isBreakGlassActive && (
        <div className="bg-red-600 text-white px-4 py-1.5 text-xs font-semibold flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            <span>
              EMERGENCY BREAK-GLASS ACTIVE: Unrestricted emergency clinical access granted to all patient records. Every action is strictly recorded in the tamper-evident audit log.
            </span>
          </div>
          <button
            onClick={onToggleBreakGlass}
            className="bg-white text-red-700 px-2.5 py-0.5 rounded text-xs font-bold hover:bg-red-50 transition-colors"
          >
            Deactivate Override
          </button>
        </div>
      )}

      {/* Main App Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
            <Stethoscope className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight text-white flex items-center gap-1.5">
                Medical Document <span className="text-teal-400 font-mono text-sm px-1.5 py-0.5 rounded bg-teal-950 border border-teal-800/60">AI</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-orange-300 bg-orange-950/80 px-2 py-0.5 rounded-full border border-orange-800/80">
                🇮🇳 ABDM Integrated
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden md:block">
              Ayushman Bharat Digital Health • AIIMS / Fortis Network • NABH Accredited
            </p>
          </div>
        </div>

        {/* Global Toolbar Actions */}
        <div className="flex items-center gap-2">
          {/* Ingest Document */}
          <button
            onClick={onOpenUpload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-sm transition-all"
            title="Upload and analyze medical document"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Ingest Document</span>
          </button>

          {/* Semantic Search & RAG Q&A */}
          <button
            onClick={onOpenSearch}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-all"
            title="Search clinical documents & ask questions"
          >
            <Search className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden lg:inline">Clinical Search (RAG)</span>
          </button>

          {/* Lab Trends */}
          <button
            onClick={onOpenLabTrends}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-all"
            title="View laboratory longitudinal trends"
          >
            <HeartPulse className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden xl:inline">Lab Trends</span>
          </button>

          {/* Review Queue (with badge) */}
          <button
            onClick={onOpenReviewQueue}
            className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-all"
            title="Human-in-the-Loop Review Queue"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Review Queue</span>
            {pendingReviewCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px]">
                {pendingReviewCount}
              </span>
            )}
          </button>

          {/* Audit Log */}
          <button
            onClick={onOpenAuditLog}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
            title="Tamper-evident DPDP Act & ABDM Audit Log"
          >
            <History className="w-4 h-4 text-slate-400" />
          </button>

          {/* Compliance & Security */}
          <button
            onClick={onOpenCompliance}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
            title="ABDM, NABH, DISHA & DPDPA 2023 Compliance & Security Info"
          >
            <Shield className="w-4 h-4 text-emerald-400" />
          </button>

          {/* Emergency Break-Glass Button */}
          <button
            onClick={onToggleBreakGlass}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
              isBreakGlassActive
                ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-600/30'
                : 'bg-slate-800 hover:bg-red-950/60 text-red-400 border-red-900/50 hover:border-red-700'
            }`}
            title="Emergency Break-Glass clinical override"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Break-Glass</span>
          </button>

          {/* Sign Out to Standalone Login Button */}
          <button
            onClick={onSignOut}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-300 hover:text-red-100 border border-red-800/50 text-xs font-semibold transition-all shadow-sm"
            title="Sign out and return to the main Login selection page"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>

          <div className="relative ml-1">
            <div className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-lg bg-slate-800/90 border border-slate-700">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-7 h-7 rounded-full object-cover border border-slate-600"
              />
              <div className="hidden lg:block text-left text-xs">
                <div className="font-semibold text-slate-200 leading-tight flex items-center gap-1">
                  <span>{currentUser.name.split(',')[0]}</span>
                  <span className="text-[10px] px-1 py-0.2 rounded bg-teal-900 text-teal-300 font-mono">
                    {currentUser.role}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
