import React from 'react';
import { CalculationResult, Member } from '../types';
import { PLACEHOLDER_AVATAR } from '../constants';

interface MemberDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: CalculationResult | null;
  members: Member[];
}

export const MemberDetailsModal: React.FC<MemberDetailsModalProps> = ({ isOpen, onClose, result, members }) => {
  if (!isOpen) return null;

  const data = result ? result.members : members.map(m => ({
      ...m,
      mealCost: 0,
      fixedCostShare: 0,
      totalCost: 0,
      balance: m.deposit,
      billedMeals: m.meal,
      actualMeals: m.meal,
      penaltyMeals: 0
  }));

  const sortedData = [...data].sort((a, b) => a.balance - b.balance);

  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-[400] flex justify-center items-end md:items-center animate-fade-in-up">
        <div className="bg-white dark:bg-slate-800 w-full md:max-w-5xl h-[90vh] md:h-auto md:max-h-[90vh] rounded-t-3xl md:rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-slate-200 dark:border-slate-700">
            
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 md:p-6 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3 md:gap-4">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg">
                        <i className="fas fa-list-ul text-lg md:text-2xl"></i>
                    </div>
                    <div>
                        <h2 className="text-lg md:text-2xl font-bold tracking-tight">Overview</h2>
                        <p className="text-slate-400 text-[10px] md:text-xs font-bold uppercase tracking-widest">Real-time Status</p>
                    </div>
                </div>
                <button onClick={onClose} className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                    <i className="fas fa-times text-sm md:text-lg"></i>
                </button>
            </div>

            {/* Table Area (Scrollable) */}
            <div className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-900 custom-scrollbar">
                <table className="w-full text-xs md:text-sm text-left border-collapse whitespace-nowrap">
                    <thead className="bg-white dark:bg-slate-800 sticky top-0 shadow-sm z-10">
                        <tr>
                            <th className="p-3 md:p-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider sticky left-0 bg-white dark:bg-slate-800 z-20 border-b dark:border-slate-700">Member</th>
                            <th className="p-3 md:p-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider text-center border-b dark:border-slate-700">Meals</th>
                            <th className="p-3 md:p-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider text-center border-b dark:border-slate-700">Deposit</th>
                            <th className="p-3 md:p-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider text-center border-b dark:border-slate-700">Total</th>
                            <th className="p-3 md:p-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider text-right border-b dark:border-slate-700">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {sortedData.map(m => (
                            <tr key={m.id} className="hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
                                <td className="p-3 md:p-4 sticky left-0 bg-slate-50 dark:bg-slate-900 group-hover:bg-slate-100 dark:group-hover:bg-slate-800 transition-colors border-r dark:border-slate-800">
                                    <div className="flex items-center gap-2">
                                        <img src={m.photo || PLACEHOLDER_AVATAR} className="w-8 h-8 md:w-10 md:h-10 rounded-full object-cover border border-white dark:border-slate-600 shadow-sm" alt="" />
                                        <div>
                                            <div className="font-bold text-slate-800 dark:text-slate-100 text-sm md:text-base">{m.name}</div>
                                            {(m.isManager || m.isChief) && (
                                                <span className="text-[9px] text-slate-400 uppercase font-bold">{m.isChief ? 'Chief' : 'Manager'}</span>
                                            )}
                                        </div>
                                    </div>
                                </td>
                                <td className="p-3 md:p-4 text-center">
                                    <div className="font-black text-slate-700 dark:text-slate-200 text-base md:text-lg">{m.billedMeals}</div>
                                </td>
                                <td className="p-3 md:p-4 text-center">
                                    <div className="font-bold text-emerald-600 dark:text-emerald-400">{m.deposit}</div>
                                </td>
                                <td className="p-3 md:p-4 text-center">
                                    <div className="font-bold text-slate-600 dark:text-slate-400">{Math.round(m.totalCost)}</div>
                                </td>
                                <td className="p-3 md:p-4 text-right">
                                    {m.balance > 1 ? (
                                        <div className="inline-flex flex-col items-end">
                                            <span className="text-emerald-600 font-bold">+{Math.round(m.balance)}</span>
                                            <span className="text-[9px] text-emerald-500 uppercase">Receivable</span>
                                        </div>
                                    ) : m.balance < -1 ? (
                                        <div className="inline-flex flex-col items-end">
                                            {m.isPaid ? (
                                                <span className="bg-emerald-600 text-white px-2 py-0.5 rounded text-[9px] font-bold uppercase">Paid</span>
                                            ) : (
                                                <span className="text-rose-600 font-bold">{Math.round(Math.abs(m.balance))}</span>
                                            )}
                                            {!m.isPaid && <span className="text-[9px] text-rose-500 uppercase animate-pulse">Due</span>}
                                        </div>
                                    ) : (
                                        <span className="text-slate-400 font-bold text-xs">-</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {/* Footer Summary */}
            <div className="bg-slate-100 dark:bg-slate-800 p-4 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-wide">
                <span>Members: {members.length}</span>
                <span>{new Date().toLocaleDateString()}</span>
            </div>
        </div>
    </div>
  );
};