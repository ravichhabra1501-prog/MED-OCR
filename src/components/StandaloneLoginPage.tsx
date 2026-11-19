import React, { useState } from 'react';
import {
  Stethoscope,
  User,
  HeartPulse,
  ShieldCheck,
  ArrowRight,
  Hospital,
  Activity,
  FileText,
  Lock,
  Calendar,
  CheckCircle2,
  ChevronRight,
  TestTube2,
  Building2,
  Pill,
} from 'lucide-react';
import { Patient, UserProfile } from '../types/clinical';
import { MOCK_PATIENTS, MOCK_USERS } from '../data/mockClinicalData';
import { DOCTOR_PANEL_PATIENTS } from '../data/doctorPanelSeed';

const LOGIN_PATIENTS = [...MOCK_PATIENTS, ...DOCTOR_PANEL_PATIENTS]
  .filter((patient, index, patients) => patients.findIndex((item) => item.id === patient.id) === index)
  .sort(() => Math.random() - 0.5)
  .slice(0, 5);

interface StandaloneLoginPageProps {
  onLoginAsCitizen: (patient: Patient, userProfile: UserProfile) => void;
  onLoginAsDoctor: (doctorUser: UserProfile) => void;
}

export const StandaloneLoginPage: React.FC<StandaloneLoginPageProps> = ({
  onLoginAsCitizen,
  onLoginAsDoctor,
}) => {
  const [selectedRole, setSelectedRole] = useState<'citizen' | 'doctor'>('citizen');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(LOGIN_PATIENTS[0]?.id || 'P-102945');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('USR-DOC-101');

  const doctorUsers = MOCK_USERS.filter((u) => ['DOCTOR', 'RADIOLOGIST', 'PHARMACIST'].includes(u.role));
  const patientUser = MOCK_USERS.find((u) => u.role === 'PATIENT') || MOCK_USERS[8];

  const handleCitizenLogin = () => {
    const pat = MOCK_PATIENTS.find((p) => p.id === selectedPatientId) || MOCK_PATIENTS[0];
    onLoginAsCitizen(pat, patientUser);
  };

  const handleDoctorLogin = () => {
    const doc = MOCK_USERS.find((u) => u.id === selectedDoctorId) || MOCK_USERS[0];
    onLoginAsDoctor(doc);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-teal-500 selection:text-slate-950 font-sans">
      {/* Top Simple Header */}
      <header className="border-b border-slate-850 bg-slate-900/80 backdrop-blur-md px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-white tracking-tight">
                  Medical Document <span className="text-teal-400 font-mono text-xs px-1.5 py-0.5 rounded bg-teal-950 border border-teal-800">AI</span>
                </span>
                <span className="text-xs font-bold text-orange-400 bg-orange-950/80 px-2 py-0.5 rounded-full border border-orange-800/80 hidden sm:inline">
                  🇮🇳 Ayushman Bharat Digital Mission (ABDM)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-medium">NABH & DISHA / DPDPA 2023 Compliant</span>
          </div>
        </div>
      </header>

      {/* Main Login Hub Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 w-full flex-1 flex flex-col justify-center">
        {/* Title Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-teal-400 px-3 py-1 rounded-full bg-teal-950/80 border border-teal-800">
            National Health Authority (NHA) • Institutional Portal
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Select Your Access Portal
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Please choose whether you are logging in as a <strong className="text-white">Citizen / Patient</strong> via your Ayushman Bharat Health Account (ABHA), or as an authorized <strong className="text-white">Healthcare Professional (HPR)</strong> to enter the clinical workstation.
          </p>
        </div>

        {/* 2 Primary Selection Cards: Citizen / Patient Portal vs Doctor Workstation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {/* OPTION 1: CITIZEN / PATIENT PORTAL */}
          <div
            onClick={() => setSelectedRole('citizen')}
            className={`rounded-3xl p-6 sm:p-8 border-2 transition-all cursor-pointer flex flex-col justify-between shadow-2xl relative overflow-hidden ${
              selectedRole === 'citizen'
                ? 'bg-slate-900 border-teal-500 ring-4 ring-teal-500/20'
                : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
            }`}
          >
            {/* Top Badge */}
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-teal-600/20 border-2 border-teal-500/40 flex items-center justify-center text-teal-400 shadow-md">
                <User className="w-7 h-7" />
              </div>
              <span
                className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border transition-colors ${
                  selectedRole === 'citizen'
                    ? 'bg-teal-950 text-teal-300 border-teal-600'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                ABHA Citizen Access
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span>Citizen / Patient Portal</span>
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Log in with your Ayushman Bharat Health Account (ABHA) to review personal health records, discharge summaries from AIIMS / Apollo network, NABL lab reports, and medication timelines.
              </p>

              {/* Feature Checklist */}
              <div className="space-y-2 py-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>Verified 14-Digit ABHA Health Account Integration</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>Clinical Diagnoses with Medical Anatomy & CT Imaging</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>Hospital Discharge Summaries & NABL Diagnostic Reports</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>Visual Medication Timeline & Refill Reminders</span>
                </div>
              </div>

              {/* Patient Identity Selector */}
              <div className="pt-3 border-t border-slate-800">
                <label className="block text-[11px] font-semibold text-slate-400 mb-2">
                  Select Demo Citizen Identity (ABHA Verified):
                </label>
                <div className="space-y-1.5">
                  {LOGIN_PATIENTS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRole('citizen');
                        setSelectedPatientId(p.id);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition-colors ${
                        selectedPatientId === p.id && selectedRole === 'citizen'
                          ? 'bg-teal-950/70 border-teal-500 text-teal-100 ring-1 ring-teal-500/40'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-850'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center font-bold text-teal-400 text-[10px]">
                          {p.name.charAt(0)}
                        </div>
                        <div>
                          <strong className="text-white text-xs">{p.name}</strong>
                          <span className="text-[10px] text-teal-400 font-mono ml-2">
                            {p.abhaAddress || p.mrn}
                          </span>
                          <span className="text-[10px] text-slate-400 ml-1.5">• {p.city || 'India'}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Login Action Button */}
            <div className="pt-6 mt-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedRole('citizen');
                  handleCitizenLogin();
                }}
                className="w-full py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm transition-all shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2 group"
              >
                <span>Enter Citizen / Patient Portal</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* OPTION 2: DOCTOR WORKSTATION */}
          <div
            onClick={() => setSelectedRole('doctor')}
            className={`rounded-3xl p-6 sm:p-8 border-2 transition-all cursor-pointer flex flex-col justify-between shadow-2xl relative overflow-hidden ${
              selectedRole === 'doctor'
                ? 'bg-slate-900 border-teal-500 ring-4 ring-teal-500/20'
                : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
            }`}
          >
            {/* Top Badge */}
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border-2 border-blue-500/40 flex items-center justify-center text-blue-400 shadow-md">
                <Stethoscope className="w-7 h-7" />
              </div>
              <span
                className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border transition-colors ${
                  selectedRole === 'doctor'
                    ? 'bg-blue-950 text-blue-300 border-blue-600'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                Medical Staff Access
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span>Doctor Workstation</span>
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Log in as an attending physician to track today's patient attendance, department bed census, review pending laboratory report clarifications, and manage inpatient/outpatient medications.
              </p>

              {/* Feature Checklist */}
              <div className="space-y-2 py-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>Check How Many Patients Today Attended (18/24)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>Department Bed Census & Telemetry Unit Monitoring</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>Laboratory Clarification & Critical Value Sign-Off</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>Reconciled Medicines & Today's Appointment Queue</span>
                </div>
              </div>

              {/* Physician Identity Selector */}
              <div className="pt-3 border-t border-slate-800">
                <label className="block text-[11px] font-semibold text-slate-400 mb-2">
                  Select Physician Identity:
                </label>
                <div className="space-y-1.5">
                  {doctorUsers.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRole('doctor');
                        setSelectedDoctorId(d.id);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition-colors ${
                        selectedDoctorId === d.id && selectedRole === 'doctor'
                          ? 'bg-blue-950/70 border-blue-500 text-blue-100 ring-1 ring-blue-500/40'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-850'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={d.avatar}
                          alt={d.name}
                          className="w-6 h-6 rounded-full object-cover border border-slate-700"
                        />
                        <div>
                          <strong className="text-white text-xs">{d.name}</strong>
                          <span className="text-[10px] text-slate-400 block">{d.title.split(',')[0]}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Login Action Button */}
            <div className="pt-6 mt-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedRole('doctor');
                  handleDoctorLogin();
                }}
                className="w-full py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm transition-all shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2 group"
              >
                <span>Enter Doctor Workstation</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="border-t border-slate-850 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Medical Document AI Hospital Operating System • Version 3.4.2</span>
          <span>Role-Based Access Control • HL7 FHIR R4 Compliant • ISO 27799</span>
        </div>
      </footer>
    </div>
  );
};
