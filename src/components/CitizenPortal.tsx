import React, { useState } from 'react';
import {
  Heart,
  FileText,
  Pill,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Download,
  Activity,
  Stethoscope,
  Sparkles,
  ArrowRight,
  Info,
  Clock,
  MapPin,
  HelpCircle,
  ChevronRight,
  Search,
  ShieldCheck,
  TrendingUp,
  LayoutGrid,
  MessageCircle,
} from 'lucide-react';
import {
  Appointment,
  DiagnosisWithImage,
  MedicalDocument,
  Patient,
  PatientMedicine,
  ChatMessage,
  UserProfile,
} from '../types/clinical';
import {
  MOCK_CITIZEN_DIAGNOSES,
  MOCK_CITIZEN_MEDICINES,
  MOCK_APPOINTMENTS_TODAY,
} from '../data/mockClinicalData';
import { MedicationTimeline } from './MedicationTimeline';
import { ChatPanel } from './ChatPanel';

interface CitizenPortalProps {
  patient: Patient;
  documents: MedicalDocument[];
  onOpenDocument: (documentId: string) => void;
  onOpenSearch: () => void;
  currentUser: UserProfile;
  messages: ChatMessage[];
  onSendMessage: (body: string) => void;
}

export const CitizenPortal: React.FC<CitizenPortalProps> = ({
  patient,
  documents,
  onOpenDocument,
  onOpenSearch,
  currentUser,
  messages,
  onSendMessage,
}) => {
  const appointmentStorageKey = `medidoc-appointments-${patient.id}`;
  const [activeTab, setActiveTab] = useState<'overview' | 'diagnoses' | 'reports' | 'medicines' | 'appointments' | 'messages'>('overview');
  const [medicineViewMode, setMedicineViewMode] = useState<'timeline' | 'grid'>('timeline');
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<DiagnosisWithImage | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const savedAppointments = localStorage.getItem(appointmentStorageKey);
    if (savedAppointments) {
      try {
        return JSON.parse(savedAppointments) as Appointment[];
      } catch {
        localStorage.removeItem(appointmentStorageKey);
      }
    }
    return MOCK_APPOINTMENTS_TODAY.filter((appointment) => appointment.patientId === patient.id);
  });
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [appointmentReason, setAppointmentReason] = useState('Follow-up consultation');
  const [bookingMessage, setBookingMessage] = useState<string | null>(null);

  // Retrieve patient diagnoses, medicines, and appointments
  const diagnoses = MOCK_CITIZEN_DIAGNOSES[patient.id] || MOCK_CITIZEN_DIAGNOSES['P-102945'] || [];
  const medicines = MOCK_CITIZEN_MEDICINES[patient.id] || MOCK_CITIZEN_MEDICINES['P-102945'] || [];

  const handleScheduleAppointment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!appointmentDate || !appointmentTime) return;

    const appointment: Appointment = {
      id: `APT-${Date.now()}`,
      patientId: patient.id,
      patientName: patient.name,
      mrn: patient.mrn,
      time: appointmentTime,
      date: appointmentDate,
      department: 'Outpatient Consultation Desk',
      doctorName: patient.primaryPhysician,
      doctorRole: 'Primary Physician',
      status: 'scheduled',
      type: 'Consultation',
      chiefComplaint: appointmentReason.trim() || 'Follow-up consultation',
      roomNumber: 'To be confirmed',
    };

    setAppointments((current) => {
      const updatedAppointments = [...current, appointment].sort((left, right) =>
        `${left.date}T${left.time}`.localeCompare(`${right.date}T${right.time}`)
      );
      localStorage.setItem(appointmentStorageKey, JSON.stringify(updatedAppointments));
      return updatedAppointments;
    });
    setAppointmentDate('');
    setAppointmentTime('');
    setAppointmentReason('Follow-up consultation');
    setBookingMessage('Appointment scheduled successfully.');
  };

  // Default selected diagnosis for modal/inspector
  const currentSelectedDiag = selectedDiagnosis || diagnoses[0];

  return (
    <div className="flex-1 bg-slate-950 text-slate-100 flex flex-col overflow-y-auto">
      {/* Patient Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-teal-950 via-slate-900 to-slate-900 border-b border-teal-900/60 px-4 sm:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-teal-600/30 border-2 border-teal-500/50 flex items-center justify-center text-teal-300 font-bold text-xl shadow-lg shadow-teal-500/10">
              {patient.name.charAt(0)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-900 text-teal-300 border border-teal-700">
                  Verified Citizen Health Portal
                </span>
                <span className="text-xs text-orange-300 bg-orange-950/80 px-2 py-0.5 rounded-full border border-orange-800 font-semibold flex items-center gap-1">
                  🇮🇳 ABHA: {patient.abhaId || '91-4821-3901-8842'}
                </span>
                {patient.abhaAddress && (
                  <span className="text-xs text-emerald-300 font-mono bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                    {patient.abhaAddress}
                  </span>
                )}
                <span className="text-xs text-slate-400 font-mono">MRN: {patient.mrn}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white mt-1">
                Welcome back, {patient.name}
              </h1>
              <p className="text-xs text-slate-300 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>Primary Physician: <strong className="text-teal-300">{patient.primaryPhysician}</strong></span>
                <span>•</span>
                <span>City: <strong className="text-slate-200">{patient.city || 'New Delhi, India'}</strong></span>
                <span>•</span>
                <span>Coverage: <strong className="text-amber-300">{patient.insuranceScheme || 'PM-JAY Ayushman Bharat / Cashless TPA'}</strong></span>
              </p>
              <div className="mt-2 text-[11px] text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1 bg-slate-900/60 px-2.5 py-1 rounded-lg border border-slate-800">
                <span className="text-rose-400 font-bold">🚨 24x7 Emergency Helplines:</span>
                <span>Ambulance: <strong className="text-white">108</strong></span>
                <span>Emergency: <strong className="text-white">112</strong></span>
                <span>ABDM Helpline: <strong className="text-teal-300">14477</strong></span>
                <span>Senior Citizen / Ayushman: <strong className="text-amber-300">14555</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenSearch}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all shadow-md shadow-teal-600/20"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask AI About My Health Reports</span>
            </button>
          </div>
        </div>

        {/* Quick Health Summary Ribbon */}
        <div className="max-w-7xl mx-auto mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
            <span className="text-slate-400 text-[11px] block">Active Conditions</span>
            <span className="text-base font-bold text-white">{diagnoses.length} Diagnoses</span>
            <span className="text-[10px] text-teal-400 block mt-0.5">With Clinical Visuals</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
            <span className="text-slate-400 text-[11px] block">Prescriptions</span>
            <span className="text-base font-bold text-emerald-400">{medicines.length} Daily Medicines</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Reconciled Schedule</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
            <span className="text-slate-400 text-[11px] block">Medical Documents</span>
            <span className="text-base font-bold text-cyan-400">{documents.length} Hospital Records</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">OCR Verified</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
            <span className="text-slate-400 text-[11px] block">Appointments</span>
            <span className="text-base font-bold text-amber-400">{appointments.length} Scheduled</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Details available in Appointments</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto scrollbar-none py-2 text-xs">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-all ${
              activeTab === 'overview'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            My Health Overview
          </button>
          <button
            onClick={() => setActiveTab('diagnoses')}
            className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'diagnoses'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>My Diagnoses & Medical Images</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950 text-[10px]">{diagnoses.length}</span>
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'reports'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>My Medical Reports</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950 text-[10px]">{documents.length}</span>
          </button>
          <button
            onClick={() => setActiveTab('medicines')}
            className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'medicines'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Pill className="w-3.5 h-3.5" />
            <span>Medication Timeline & Rx</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950 text-[10px]">{medicines.length}</span>
          </button>
          <button
            onClick={() => setActiveTab('appointments')}
            className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'appointments'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Appointments</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950 text-[10px]">{appointments.length}</span>
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'messages'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Messages</span>
            {messages.length > 0 && <span className="px-1.5 py-0.2 rounded-full bg-slate-950 text-[10px]">{messages.length}</span>}
          </button>
        </div>
      </div>

      {/* Main Portal Body */}
      <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-8 flex-1 w-full">
        {/* SECTION 1: DIAGNOSES WITH IMAGES */}
        {(activeTab === 'overview' || activeTab === 'diagnoses') && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-teal-400" />
                  <span>Your Clinical Diagnoses & Medical Visuals</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Educational imaging, plain-language explanations, and recovery care guides approved by your doctor
                </p>
              </div>
            </div>

            {/* Diagnoses Visual Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {diagnoses.map((diag) => (
                <div
                  key={diag.id}
                  className="bg-slate-900 border border-slate-800 hover:border-teal-500/50 rounded-2xl overflow-hidden shadow-xl flex flex-col transition-all group"
                >
                  {/* Medical Visual Image */}
                  <div className="relative h-48 w-full bg-slate-950 overflow-hidden">
                    <img
                      src={diag.imageUrl}
                      alt={diag.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-900/90 text-teal-300 border border-teal-700/60 font-semibold backdrop-blur-sm">
                      ICD-10: {diag.icd10}
                    </span>
                    <span
                      className={`absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        diag.status === 'recovering'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                          : diag.status === 'monitored'
                          ? 'bg-amber-950 text-amber-300 border border-amber-700'
                          : 'bg-blue-950 text-blue-300 border border-blue-700'
                      }`}
                    >
                      {diag.status}
                    </span>
                  </div>

                  {/* Diagnosis Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-teal-300 transition-colors">
                        {diag.title}
                      </h3>
                      <p className="text-[11px] text-teal-400/90 font-sans mt-0.5 italic">
                        {diag.imageCaption}
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed mt-2.5">
                        {diag.plainLanguage}
                      </p>
                    </div>

                    {/* Care Recommendations */}
                    <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs space-y-1.5">
                      <span className="font-bold text-teal-300 text-[11px] block uppercase tracking-wider">
                        Doctor Care Recommendations:
                      </span>
                      <ul className="space-y-1 text-slate-300 text-[11px]">
                        {diag.keyRecommendations.slice(0, 2).map((rec: string, i: number) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Warning Symptoms */}
                    <div className="p-3 rounded-xl bg-red-950/20 border border-red-900/40 text-[11px] text-red-200">
                      <strong className="text-red-300 block mb-0.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                        When to contact care team immediately:
                      </strong>
                      <span>{diag.symptomsToWatch[0]}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 2: MY MEDICAL REPORTS & HOSPITAL DOCUMENTS */}
        {(activeTab === 'overview' || activeTab === 'reports') && (
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-cyan-400" />
                  <span>My Hospital Reports & Scans</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Access official hospital records, discharge summaries, laboratory chemistry panels, and CT radiology scans
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg flex flex-col justify-between text-xs space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-teal-400 text-[11px] px-2 py-0.5 rounded bg-teal-950 border border-teal-800">
                          {doc.id}
                        </span>
                        <span className="text-[10px] text-cyan-300 font-mono bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800 flex items-center gap-1">
                          <FileText className="w-2.5 h-2.5" />
                          <span>Clinical PDF</span>
                        </span>
                      </div>
                      <span className="text-slate-400 text-[11px]">
                        {doc.uploadedAt.split('T')[0]}
                      </span>
                    </div>

                    <h3 className="font-bold text-white text-sm leading-snug">
                      {doc.title}
                    </h3>
                    <div className="text-slate-400 text-[11px] mt-1 flex items-center gap-1.5">
                      <Building className="w-3 h-3 text-slate-500" />
                      <span>{doc.department}</span>
                    </div>

                    {/* Report Plain-Language Extract */}
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 mt-3 text-slate-300 text-[11px] leading-relaxed">
                      {doc.summaries?.patientFriendlyText?.slice(0, 160) || doc.summaries?.oneParagraph?.slice(0, 160)}...
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Doctor Verified</span>
                    </span>

                    <button
                      onClick={() => onOpenDocument(doc.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-600/20 hover:bg-teal-600 text-teal-300 hover:text-white border border-teal-500/40 text-xs font-semibold transition-all"
                    >
                      <span>View Full Report</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 3: MY PRESCRIBED MEDICINES */}
        {(activeTab === 'overview' || activeTab === 'medicines') && (
          <div className="space-y-4 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Pill className="w-5 h-5 text-emerald-400" />
                  <span>My Prescriptions & Medication Timeline</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Comprehensive history of active therapies, start dates, dosage statuses, and daily schedules
                </p>
              </div>

              {/* View Switcher: Visual Timeline vs Grid Cards */}
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 self-start sm:self-auto text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setMedicineViewMode('timeline')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                    medicineViewMode === 'timeline'
                      ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Visual Timeline</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMedicineViewMode('grid')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                    medicineViewMode === 'grid'
                      ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Daily Schedule Cards</span>
                </button>
              </div>
            </div>

            {/* View 1: Visual Medication Timeline */}
            {medicineViewMode === 'timeline' ? (
              <MedicationTimeline medicines={medicines} patientName={patient.name} />
            ) : (
              /* View 2: Schedule Grid Cards */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {medicines.map((med) => (
                  <div
                    key={med.id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between text-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm">{med.name}</span>
                          <span className="text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                            {med.dose}
                          </span>
                        </div>
                        <div className="text-slate-400 text-[11px] mt-0.5">{med.genericName}</div>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          med.refillStatus === 'Active'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : 'bg-amber-950 text-amber-300 border border-amber-800'
                        }`}
                      >
                        {med.refillStatus} ({med.refillsLeft} refills)
                      </span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5 text-[11px]">
                      <div className="flex items-center gap-2 text-slate-300">
                        <Clock className="w-3.5 h-3.5 text-teal-400" />
                        <span><strong>Schedule:</strong> {med.schedule}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-300">
                        <Heart className="w-3.5 h-3.5 text-rose-400" />
                        <span><strong>Purpose:</strong> {med.indication}</span>
                      </div>
                      {med.startDate && (
                        <div className="flex items-center gap-2 text-slate-400">
                          <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                          <span><strong>Therapy Started:</strong> {med.startDate} ({med.duration || 'Active'})</span>
                        </div>
                      )}
                    </div>

                    <p className="text-slate-300 text-[11px] italic bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                      💡 "{med.instructions}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SECTION 4: APPOINTMENTS */}
        {activeTab === 'messages' && (
          <div className="space-y-4 pt-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-cyan-400" />
                <span>Messages with your care team</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">Send non-emergency questions and care updates to your doctor.</p>
            </div>
            <ChatPanel patient={patient} currentUser={currentUser} messages={messages} onSendMessage={onSendMessage} />
            <p className="text-[11px] text-amber-300 bg-amber-950/30 border border-amber-900/50 rounded-xl px-3 py-2">For emergencies, call 108 or 112. This chat is not monitored for urgent symptoms.</p>
          </div>
        )}

        {/* SECTION 5: APPOINTMENTS */}
        {activeTab === 'appointments' && (
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-amber-400" />
                  <span>My Hospital Appointments</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Scheduled clinic rounds and follow-up consultations
                </p>
              </div>
            </div>

            <form onSubmit={handleScheduleAppointment} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-white">Schedule an appointment</h3>
                <p className="text-xs text-slate-400">Choose a date and time for your next consultation.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="text-xs text-slate-300">
                  Date
                  <input
                    required
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={appointmentDate}
                    onChange={(event) => setAppointmentDate(event.target.value)}
                    onClick={(event) => event.currentTarget.showPicker?.()}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
                <label className="text-xs text-slate-300">
                  Time
                  <input
                    required
                    type="time"
                    value={appointmentTime}
                    onChange={(event) => setAppointmentTime(event.target.value)}
                    onClick={(event) => event.currentTarget.showPicker?.()}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
                <label className="text-xs text-slate-300">
                  Reason
                  <input
                    value={appointmentReason}
                    onChange={(event) => setAppointmentReason(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-emerald-300" role="status">{bookingMessage}</span>
                <button type="submit" className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-500">
                  Schedule Appointment
                </button>
              </div>
            </form>

            <div className="space-y-3">
              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-amber-300 text-sm">{apt.date} at {apt.time}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                        {apt.type}
                      </span>
                    </div>
                    <div className="font-semibold text-white">{apt.department} • {apt.roomNumber}</div>
                    <div className="text-slate-400 text-[11px]">Provider: {apt.doctorName} ({apt.doctorRole})</div>
                    <div className="text-slate-300 text-[11px] mt-1">
                      Reason: <span className="italic">{apt.chiefComplaint}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-950 text-emerald-300 border border-emerald-800">
                      Status: {apt.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function Building(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
      <path d="M9 22v-4h6v4" />
      <path d="M8 6h.01" />
      <path d="M16 6h.01" />
      <path d="M8 10h.01" />
      <path d="M16 10h.01" />
      <path d="M8 14h.01" />
      <path d="M16 14h.01" />
    </svg>
  );
}
