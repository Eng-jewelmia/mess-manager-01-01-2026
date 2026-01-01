import React, { useRef } from 'react';
import { FixedCosts } from '../types';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    fixedCosts: FixedCosts;
    onUpdateFixedCost: (key: keyof FixedCosts, value: number) => void;
    onExportData: () => void;
    onImportData: (file: File) => void;
    onResetMonth: () => void;
    isAdmin: boolean;
    onUpdateSystemImage: (type: 'adminPhoto' | 'adminSig' | 'chiefSig' | 'managerSig', file: File) => void;
    onOpenAuditLog: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
    isOpen, onClose, fixedCosts, onUpdateFixedCost, onExportData, onImportData, onResetMonth, isAdmin, onUpdateSystemImage, onOpenAuditLog 
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onImportData(e.target.files[0]);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[300] flex justify-center items-end md:items-center animate-fade-in-up">
            {/* Modal Container: Full height on mobile, rounded card on desktop */}
            <div className="bg-white dark:bg-slate-800 w-full md:max-w-4xl h-[95vh] md:h-auto md:max-h-[90vh] rounded-t-3xl md:rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all">
                
                {/* Header */}
                <div className="bg-slate-900 text-white p-5 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 p-2 rounded-lg">
                            <i className="fas fa-cogs text-xl"></i>
                        </div>
                        <div>
                            <h2 className="text-lg md:text-xl font-bold tracking-wide">Admin Control</h2>
                            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">System Config</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                        <i className="fas fa-times text-lg"></i>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-8 pb-20 md:pb-6 custom-scrollbar">
                    
                    {/* Fixed Costs Section */}
                    <section>
                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 border-b border-slate-200 dark:border-slate-700 pb-2 flex items-center gap-2">
                            <i className="fas fa-coins text-amber-500"></i> Fixed Costs
                        </h3>
                        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                            {(['rent', 'maid', 'gas', 'wifi', 'masala', 'utility'] as const).map(key => (
                                <div key={key} className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-xl border border-slate-200 dark:border-slate-600 group active:border-blue-400">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">{key}</label>
                                    <div className="relative">
                                        <input 
                                            type="number" 
                                            value={fixedCosts[key]} 
                                            onChange={(e) => onUpdateFixedCost(key, parseFloat(e.target.value) || 0)}
                                            disabled={!isAdmin}
                                            className="w-full bg-white dark:bg-slate-800 p-2 pl-3 rounded-lg border border-slate-200 dark:border-slate-600 font-mono font-bold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold pointer-events-none">Tk</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* System Images */}
                    {isAdmin && (
                        <section>
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 border-b border-slate-200 dark:border-slate-700 pb-2 flex items-center gap-2">
                                <i className="fas fa-images text-purple-500"></i> Branding
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                {['adminPhoto', 'adminSig', 'chiefSig', 'managerSig'].map((type) => (
                                    <div key={type} className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-xl border border-slate-200 dark:border-slate-600 text-center">
                                        <h4 className="text-[10px] font-bold uppercase text-slate-500 mb-2">{type}</h4>
                                        <label className="cursor-pointer bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-500 text-[10px] shadow-sm transition-all block">
                                            <i className="fas fa-upload mr-1"></i> Upload
                                            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files && onUpdateSystemImage(type as any, e.target.files[0])} />
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Data Management Section */}
                    <section>
                         <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 border-b border-slate-200 dark:border-slate-700 pb-2 flex items-center gap-2">
                            <i className="fas fa-database text-blue-500"></i> Data Actions
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-300 w-8 h-8 rounded-full flex items-center justify-center"><i className="fas fa-download text-sm"></i></div>
                                    <span className="font-bold text-sm text-slate-700 dark:text-slate-200">Backup</span>
                                </div>
                                <button onClick={onExportData} className="text-blue-600 text-xs font-bold bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-blue-200 shadow-sm">Download</button>
                            </div>

                            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl border border-emerald-100 dark:border-emerald-800 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-emerald-100 dark:bg-emerald-800 text-emerald-600 dark:text-emerald-300 w-8 h-8 rounded-full flex items-center justify-center"><i className="fas fa-upload text-sm"></i></div>
                                    <span className="font-bold text-sm text-slate-700 dark:text-slate-200">Restore</span>
                                </div>
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".json" className="hidden" />
                                <button onClick={() => fileInputRef.current?.click()} className="text-emerald-600 text-xs font-bold bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-emerald-200 shadow-sm">Upload</button>
                            </div>

                            <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-800 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-indigo-100 dark:bg-indigo-800 text-indigo-600 dark:text-indigo-300 w-8 h-8 rounded-full flex items-center justify-center"><i className="fas fa-history text-sm"></i></div>
                                    <span className="font-bold text-sm text-slate-700 dark:text-slate-200">Logs</span>
                                </div>
                                <button onClick={onOpenAuditLog} className="text-indigo-600 text-xs font-bold bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-indigo-200 shadow-sm">View</button>
                            </div>
                        </div>
                    </section>

                    {/* Danger Zone */}
                    {isAdmin && (
                        <section>
                             <h3 className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-4 border-b border-rose-200 dark:border-rose-700 pb-2 flex items-center gap-2">
                                <i className="fas fa-exclamation-triangle"></i> Danger Zone
                            </h3>
                            <button onClick={onResetMonth} className="w-full bg-rose-50 dark:bg-rose-900/20 p-4 rounded-xl border border-rose-200 dark:border-rose-800 flex items-center justify-between group hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-colors">
                                <div className="text-left">
                                    <h4 className="font-bold text-rose-700 dark:text-rose-400 text-sm">Start New Month</h4>
                                    <p className="text-[10px] text-rose-600/70 dark:text-rose-400/70 mt-0.5">Clears daily entries & archives data.</p>
                                </div>
                                <span className="bg-rose-600 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-lg">Reset</span>
                            </button>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
};