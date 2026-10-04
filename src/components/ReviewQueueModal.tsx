import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Edit3,
  ThumbsUp,
  ThumbsDown,
  Clock,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { MedicalDocument, ReviewTask, UserRole } from '../types/clinical';

interface ReviewQueueModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: ReviewTask[];
  onApproveTask: (taskId: string, reviewReason: string) => void;
  onModifyTask: (taskId: string, updatedValue: string, reviewReason: string) => void;
  onRejectTask: (taskId: string, rejectionReason: string) => void;
  userRole: UserRole;
}

export const ReviewQueueModal: React.FC<ReviewQueueModalProps> = ({
  isOpen,
  onClose,
  tasks,
  onApproveTask,
  onModifyTask,
  onRejectTask,
  userRole,
}) => {
  const [selectedTask, setSelectedTask] = useState<ReviewTask | null>(tasks[0] || null);
  const [editValue, setEditValue] = useState<string>('');
  const [reasonInput, setReasonInput] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSelect = (t: ReviewTask) => {
    setSelectedTask(t);
    setEditValue(t.proposedCorrection || t.currentValue);
    setReasonInput('');
    setIsEditing(false);
  };

  const handleApprove = () => {
    if (!selectedTask) return;
    onApproveTask(selectedTask.id, reasonInput || 'Clinical verification confirmed by reviewer.');
  };

  const handleSaveModification = () => {
    if (!selectedTask) return;
    onModifyTask(selectedTask.id, editValue, reasonInput || 'Corrected dosage/value based on source clinical note.');
    setIsEditing(false);
  };

  const handleReject = () => {
    if (!selectedTask) return;
    onRejectTask(selectedTask.id, reasonInput || 'Rejected false positive extraction.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-600/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>Human-in-the-Loop Clinical Review & Verification Queue</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950">
                  {tasks.filter((t) => t.status === 'pending').length} Pending Tasks
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Mandatory sign-off for low-confidence OCR, high-risk medications, and critical lab values
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Split */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-800">
          {/* Task List Column */}
          <div className="overflow-y-auto p-3 space-y-2 bg-slate-950/50">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2 py-1">
              Active Queue Items
            </div>
            {tasks.map((task) => {
              const isSelected = selectedTask?.id === task.id;
              return (
                <button
                  key={task.id}
                  onClick={() => handleSelect(task)}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                    isSelected
                      ? 'bg-amber-950/60 border-amber-500 text-amber-100 ring-1 ring-amber-500/30'
                      : task.status === 'approved'
                      ? 'bg-emerald-950/20 border-emerald-800/40 text-slate-400'
                      : 'bg-slate-850 border-slate-700/80 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-mono text-[10px] text-slate-400">{task.id}</span>
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded ${
                        task.urgency === 'high'
                          ? 'bg-red-950 text-red-400 border border-red-800'
                          : 'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}
                    >
                      {task.urgency} urgency
                    </span>
                  </div>
                  <div className="font-semibold text-slate-100 mb-1">{task.title}</div>
                  <div className="text-[11px] text-slate-400 truncate">{task.reason}</div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 pt-1 border-t border-slate-800">
                    <span className="capitalize">{task.assignedRole} review</span>
                    <span className="font-mono">{task.status}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Verification Detail Workspace Column */}
          <div className="md:col-span-2 overflow-y-auto p-6 space-y-5 bg-slate-900">
            {selectedTask ? (
              <div className="space-y-5">
                {/* Task Header */}
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-teal-400 border border-slate-700">
                        {selectedTask.documentId}
                      </span>
                      <span className="text-xs font-semibold text-amber-400 capitalize">
                        {selectedTask.entityType.replace('_', ' ')} Review
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-100">{selectedTask.title}</h3>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      selectedTask.status === 'approved'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : 'bg-amber-950 text-amber-400 border border-amber-800 animate-pulse'
                    }`}
                  >
                    {selectedTask.status}
                  </span>
                </div>

                {/* Clinical Justification / Alert Reason */}
                <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-800/40 text-xs">
                  <div className="font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    <span>Review Reason & Safety Rule</span>
                  </div>
                  <p className="text-amber-200/90 leading-relaxed">{selectedTask.reason}</p>
                </div>

                {/* Side-by-Side Comparison */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-400 font-medium block mb-1">
                      Raw OCR Extracted Value:
                    </span>
                    <div className="font-mono text-slate-200 text-sm p-2 rounded bg-slate-900 border border-slate-800 min-h-[50px] flex items-center">
                      {selectedTask.currentValue}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-2 block">
                      Source: Scanned document snippet
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950 border border-teal-500/30">
                    <span className="text-teal-400 font-medium block mb-1">
                      Target Clinical Representation:
                    </span>
                    {isEditing ? (
                      <textarea
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="w-full font-mono text-teal-200 text-sm p-2 rounded bg-slate-900 border border-teal-500/50 min-h-[50px] focus:outline-none focus:ring-1 focus:ring-teal-400"
                        rows={2}
                      />
                    ) : (
                      <div className="font-mono text-teal-300 text-sm p-2 rounded bg-slate-900 border border-slate-800 min-h-[50px] flex items-center justify-between">
                        <span>{selectedTask.proposedCorrection || selectedTask.currentValue}</span>
                        <button
                          onClick={() => {
                            setIsEditing(true);
                            setEditValue(selectedTask.proposedCorrection || selectedTask.currentValue);
                          }}
                          className="p-1 text-slate-400 hover:text-teal-300"
                          title="Edit this value"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    <span className="text-[10px] text-teal-400/80 mt-2 block">
                      Normalized code & dosage ready for EHR sync
                    </span>
                  </div>
                </div>

                {/* Audit Rationale Note Box */}
                <div className="space-y-1.5 text-xs">
                  <label className="text-slate-300 font-medium">
                    Reviewer Rationale & Audit Trail Note:
                  </label>
                  <input
                    type="text"
                    placeholder="Enter clinical reason (e.g. 'Verified with attending physician order sheet')..."
                    value={reasonInput}
                    onChange={(e) => setReasonInput(e.target.value)}
                    className="w-full bg-slate-950 text-slate-200 text-xs rounded-xl px-3.5 py-2.5 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-800">
                  {isEditing ? (
                    <button
                      onClick={handleSaveModification}
                      className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Save & Apply Modification</span>
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={handleReject}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-red-950/60 text-red-400 border border-red-800/40 text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                        <span>Reject Extraction</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsEditing(true);
                          setEditValue(selectedTask.proposedCorrection || selectedTask.currentValue);
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Modify Value</span>
                      </button>
                      <button
                        onClick={handleApprove}
                        className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>Approve & Write Back to Record</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                Select a review task from the queue to verify
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
