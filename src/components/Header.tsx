import React from 'react';
import {
  FileText,
  Shield,
  AlertTriangle,
  Search,
  Activity,
  CheckCircle2,
  Upload,
  UserCheck,
  History,
  Lock,
  ChevronDown,
  Stethoscope,
  Heart,
  HeartPulse,
  LogOut,
} from 'lucide-react';
import { Patient, UserProfile, UserRole } from '../types/clinical';
import { MOCK_USERS } from '../data/mockClinicalData';

interface HeaderProps {
  currentUser: UserProfile;
  onSelectUser: (user: UserProfile) => void;
  currentPatient: Patient;
  onSelectPatient: (patient: Patient) => void;
  allPatients: Patient[];
  isBreakGlassActive: boolean;
  onToggleBreakGlass: () => void;
  pendingReviewCount: number;
  portalMode?: 'citizen' | 'doctor' | 'analyzer';
  onSwitchPortalMode?: (mode: 'citizen' | 'doctor' | 'analyzer') => void;
  onOpenLoginModal: () => void;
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
  onSelectUser,
  currentPatient,
  onSelectPatient,
  allPatients,
  isBreakGlassActive,
  onToggleBreakGlass,
  pendingReviewCount,
  onOpenLoginModal,
  onSignOut,
  onOpenUpload,
  onOpenSearch,
  onOpenLabTrends,
  onOpenReviewQueue,
  onOpenAuditLog,
  onOpenCompliance,
}) => {
  const [showRoleDropdown, setShowRoleDropdown] = React.useState(false);
  const [showPatientDropdown, setShowPatientDropdown] = React.useState(false);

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
                MediDoc <span className="text-teal-400 font-mono text-sm px-1.5 py-0.5 rounded bg-teal-950 border border-teal-800/60">AI</span>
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

        {/* Center: Patient Quick Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowPatientDropdown(!showPatientDropdown)}
            className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700/80 border border-slate-700/60 text-left transition-all text-xs"
          >
            <div className="w-7 h-7 rounded-full bg-teal-900/60 text-teal-300 flex items-center justify-center font-bold text-xs border border-teal-700/50">
              {currentPatient.name.charAt(0)}
            </div>
            <div className="hidden sm:block">
              <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                <span>{currentPatient.name}</span>
                <span className="text-[10px] text-teal-400 font-mono">{currentPatient.mrn}</span>
                {currentPatient.abhaAddress && (
                  <span className="text-[9px] text-emerald-300 font-mono bg-emerald-950/80 px-1 rounded border border-emerald-800 hidden xl:inline">
                    {currentPatient.abhaAddress}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400">
                DOB: {currentPatient.dob} ({currentPatient.gender}, {currentPatient.bloodType}) • {currentPatient.city || 'India'}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showPatientDropdown && (
            <div className="absolute left-0 mt-2 w-72 rounded-xl bg-slate-800 border border-slate-700 shadow-2xl py-2 z-50">
              <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Select Patient Record
              </div>
              {allPatients.map((pat) => (
                <button
                  key={pat.id}
                  onClick={() => {
                    onSelectPatient(pat);
                    setShowPatientDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-700/60 transition-colors ${
                    pat.id === currentPatient.id ? 'bg-teal-900/40 text-teal-200 border-l-2 border-teal-400' : 'text-slate-300'
                  }`}
                >
                  <div>
                    <div className="font-medium text-slate-200">{pat.name}</div>
                    <div className="text-[11px] text-slate-400">{pat.mrn} • {pat.dob}</div>
                  </div>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-300">
                    {pat.id}
                  </span>
                </button>
              ))}
            </div>
          )}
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

          {/* Log In / Switch Account Button */}
          <button
            onClick={onOpenLoginModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600/20 hover:bg-teal-600 text-teal-300 hover:text-white border border-teal-500/40 text-xs font-bold transition-all shadow-sm"
            title="Log in as citizen or doctor"
          >
            <Lock className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Switch Role</span>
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

          {/* User Role Switcher */}
          <div className="relative ml-1">
            <button
              onClick={() => setShowRoleDropdown(!showRoleDropdown)}
              className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 transition-all"
            >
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
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {showRoleDropdown && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl bg-slate-800 border border-slate-700 shadow-2xl py-2 z-50 max-h-96 overflow-y-auto">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/60">
                  Switch Active Hospital Role (RBAC)
                </div>
                {MOCK_USERS.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => {
                      onSelectUser(user);
                      setShowRoleDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center gap-3 hover:bg-slate-700/60 transition-colors ${
                      user.id === currentUser.id ? 'bg-teal-900/30 text-teal-200 border-l-2 border-teal-400' : 'text-slate-300'
                    }`}
                  >
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover border border-slate-600 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-slate-200 truncate">{user.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">{user.title}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-slate-900 text-teal-400 border border-slate-700">
                          {user.role}
                        </span>
                        <span className="text-[10px] text-slate-400">{user.department}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
