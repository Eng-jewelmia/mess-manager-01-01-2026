
import React from 'react';
import { AuditLogEntry } from '../types';

interface AuditLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  auditLog: AuditLogEntry[];
}

export const AuditLogModal: React.FC<AuditLogModalProps> = ({ isOpen, onClose, auditLog }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-[350] flex justify-center items-center p-4 animate-fade-in-up">
      <div className="bg-white dark:bg-slate-800 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] border border-slate-200 dark:border-slate-700">
        {/* Header */}
        <div className="bg-slate-50 dark:bg-slate-900 p-4 flex justify-between items-center border-b border-slate-200 dark:border-slate-700 shrink-0">
            <div className="flex items-center gap-3">
                <div className="bg-indigo-100 dark:bg-indigo-900/30 p-2 rounded-lg text-indigo-600 dark:text-indigo-400">
                    <i className="fas fa-history text-xl"></i>
                </div>
                <div>
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white leading-tight">System Audit Log</h2>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Track all changes & events</p>
                </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 transition-colors">
                <i className="fas fa-times text-lg"></i>
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-white dark:bg-slate-800">
            {auditLog.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                    <i className="fas fa-clipboard-list text-4xl mb-3 opacity-20"></i>
                    <p className="text-sm font-medium">No activity recorded yet.</p>
                </div>
            ) : (
                <table className="w-full text-sm text-left border-collapse">
                    <thead className="bg-slate-100 dark:bg-slate-900 sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="p-3 font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider w-36">Time</th>
                            <th className="p-3 font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider w-28">User</th>
                            <th className="p-3 font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider w-40">Action</th>
                            <th className="p-3 font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider">Details</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {auditLog.map((log) => (
                            <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                <td className="p-3">
                                    <div className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
                                        {log.timestamp.split(',')[1]?.trim() || log.timestamp.split(' ')[1]}
                                    </div>
                                    <div className="text-[9px] text-slate-400">
                                        {log.timestamp.split(',')[0] || log.timestamp.split(' ')[0]}
                                    </div>
                                </td>
                                <td className="p-3">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wide border ${
                                        log.role === 'admin' 
                                            ? 'bg-red-50 text-red-600 border-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/30' 
                                            : log.role === 'chief'
                                                ? 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-900/30'
                                                : log.role === 'manager'
                                                    ? 'bg-cyan-50 text-cyan-600 border-cyan-100 dark:bg-cyan-900/20 dark:text-cyan-400 dark:border-cyan-900/30'
                                                    : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600'
                                    }`}>
                                        {log.user}
                                    </span>
                                </td>
                                <td className="p-3">
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{log.action}</span>
                                </td>
                                <td className="p-3">
                                    <span className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{log.details}</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
      </div>
    </div>
  );
};
