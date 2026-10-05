import React, { useState } from 'react';
import {
  Users,
  CheckCircle2,
  Clock,
  Building2,
  TestTube2,
  Pill,
  Calendar,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Search,
  Filter,
  Stethoscope,
  Activity,
  Heart,
  HeartPulse,
  FileText,
  ShieldAlert,
  ThumbsUp,
  RefreshCw,
  Eye,
} from 'lucide-react';
import {
  Appointment,
  DepartmentInfo,
  LabClarification,
  MedicalDocument,
  Patient,
  UserProfile,
} from '../types/clinical';
import {
  MOCK_APPOINTMENTS_TODAY,
  MOCK_DEPARTMENT_INFO,
  MOCK_LAB_CLARIFICATIONS,
  MOCK_CITIZEN_MEDICINES,
} from '../data/mockClinicalData';

interface DoctorPortalProps {
  doctorUser: UserProfile;
  allPatients: Patient[];
  onSelectPatient: (patient: Patient) => void;
  onOpenDocumentAnalyzer: (patientId: string, documentId?: string) => void;
  onOpenLabTrends: () => void;
  onOpenAuditLog: () => void;
}

export const DoctorPortal: React.FC<DoctorPortalProps> = ({
  doctorUser,
  allPatients,
  onSelectPatient,
  onOpenDocumentAnalyzer,
  onOpenLabTrends,
  onOpenAuditLog,
}) => {
  const [activeTab, setActiveTab] = useState<'attendance' | 'department' | 'labs' | 'medicines'>('attendance');
  const [appointments, setAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS_TODAY);
  const [labClarifications, setLabClarifications] = useState<LabClarification[]>(MOCK_LAB_CLARIFICATIONS);
  const [appointmentFilter, setAppointmentFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [clarificationModalItem, setClarificationModalItem] = useState<LabClarification | null>(null);
  const [clarificationNote, setClarificationNote] = useState<string>('');

  const department: DepartmentInfo = MOCK_DEPARTMENT_INFO;

  // Calculate Attendance Metrics
  const totalScheduled = appointments.length;
  const attendedCount = appointments.filter((a) => a.status === 'attended' || a.status === 'in_progress').length;
  const completedCount = appointments.filter((a) => a.status === 'attended').length;
  const inProgressCount = appointments.filter((a) => a.status === 'in_progress').length;
  const waitingCount = appointments.filter((a) => a.status === 'waiting').length;
  const upcomingCount = appointments.filter((a) => a.status === 'scheduled').length;
  const attendanceRate = Math.round((attendedCount / totalScheduled) * 100);

  // Pending lab clarifications
  const pendingLabsCount = labClarifications.filter((l) => l.doctorClarificationStatus === 'pending').length;

  const handleMarkStatus = (aptId: string, newStatus: Appointment['status']) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === aptId ? { ...a, status: newStatus } : a))
    );
  };

  const handleClarifyLab = (id: string, action: string) => {
    setLabClarifications((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              doctorClarificationStatus: 'clarified',
              doctorAction: action,
              doctorNote: clarificationNote || 'Physician signed off and verified clinical protocol.',
              clarifiedAt: new Date().toISOString(),
            }
          : l
      )
    );
    setClarificationModalItem(null);
    setClarificationNote('');
  };

  const filteredAppointments = appointments.filter((apt) => {
    if (appointmentFilter !== 'all' && apt.status !== appointmentFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        apt.patientName.toLowerCase().includes(q) ||
        apt.mrn.toLowerCase().includes(q) ||
        apt.chiefComplaint.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="flex-1 bg-slate-950 text-slate-100 flex flex-col overflow-y-auto">
      {/* Doctor Dashboard Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 sm:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={doctorUser.avatar}
              alt={doctorUser.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-teal-500 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-950 text-teal-300 border border-teal-700">
                  Doctor Clinical Workstation
                </span>
                <span className="text-xs text-teal-400 font-mono bg-teal-950/70 px-2 py-0.5 rounded border border-teal-800">
                  NMC Reg: MCI-28491 • HPR ID: 91-DOC-28491
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white mt-1">
                {doctorUser.name}
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                {doctorUser.title} • Active Unit: <span className="font-semibold text-teal-300">{department.name}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => onOpenDocumentAnalyzer('P-102945')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all shadow-md shadow-teal-600/20"
            >
              <FileText className="w-4 h-4" />
              <span>Open Document Analyzer & OCR Split-Screen</span>
            </button>
          </div>
        </div>

        {/* 5 Core Doctor KPI Cards Specified in Request:
            1. Patients Today Attended
            2. Department Overview
            3. Lab Report Clarifications
            4. Medicines Management
            5. Appointment Roster */}
        <div className="max-w-7xl mx-auto mt-6 grid grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {/* 1. PATIENTS ATTENDED TODAY */}
          <div
            onClick={() => setActiveTab('attendance')}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              activeTab === 'attendance'
                ? 'bg-teal-950/70 border-teal-500 ring-2 ring-teal-500/20'
                : 'bg-slate-850 border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="font-bold text-[11px] uppercase tracking-wider text-teal-300">
                Patients Attended Today
              </span>
              <Users className="w-4 h-4 text-teal-400" />
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-extrabold text-white">{attendedCount}</span>
              <span className="text-xs text-slate-400">/ {totalScheduled} Total</span>
            </div>
            <div className="mt-2 w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
              <div
                style={{ width: `${attendanceRate}%` }}
                className="bg-teal-400 h-full rounded-full transition-all"
              />
            </div>
            <span className="text-[10px] text-teal-300 block mt-1.5 font-medium">
              {attendanceRate}% attendance rate ({completedCount} completed, {inProgressCount} in room)
            </span>
          </div>

          {/* 2. DEPARTMENT STATION */}
          <div
            onClick={() => setActiveTab('department')}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              activeTab === 'department'
                ? 'bg-blue-950/70 border-blue-500 ring-2 ring-blue-500/20'
                : 'bg-slate-850 border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="font-bold text-[11px] uppercase tracking-wider text-blue-300">
                Department
              </span>
              <Building2 className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-sm font-bold text-white truncate mt-1">
              {department.code}
            </div>
            <div className="text-xs text-slate-300 mt-0.5">
              Beds: <strong className="text-blue-300">{department.occupiedBeds}</strong> / {department.totalBeds} (87.5%)
            </div>
            <span className="text-[10px] text-blue-300 block mt-2 font-medium">
              {department.nursesOnDuty} Nurses • {department.attendingPhysicians} Attendings on duty
            </span>
          </div>

          {/* 3. LAB REPORT CLARIFICATION */}
          <div
            onClick={() => setActiveTab('labs')}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              activeTab === 'labs'
                ? 'bg-amber-950/70 border-amber-500 ring-2 ring-amber-500/20'
                : 'bg-slate-850 border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="font-bold text-[11px] uppercase tracking-wider text-amber-300">
                Lab Clarifications
              </span>
              <TestTube2 className="w-4 h-4 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-extrabold text-amber-300">{pendingLabsCount}</span>
              <span className="text-xs text-slate-400">Pending Sign-off</span>
            </div>
            <span className="text-[10px] text-red-400 font-bold block mt-2 animate-pulse">
              ⚠️ Critical K+ 6.2 & Troponin clearance
            </span>
          </div>

          {/* 4. MEDICINES MANAGEMENT */}
          <div
            onClick={() => setActiveTab('medicines')}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              activeTab === 'medicines'
                ? 'bg-emerald-950/70 border-emerald-500 ring-2 ring-emerald-500/20'
                : 'bg-slate-850 border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="font-bold text-[11px] uppercase tracking-wider text-emerald-300">
                Active Medicines
              </span>
              <Pill className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-extrabold text-white mt-1">84</div>
            <div className="text-xs text-emerald-300">Reconciled Prescriptions</div>
            <span className="text-[10px] text-slate-400 block mt-1.5 font-medium">
              DAPT Stent compliance & polypharmacy check
            </span>
          </div>

          {/* 5. TODAY'S APPOINTMENTS */}
          <div
            onClick={() => setActiveTab('attendance')}
            className={`p-4 rounded-xl border transition-all cursor-pointer col-span-2 sm:col-span-1 ${
              activeTab === 'attendance'
                ? 'bg-purple-950/70 border-purple-500 ring-2 ring-purple-500/20'
                : 'bg-slate-850 border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="font-bold text-[11px] uppercase tracking-wider text-purple-300">
                Appointments
              </span>
              <Calendar className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-extrabold text-white mt-1">{totalScheduled}</div>
            <div className="text-xs text-slate-300">{waitingCount} in waiting lounge</div>
            <span className="text-[10px] text-purple-300 block mt-1.5 font-medium">
              Next: 04:45 PM telemetry follow-up
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-6 flex-1 w-full">
        {/* TAB 1: ATTENDANCE & APPOINTMENTS TRACKER */}
        {activeTab === 'attendance' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 p-4 rounded-2xl border border-slate-800">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-teal-400" />
                  <span>Today's Patient Attendance & Appointment Roster</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Real-time clinic flow tracking, attendance status, and 1-click clinical document review
                </p>
              </div>

              {/* Status Filters */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  onClick={() => setAppointmentFilter('all')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    appointmentFilter === 'all'
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                  }`}
                >
                  All ({appointments.length})
                </button>
                <button
                  onClick={() => setAppointmentFilter('attended')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    appointmentFilter === 'attended'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                  }`}
                >
                  Attended ({completedCount})
                </button>
                <button
                  onClick={() => setAppointmentFilter('in_progress')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    appointmentFilter === 'in_progress'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                  }`}
                >
                  In Consultation ({inProgressCount})
                </button>
                <button
                  onClick={() => setAppointmentFilter('waiting')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    appointmentFilter === 'waiting'
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                  }`}
                >
                  Waiting ({waitingCount})
                </button>
              </div>
            </div>

            {/* Appointment List Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl text-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-850 text-slate-300 font-semibold border-b border-slate-800">
                    <tr>
                      <th className="p-3.5">Time</th>
                      <th className="p-3.5">Patient Details</th>
                      <th className="p-3.5">Type & Suite</th>
                      <th className="p-3.5">Chief Complaint & Clinical Summary</th>
                      <th className="p-3.5">Attendance Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {filteredAppointments.map((apt) => {
                      const isAttended = apt.status === 'attended';
                      const isInProgress = apt.status === 'in_progress';
                      const isWaiting = apt.status === 'waiting';

                      return (
                        <tr key={apt.id} className="hover:bg-slate-850/60 transition-colors">
                          <td className="p-3.5 whitespace-nowrap font-mono font-bold text-amber-300">
                            {apt.time}
                          </td>
                          <td className="p-3.5">
                            <div className="font-bold text-white text-sm">{apt.patientName}</div>
                            <div className="text-[11px] text-slate-400 font-mono">{apt.mrn}</div>
                          </td>
                          <td className="p-3.5 whitespace-nowrap">
                            <span className="font-semibold text-slate-200">{apt.type}</span>
                            <div className="text-[11px] text-teal-400">{apt.roomNumber}</div>
                          </td>
                          <td className="p-3.5 text-slate-300 max-w-xs">
                            <div className="line-clamp-2 leading-relaxed">{apt.chiefComplaint}</div>
                          </td>
                          <td className="p-3.5 whitespace-nowrap">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                isAttended
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                  : isInProgress
                                  ? 'bg-blue-950 text-blue-300 border border-blue-800 animate-pulse'
                                  : isWaiting
                                  ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {apt.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="p-3.5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-2">
                              {/* Quick Attendance Toggle */}
                              {!isAttended && (
                                <button
                                  onClick={() => handleMarkStatus(apt.id, 'attended')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 text-[11px] font-semibold transition-colors"
                                  title="Mark patient as attended"
                                >
                                  Mark Attended
                                </button>
                              )}

                              {/* Open Patient Document Analyzer */}
                              <button
                                onClick={() => {
                                  const targetPat = allPatients.find((p) => p.id === apt.patientId);
                                  if (targetPat) onSelectPatient(targetPat);
                                  onOpenDocumentAnalyzer(apt.patientId);
                                }}
                                className="px-3 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-[11px] font-bold transition-colors flex items-center gap-1.5 shadow-sm"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Analyze Records</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LAB REPORT CLARIFICATIONS */}
        {activeTab === 'labs' && (
          <div className="space-y-4">
            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <TestTube2 className="w-5 h-5 text-amber-400" />
                  <span>Laboratory Clarification & Critical Value Sign-Off</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Critical alert thresholds, technologist telephone read-backs, and mandatory physician orders
                </p>
              </div>
              <button
                onClick={onOpenLabTrends}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-teal-300 border border-slate-700 text-xs font-semibold"
              >
                <HeartPulse className="w-4 h-4 text-rose-400" />
                <span>View Longitudinal Trends</span>
              </button>
            </div>

            <div className="space-y-3">
              {labClarifications.map((item) => {
                const isCritical = item.urgency === 'critical';
                const isPending = item.doctorClarificationStatus === 'pending';

                return (
                  <div
                    key={item.id}
                    className={`bg-slate-900 rounded-2xl p-5 border text-xs shadow-lg space-y-3 transition-all ${
                      isPending
                        ? 'border-amber-500/60 ring-1 ring-amber-500/20'
                        : 'border-slate-800 opacity-90'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-white text-sm">{item.testName}</span>
                        <span className="font-mono text-teal-400 text-xs">LOINC: {item.loinc}</span>
                        {isCritical && (
                          <span className="px-2 py-0.5 rounded-full bg-red-600 text-white font-bold text-[10px] animate-pulse">
                            CRITICAL VALUE
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400">Patient:</span>
                        <strong className="text-slate-200">{item.patientName}</strong>
                        <span className="text-[11px] font-mono text-slate-400">({item.mrn})</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
                      <div>
                        <span className="text-slate-400 text-[11px]">Reported Result:</span>
                        <div className="text-base font-bold font-mono text-red-400">
                          {item.value} {item.unit}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[11px]">Normal Reference Range:</span>
                        <div className="text-sm font-mono text-slate-300">{item.referenceRange} {item.unit}</div>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[11px]">Clarification Status:</span>
                        <div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              isPending
                                ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            }`}
                          >
                            {item.doctorClarificationStatus}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] text-amber-200 bg-amber-950/30 p-2.5 rounded-lg border border-amber-900/40">
                      <strong>Flag Reason:</strong> {item.reason}
                    </div>

                    <div className="text-[11px] text-slate-400 italic">
                      Laboratory Technologist: "{item.technologistNote}"
                    </div>

                    {item.doctorClarificationStatus === 'clarified' && (
                      <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-200 text-[11px]">
                        <strong>Physician Sign-Off Note ({item.clarifiedAt?.replace('T', ' ').slice(0, 16)}):</strong>
                        <div className="mt-0.5">{item.doctorNote}</div>
                        <span className="text-[10px] text-emerald-400 font-mono block mt-1">Action: {item.doctorAction}</span>
                      </div>
                    )}

                    {isPending && (
                      <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setClarificationModalItem(item);
                            setClarificationNote('Ordered repeat stat potassium draw in 2 hours. Initiated Lokelma protocol.');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/40 font-semibold"
                        >
                          Order Stat Repeat Check
                        </button>
                        <button
                          onClick={() => {
                            setClarificationModalItem(item);
                            setClarificationNote('Clinically reviewed. True elevation confirmed; immediate telemetric monitoring instituted.');
                          }}
                          className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Clarify & Sign Off</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: MEDICINES MANAGEMENT */}
        {activeTab === 'medicines' && (
          <div className="space-y-4">
            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Pill className="w-5 h-5 text-emerald-400" />
                <span>Hospital Inpatient & Outpatient Medicines Management</span>
              </h2>
              <p className="text-xs text-slate-400">
                Active medication reconciliation, polypharmacy safety alerts, and stent protection compliance
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MOCK_CITIZEN_MEDICINES['P-102945'].map((med) => (
                <div
                  key={med.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-bold text-white text-sm">{med.name}</span>
                      <div className="text-[11px] text-emerald-400 font-mono">{med.genericName}</div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {med.dose}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1 text-[11px] text-slate-300">
                    <div><strong>Route & Frequency:</strong> {med.route} • {med.frequency}</div>
                    <div><strong>Clinical Indication:</strong> {med.indication}</div>
                    <div><strong>Instruction:</strong> {med.instructions}</div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-emerald-400 font-semibold">RxNorm Reconciled</span>
                    <button
                      onClick={() => onOpenDocumentAnalyzer('P-102945')}
                      className="text-teal-400 hover:text-teal-300 flex items-center gap-1 font-semibold"
                    >
                      <span>Inspect in Prescription Record</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: DEPARTMENT CENSUS & BEDS */}
        {activeTab === 'department' && (
          <div className="space-y-4">
            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-400" />
                <span>Department Operational Census: {department.name}</span>
              </h2>
              <p className="text-xs text-slate-400">
                Live bed occupancy, staffing ratios, and telemetry unit telemetry transfer queue
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400">Bed Occupancy</span>
                <div className="text-2xl font-bold text-white mt-1">
                  {department.occupiedBeds} / {department.totalBeds}
                </div>
                <span className="text-[10px] text-blue-400 block mt-1">4 Beds Available for Stat Admission</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400">Attending Physicians</span>
                <div className="text-2xl font-bold text-teal-400 mt-1">
                  {department.attendingPhysicians} Active
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">Dr. Reed (Cardiology Team Lead)</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400">Nursing Staff On Duty</span>
                <div className="text-2xl font-bold text-emerald-400 mt-1">
                  {department.nursesOnDuty} Nurses
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">Patient-to-Nurse Ratio: 2:1 (ICU/Tele)</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400">Clinical Pharmacists</span>
                <div className="text-2xl font-bold text-purple-400 mt-1">
                  {department.pharmacistsOnDuty} On Duty
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">Priya Patel, PharmD (Telemetry)</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Lab Clarification Action Modal */}
      {clarificationModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl p-6 text-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-sm">Physician Clinical Clarification & Order</h3>
                <span className="text-amber-400 text-[11px] font-mono">
                  {clarificationModalItem.testName} ({clarificationModalItem.value} {clarificationModalItem.unit})
                </span>
              </div>
              <button
                onClick={() => setClarificationModalItem(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Attending Physician Clarification Order:
              </label>
              <textarea
                rows={3}
                value={clarificationNote}
                onChange={(e) => setClarificationNote(e.target.value)}
                className="w-full bg-slate-950 text-slate-100 rounded-xl p-3 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500 font-sans"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setClarificationModalItem(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={() => handleClarifyLab(clarificationModalItem.id, 'Physician Order Signed')}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
              >
                Sign & Submit Clarification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
