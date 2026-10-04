import React, { useState } from 'react';
import {
  Pill,
  Calendar,
  Clock,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Info,
  Stethoscope,
  RefreshCw,
  HeartPulse,
} from 'lucide-react';
import { PatientMedicine, DoseChangeHistory } from '../types/clinical';

interface MedicationTimelineProps {
  medicines: PatientMedicine[];
  patientName: string;
}

export const MedicationTimeline: React.FC<MedicationTimelineProps> = ({
  medicines,
  patientName,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'adjusted' | 'prn'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedMedId, setExpandedMedId] = useState<string | null>(null);

  // Filter & Search logic
  const filteredMedicines = medicines
    .filter((med) => {
      // Status filter
      if (filterStatus === 'active') return med.status === 'active';
      if (filterStatus === 'adjusted') return med.status === 'adjusted';
      if (filterStatus === 'prn') return med.status === 'prn';
      return true;
    })
    .filter((med) => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        med.name.toLowerCase().includes(q) ||
        med.genericName.toLowerCase().includes(q) ||
        med.indication.toLowerCase().includes(q) ||
        (med.prescribedBy && med.prescribedBy.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      const dateA = a.startDate ? new Date(a.startDate).getTime() : 0;
      const dateB = b.startDate ? new Date(b.startDate).getTime() : 0;
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const getDosageStatusBadge = (status?: string) => {
    switch (status) {
      case 'Titrated / Increased':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700 shadow-sm shadow-cyan-950">
            <TrendingUp className="w-3 h-3 text-cyan-400" />
            <span>Titrated / Increased</span>
          </span>
        );
      case 'Tapered / Reduced':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-700">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            <span>Tapered / Reduced</span>
          </span>
        );
      case 'As Needed (PRN)':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-700">
            <Clock className="w-3 h-3 text-purple-400" />
            <span>As Needed (PRN)</span>
          </span>
        );
      case 'Active - Current Dose':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700 shadow-sm shadow-emerald-950">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>Active - Current Dose</span>
          </span>
        );
    }
  };

  const getChangeTypeBadge = (type: DoseChangeHistory['changeType']) => {
    switch (type) {
      case 'Initiated':
        return 'bg-emerald-950 text-emerald-300 border-emerald-800';
      case 'Titrated':
        return 'bg-cyan-950 text-cyan-300 border-cyan-800';
      case 'Adjusted':
        return 'bg-amber-950 text-amber-300 border-amber-800';
      case 'Verified':
        return 'bg-blue-950 text-blue-300 border-blue-800';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xl space-y-6">
      {/* Timeline Header & Metrics */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <Pill className="w-4 h-4" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span>Prescribed Medications Visual Timeline</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800">
                {medicines.length} Prescriptions
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Chronological medication trajectory, therapy start dates, dosage titrations, and real-time active status for <strong className="text-slate-200">{patientName}</strong>
          </p>
        </div>

        {/* Quick Filter & Sort Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
            <input
              type="text"
              placeholder="Search drug, condition, or doctor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-950 text-slate-200 text-xs rounded-xl pl-8 pr-3 py-1.5 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500 w-48 sm:w-56"
            />
          </div>

          <button
            onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-medium transition-colors"
            title="Toggle chronological sorting"
          >
            <Calendar className="w-3.5 h-3.5 text-teal-400" />
            <span>{sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-3 py-1.5 rounded-xl font-semibold transition-all ${
            filterStatus === 'all'
              ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30'
              : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-750 border border-slate-750'
          }`}
        >
          All Prescriptions ({medicines.length})
        </button>
        <button
          onClick={() => setFilterStatus('active')}
          className={`px-3 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 ${
            filterStatus === 'active'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-750 border border-slate-750'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Active Ongoing ({medicines.filter((m) => m.status === 'active').length})</span>
        </button>
        <button
          onClick={() => setFilterStatus('adjusted')}
          className={`px-3 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 ${
            filterStatus === 'adjusted'
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
              : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-750 border border-slate-750'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
          <span>Titrated / Adjusted ({medicines.filter((m) => m.status === 'adjusted').length})</span>
        </button>
        <button
          onClick={() => setFilterStatus('prn')}
          className={`px-3 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 ${
            filterStatus === 'prn'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
              : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-750 border border-slate-750'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-purple-400" />
          <span>As Needed / PRN ({medicines.filter((m) => m.status === 'prn').length})</span>
        </button>
      </div>

      {/* Visual Timeline Track */}
      <div className="relative pl-4 sm:pl-8 space-y-8 before:absolute before:left-3 sm:before:left-7 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-teal-500 before:via-cyan-600 before:to-slate-800">
        {filteredMedicines.map((med, idx) => {
          const isExpanded = expandedMedId === med.id;

          return (
            <div key={med.id} className="relative group">
              {/* Timeline Marker Node */}
              <div
                className={`absolute -left-[27px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                  med.status === 'adjusted'
                    ? 'bg-cyan-950 border-cyan-400 text-cyan-300 ring-4 ring-cyan-500/20'
                    : med.status === 'prn'
                    ? 'bg-purple-950 border-purple-400 text-purple-300 ring-4 ring-purple-500/20'
                    : 'bg-emerald-950 border-emerald-400 text-emerald-300 ring-4 ring-emerald-500/20'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-current" />
              </div>

              {/* Timeline Content Card */}
              <div
                onClick={() => setExpandedMedId(isExpanded ? null : med.id)}
                className={`rounded-2xl p-5 border transition-all cursor-pointer ${
                  isExpanded
                    ? 'bg-slate-950 border-teal-500/80 ring-2 ring-teal-500/30 shadow-2xl'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-950'
                }`}
              >
                {/* Card Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    {/* Start Date & Therapy Duration Bar */}
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-teal-300 bg-teal-950/90 px-2.5 py-0.5 rounded-lg border border-teal-800">
                        <Calendar className="w-3.5 h-3.5 text-teal-400" />
                        <span>Started: {med.startDate || 'Prior Record'}</span>
                      </span>

                      {med.duration && (
                        <span className="text-[11px] text-slate-400 font-mono bg-slate-900 px-2 py-0.5 rounded-md border border-slate-800">
                          {med.duration}
                        </span>
                      )}

                      <span className="text-[11px] font-mono text-slate-500">
                        Route: {med.route}
                      </span>
                    </div>

                    {/* Drug Title & Dose */}
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <h3 className="text-base font-extrabold text-white group-hover:text-teal-300 transition-colors">
                        {med.name}
                      </h3>
                      <span className="text-xs font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800/80">
                        {med.dose}
                      </span>
                      <span className="text-xs text-slate-400">({med.genericName})</span>
                    </div>

                    <p className="text-xs text-slate-300 mt-1 flex items-center gap-1.5">
                      <span className="font-semibold text-teal-400">Indication:</span>
                      <span>{med.indication}</span>
                    </p>
                  </div>

                  {/* Dosage Status Badge & Refill Indicator */}
                  <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                    {getDosageStatusBadge(med.dosageStatus)}

                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span
                        className={`font-semibold px-2 py-0.5 rounded-full border ${
                          med.refillStatus === 'Active'
                            ? 'bg-slate-900 text-slate-300 border-slate-700'
                            : 'bg-amber-950 text-amber-300 border-amber-800'
                        }`}
                      >
                        {med.refillStatus} • {med.refillsLeft} refills left
                      </span>
                    </div>
                  </div>
                </div>

                {/* Schedule & Timing Summary Box */}
                <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-900/90 p-3 rounded-xl border border-slate-800/80">
                  <div className="flex items-center gap-2 text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span>
                      <strong className="text-white">Daily Schedule:</strong> {med.schedule}
                    </span>
                  </div>

                  {med.prescribedBy && (
                    <div className="flex items-center gap-2 text-slate-300">
                      <Stethoscope className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>
                        <strong className="text-white">Prescribed By:</strong> {med.prescribedBy}
                      </span>
                    </div>
                  )}
                </div>

                {/* DOSE HISTORY STEPPER (CHRONOLOGICAL PROGRESSION) */}
                {med.doseHistory && med.doseHistory.length > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-slate-800/90 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Dosing Progression & Titration Milestones</span>
                      </span>
                      <span className="text-[11px] font-normal text-slate-400">
                        {med.doseHistory.length} recorded events
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {med.doseHistory.map((hist, hIdx) => (
                        <div
                          key={hIdx}
                          className="bg-slate-900/70 border border-slate-800 rounded-xl p-2.5 text-[11px] space-y-1"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono text-slate-400 font-medium">
                              {hist.date}
                            </span>
                            <span
                              className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${getChangeTypeBadge(
                                hist.changeType
                              )}`}
                            >
                              {hist.changeType}
                            </span>
                          </div>
                          <div className="font-bold text-white text-xs">{hist.dose}</div>
                          <div className="text-slate-400 italic text-[10px] leading-tight">
                            "{hist.note}"
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Patient Instructions & Safety Notes */}
                <div className="mt-3 flex items-start gap-2 text-xs text-slate-300 bg-slate-900/50 p-2.5 rounded-xl border border-slate-800/60">
                  <Info className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="font-semibold text-slate-200">Patient Instruction:</span>
                    <p className="italic text-slate-300 text-[11px]">"{med.instructions}"</p>
                  </div>
                </div>

                {/* Expand / Collapse Indicator */}
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800/60 pt-2">
                  <span className="flex items-center gap-1 text-emerald-400 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Pharmacy Reconciled & Stored in Patient Chart</span>
                  </span>
                  <div className="flex items-center gap-1 text-teal-400 hover:text-teal-300 font-semibold">
                    <span>{isExpanded ? 'Collapse Details' : 'View Full Trajectory'}</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
