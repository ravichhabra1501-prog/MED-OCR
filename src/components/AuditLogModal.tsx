import React, { useState } from 'react';
import {
  X,
  History,
  Shield,
  Download,
  Filter,
  AlertTriangle,
  Search,
  CheckCircle2,
} from 'lucide-react';
import { AuditEvent } from '../types/clinical';

interface AuditLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: AuditEvent[];
}

export const AuditLogModal: React.FC<AuditLogModalProps> = ({
  isOpen,
  onClose,
  logs,
}) => {
  const [filterAction, setFilterAction] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  if (!isOpen) return null;

  const filteredLogs = logs.filter((l) => {
    if (filterAction !== 'all' && l.action !== filterAction) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        l.userName.toLowerCase().includes(term) ||
        l.details.toLowerCase().includes(term) ||
        (l.patientId && l.patientId.toLowerCase().includes(term)) ||
        (l.documentId && l.documentId.toLowerCase().includes(term))
      );
    }
    return true;
  });

  const handleExportCSV = () => {
    const headers = ['Event ID', 'Timestamp', 'User ID', 'User Name', 'Role', 'Action', 'Target Doc', 'Patient', 'Details', 'Client IP'];
    const rows = filteredLogs.map((l) => [
      l.id,
      l.timestamp,
      l.userId,
      l.userName,
      l.userRole,
      l.action,
      l.documentId || '',
      l.patientId || '',
      `"${l.details.replace(/"/g, '""')}"`,
      l.clientIp,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `medidoc-audit-log-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-600/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>Tamper-Evident DPDP Act &amp; ABDM Clinical Audit Trail</span>
                <span className="font-mono text-teal-400 text-xs px-2 py-0.5 rounded bg-teal-950 border border-teal-800">
                  {filteredLogs.length} Events Logged
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Immutable audit chain • Role-based action attribution • Security &amp; break-glass emergency logging
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="px-6 py-3 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search user, action, patient ID, document ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 text-slate-200 rounded-lg px-3 py-1.5 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="bg-slate-900 text-slate-200 rounded-lg px-2.5 py-1.5 border border-slate-700 text-xs focus:ring-1 focus:ring-teal-500"
            >
              <option value="all">All Audit Actions</option>
              <option value="BREAK_GLASS_ACCESS">Break-Glass Emergencies</option>
              <option value="HUMAN_REVIEW_APPROVE">Human Review Approvals</option>
              <option value="HUMAN_REVIEW_MODIFY">Human Review Modifications</option>
              <option value="DOCUMENT_UPLOAD">Document Ingestions</option>
              <option value="ENTITY_EXTRACTION">AI Entity Extractions</option>
              <option value="SEMANTIC_SEARCH">RAG Clinical Inquiries</option>
            </select>
          </div>
        </div>

        {/* Table Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="border border-slate-800 rounded-xl overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-800/90 text-slate-300 font-semibold border-b border-slate-700">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Actor & Role</th>
                  <th className="p-3">Action Type</th>
                  <th className="p-3">Target Scope</th>
                  <th className="p-3">Event Detail & Provenance</th>
                  <th className="p-3">Client IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredLogs.map((log) => {
                  const isBreakGlass = log.action === 'BREAK_GLASS_ACCESS' || log.isBreakGlass;

                  return (
                    <tr
                      key={log.id}
                      className={`hover:bg-slate-850 transition-colors ${
                        isBreakGlass ? 'bg-red-950/20' : ''
                      }`}
                    >
                      <td className="p-3 font-mono text-slate-400 whitespace-nowrap text-[11px]">
                        {log.timestamp.replace('T', ' ').substring(0, 19)}
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-200">{log.userName}</div>
                        <div className="text-[10px] text-teal-400 font-mono">
                          {log.userRole} • {log.userId}
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isBreakGlass
                              ? 'bg-red-600 text-white animate-pulse'
                              : log.action.includes('HUMAN_REVIEW')
                              ? 'bg-amber-950 text-amber-300 border border-amber-800'
                              : log.action === 'ENTITY_EXTRACTION'
                              ? 'bg-blue-950 text-blue-300 border border-blue-800'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {log.action.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                        <div>{log.patientId || 'N/A'}</div>
                        <div className="text-[10px] text-slate-500">{log.documentId || ''}</div>
                      </td>
                      <td className="p-3 text-slate-300 leading-relaxed text-[11px]">
                        {log.details}
                        {log.modelVersion && (
                          <div className="text-[10px] text-cyan-400 font-mono mt-0.5">
                            Model: {log.modelVersion}
                          </div>
                        )}
                      </td>
                      <td className="p-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {log.clientIp}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-850 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2 text-[11px]">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>Cryptographically sealed record storage in accordance with DPDP Act 2023 &amp; ABDM Health Data Governance Policy</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors"
          >
            Close Audit Log
          </button>
        </div>
      </div>
    </div>
  );
};
