import React, { useState } from 'react';
import {
  User,
  Stethoscope,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Lock,
  Hospital,
  HeartPulse,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { Patient, UserProfile } from '../types/clinical';
import { MOCK_PATIENTS, MOCK_USERS } from '../data/mockClinicalData';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginAsCitizen: (patient: Patient, userProfile: UserProfile) => void;
  onLoginAsDoctor: (doctorUser: UserProfile) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginAsCitizen,
  onLoginAsDoctor,
}) => {
  const [loginMode, setLoginMode] = useState<'citizen' | 'doctor'>('citizen');
  const [selectedPatientId, setSelectedPatientId] = useState<string>('P-102945');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('USR-DOC-101');

  if (!isOpen) return null;

  const doctorUsers = MOCK_USERS.filter((u) => ['DOCTOR', 'RADIOLOGIST', 'PHARMACIST'].includes(u.role));
  const patientUser = MOCK_USERS.find((u) => u.role === 'PATIENT') || MOCK_USERS[8];

  const handleCitizenSubmit = () => {
    const pat = MOCK_PATIENTS.find((p) => p.id === selectedPatientId) || MOCK_PATIENTS[0];
    onLoginAsCitizen(pat, patientUser);
    onClose();
  };

  const handleDoctorSubmit = () => {
    const doc = MOCK_USERS.find((u) => u.id === selectedDoctorId) || MOCK_USERS[0];
    onLoginAsDoctor(doc);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-950 via-slate-900 to-slate-900 p-6 border-b border-slate-800 text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-teal-600/30 border border-teal-500/50 flex items-center justify-center text-teal-300 shadow-lg shadow-teal-500/20 mb-3">
            <Hospital className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            MediDoc AI Portal Authentication
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Choose your login credential role to enter the hospital platform
          </p>

          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl mt-5 border border-slate-800 text-xs font-bold">
            <button
              onClick={() => setLoginMode('citizen')}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
                loginMode === 'citizen'
                  ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Citizen / Patient Portal</span>
            </button>

            <button
              onClick={() => setLoginMode('doctor')}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
                loginMode === 'doctor'
                  ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              <span>Doctor Workstation</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-5 flex-1">
          {loginMode === 'citizen' ? (
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-teal-950/40 border border-teal-800/50 text-teal-200 text-xs">
                <div className="font-bold flex items-center gap-1.5 mb-1">
                  <HeartPulse className="w-4 h-4 text-teal-400" />
                  <span>Citizen Patient Portal Access</span>
                </div>
                <span>
                  Log in as a citizen to review your personal medical reports, clinical diagnoses with educational images, daily medicine schedules, and appointment reminders.
                </span>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-2">
                  Select Patient Identity:
                </label>
                <div className="space-y-2">
                  {MOCK_PATIENTS.map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => setSelectedPatientId(pat.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                        selectedPatientId === pat.id
                          ? 'bg-teal-950/60 border-teal-500 text-teal-100 ring-2 ring-teal-500/20'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-teal-300">
                          {pat.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-white text-xs">{pat.name}</div>
                          <div className="text-[11px] text-slate-400">
                            {pat.mrn} • DOB: {pat.dob} • {pat.gender}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-blue-950/40 border border-blue-800/50 text-blue-200 text-xs">
                <div className="font-bold flex items-center gap-1.5 mb-1">
                  <Stethoscope className="w-4 h-4 text-blue-400" />
                  <span>Doctor & Clinical Staff Workstation</span>
                </div>
                <span>
                  Log in as a medical doctor to verify today's patient attendance, department telemetry census, pending lab clarifications, and daily medicine reconciliations.
                </span>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-2">
                  Select Physician Identity:
                </label>
                <div className="space-y-2">
                  {doctorUsers.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setSelectedDoctorId(doc.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                        selectedDoctorId === doc.id
                          ? 'bg-blue-950/60 border-blue-500 text-blue-100 ring-2 ring-blue-500/20'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={doc.avatar}
                          alt={doc.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-700"
                        />
                        <div>
                          <div className="font-bold text-white text-xs">{doc.name}</div>
                          <div className="text-[11px] text-slate-400">{doc.title}</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Encrypted Hospital SSO Session</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={loginMode === 'citizen' ? handleCitizenSubmit : handleDoctorSubmit}
              className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold transition-all shadow-md shadow-teal-600/20 flex items-center gap-2"
            >
              <span>Log In as {loginMode === 'citizen' ? 'Citizen' : 'Doctor'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
