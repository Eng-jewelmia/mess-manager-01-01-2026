
import { forwardRef, useState, useEffect } from 'react';
import { CalculationResult, CalculatedMember, FixedCosts, BazaarEntry, DailyMealEntry, Member } from '../types';
import { PLACEHOLDER_AVATAR } from '../constants';

const STORAGE_KEY_BAZAAR_FILTER = 'mess_manager_bazaar_filter';
const STORAGE_KEY_MEAL_EDIT_DATE = 'mess_manager_meal_edit_date';

interface ReportTemplateProps {
  result: CalculationResult | null;
  adminPhoto: string;
  signature: string;
  chiefSignature: string;
  adminSignature: string; // New Prop
  fixedCosts: FixedCosts;
  onIndividualDownload: (member: CalculatedMember) => void;
  onMealDetailsDownload: (member: CalculatedMember) => void;
  onTogglePaid: (id: string) => void;
  isReadOnly: boolean;
  verifications: {
      admin: boolean;
      chief: boolean;
      manager: boolean;
  };
  onToggleVerification: (type: 'admin' | 'chief' | 'manager') => void;
  currentUserRole: string;
  reportNotice: string;
  onUpdateReportNotice: (text: string) => void;
  bazaarList: BazaarEntry[];
  dailyMeals: DailyMealEntry[];
  isMealChartEnabled: boolean;
  onAddBazaar: (data: { amount: string, items: string, memberId: string, date?: string }) => void;
  onRemoveBazaar: (id: string) => void;
  onToggleDailyMeal: (date: string, memberId: string, type: 'breakfast' | 'lunch' | 'dinner') => void;
  members: Member[];
  onDownloadBazaarPDF?: () => void;
  onDownloadPaidStatement: (member: CalculatedMember) => void; // New Prop
  loadingMeal?: string | null; // Added prop for loading state
}

export const ReportTemplate = forwardRef<HTMLDivElement, ReportTemplateProps>(
  ({ result, adminPhoto, signature, chiefSignature, adminSignature, fixedCosts, onIndividualDownload, onMealDetailsDownload, onTogglePaid, isReadOnly, verifications, onToggleVerification, currentUserRole, reportNotice, onUpdateReportNotice, bazaarList, dailyMeals, isMealChartEnabled, onAddBazaar, onRemoveBazaar, onToggleDailyMeal, members, onDownloadBazaarPDF, onDownloadPaidStatement, loadingMeal }, ref) => {
    
    // --- State Initialization with LocalStorage ---
    
    const [newBazaar, setNewBazaar] = useState({ date: new Date().toISOString().split('T')[0], memberId: '', items: '', amount: '' });
    
    // Persist Edit Meal Date
    const [editMealDate, setEditMealDate] = useState(() => {
        try {
            return localStorage.getItem(STORAGE_KEY_MEAL_EDIT_DATE) || new Date().toISOString().split('T')[0];
        } catch { return new Date().toISOString().split('T')[0]; }
    });
    
    // Persist Bazaar Filters
    const [bazaarFilter, setBazaarFilter] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY_BAZAAR_FILTER);
            return saved ? JSON.parse(saved) : { startDate: '', endDate: '', memberId: '', minAmount: '', maxAmount: '' };
        } catch { return { startDate: '', endDate: '', memberId: '', minAmount: '', maxAmount: '' }; }
    });

    // --- Effects to Save State ---

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_MEAL_EDIT_DATE, editMealDate);
    }, [editMealDate]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY_BAZAAR_FILTER, JSON.stringify(bazaarFilter));
    }, [bazaarFilter]);

    // --- Render Guard ---
    if (!result) return null;

    // --- Derived Data ---

    const { stats, members: calculatedMembers } = result;
    const fixedBreakdown = `বাসা ভাড়া (${fixedCosts.rent}) + খালা (${fixedCosts.maid}) + গ্যাস (${fixedCosts.gas}) + ওয়াইফাই (${fixedCosts.wifi}) + মশলা (${fixedCosts.masala}) + অন্যান্য (${fixedCosts.utility}) = মোট ${Math.round(stats.totalFixedCost)} টাকা (জনপ্রতি ${Math.round(stats.fixedPerMember)} টাকা)`;

    const receivables = calculatedMembers.filter(m => m.balance > 1);
    const payables = calculatedMembers.filter(m => m.balance < -1);

    // Permission Logic
    const canVerifyAdmin = !isReadOnly && currentUserRole === 'admin';
    const canVerifyChief = !isReadOnly && (currentUserRole === 'admin' || currentUserRole === 'chief');
    const canVerifyManager = !isReadOnly && (currentUserRole === 'admin' || currentUserRole === 'chief' || currentUserRole === 'manager');

    // Signature Style
    const signatureStyle = "mix-blend-multiply block mx-auto contrast-125 max-w-[150px]";

    // Generate dates for meal chart
    const dates = Array.from({length: 31}, (_, i) => i + 1); 

    // Filtering Logic
    const filteredBazaarList = bazaarList.filter(item => {
        let itemDateISO = item.date;
        if (item.date.includes('/')) {
             const parts = item.date.split('/');
             if (parts.length === 3) {
                 const [day, month, year] = parts.map(Number);
                 itemDateISO = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
             }
        }
        if (bazaarFilter.startDate && itemDateISO < bazaarFilter.startDate) return false;
        if (bazaarFilter.endDate && itemDateISO > bazaarFilter.endDate) return false;
        if (bazaarFilter.memberId && item.memberId !== bazaarFilter.memberId) return false;
        if (bazaarFilter.minAmount && item.amount < parseFloat(bazaarFilter.minAmount)) return false;
        if (bazaarFilter.maxAmount && item.amount > parseFloat(bazaarFilter.maxAmount)) return false;
        return true;
    });

    const filteredTotal = filteredBazaarList.reduce((acc, b) => acc + b.amount, 0);
    const hasActiveFilters = Object.values(bazaarFilter).some(v => v !== '');

    return (
      <div className="mt-8 overflow-auto">
        
        <div 
          ref={ref} 
          id="report-content"
          className="bg-white w-full max-w-[800px] mx-auto p-12 box-border border border-gray-200 relative shadow-2xl font-sans"
        >
          {/* Header Section */}
          <div className="flex justify-between items-end border-b-2 border-slate-100 pb-6 mb-8 relative">
            <img 
              src={adminPhoto} 
              className="absolute -top-6 left-0 w-[72px] h-[72px] rounded-full object-cover border-[3px] border-white shadow-md bg-white z-10"
              alt="Admin" 
            />
            <div className="ml-[88px] flex flex-col justify-end">
              <h1 className="text-[2.5rem] font-extrabold text-slate-700 leading-none uppercase tracking-tight">Happy Family</h1>
              <span className="text-xs text-slate-400 tracking-[0.4em] uppercase font-bold mt-1.5 ml-1">Mess Management Pro</span>
            </div>
            <div className="text-right flex flex-col items-end">
              <div className="bg-slate-50 text-slate-800 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-sm border border-slate-200 mb-1.5">
                Monthly Statement
              </div>
              <div className="font-bold text-lg text-slate-800">{result.reportMonth}</div>
              
              {result.lastUpdated && (
                <div className="mt-1 text-[8px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 flex items-center gap-1">
                    <i className="fas fa-history text-[8px]"></i> 
                    Updated: {result.lastUpdated} by {result.updatedBy || 'System'}
                </div>
              )}
            </div>
          </div>

          {/* Monthly Summary Dashboard */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 mb-10">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 border-b border-slate-200 pb-2">Monthly Summary</h3>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4 text-center">
                <div className="border-r border-slate-200 last:border-0">
                    <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider mb-1">Total Members</div>
                    <div className="text-lg font-black text-slate-700">{calculatedMembers.length}</div>
                </div>
                <div className="border-r border-slate-200 last:border-0">
                    <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider mb-1">Total Meals</div>
                    <div className="text-lg font-black text-slate-700">{stats.totalMeals}</div>
                </div>
                <div className="border-r border-slate-200 last:border-0">
                    <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider mb-1">Total Fixed Cost</div>
                    <div className="text-lg font-black text-slate-700">{Math.round(stats.totalFixedCost)}</div>
                </div>
                <div className="border-r border-slate-200 last:border-0">
                    <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider mb-1">Total Deposit</div>
                    <div className="text-lg font-black text-emerald-600">{Math.round(stats.totalDeposit)}</div>
                </div>
                <div className="border-r border-slate-200 last:border-0">
                    <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider mb-1">Meal Rate</div>
                    <div className="text-lg font-black text-slate-700">{stats.mealRate.toFixed(2)}</div>
                </div>
                <div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider mb-1">Fixed (Per)</div>
                    <div className="text-lg font-black text-slate-700">{Math.round(stats.fixedPerMember)}</div>
                </div>
            </div>
          </div>

          {/* Member Table */}
          <div className="mb-10 border-t-2 border-slate-800">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="py-3 px-2 text-left font-black uppercase tracking-wider text-[10px] text-slate-800 w-[25%]">Member Name</th>
                  <th className="py-3 px-2 text-center font-black uppercase tracking-wider text-[10px] text-slate-800">Meals</th>
                  <th className="py-3 px-2 text-center font-black uppercase tracking-wider text-[10px] text-slate-800">Meal Cost</th>
                  <th className="py-3 px-2 text-center font-black uppercase tracking-wider text-[10px] text-slate-800">Fixed</th>
                  <th className="py-3 px-2 text-center font-black uppercase tracking-wider text-[10px] text-slate-800">Total</th>
                  <th className="py-3 px-2 text-center font-black uppercase tracking-wider text-[10px] text-slate-800">Deposit</th>
                  <th className="py-3 px-2 text-center font-black uppercase tracking-wider text-[10px] text-slate-800">Status</th>
                  <th className="py-3 px-2 text-center font-black uppercase tracking-wider text-[10px] text-slate-800 no-print">Action</th>
                </tr>
              </thead>
              <tbody>
                {calculatedMembers.map((m) => {
                  const isChief = m.name.trim().includes("রিয়াদ") || m.name.toLowerCase().includes("riyad");
                  return (
                  <tr key={m.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-2 align-middle">
                      <div className="flex items-center gap-2.5">
                        <img src={m.photo || PLACEHOLDER_AVATAR} className="w-8 h-8 rounded-full border border-slate-200 object-cover" alt="p" crossOrigin="anonymous" />
                        <div className="flex flex-col justify-center">
                          <div className="flex items-center">
                            <span className="font-bold text-slate-700 text-sm">{m.name}</span>
                          </div>
                          <div className="flex gap-1 mt-0.5">
                            {isChief && <span className="bg-amber-100 text-amber-700 text-[8px] px-1.5 py-[1px] rounded font-black uppercase tracking-wider border border-amber-200 flex items-center gap-1 w-fit"><i className="fas fa-crown text-[7px]"></i> CHIEF</span>}
                            {m.isManager && !isChief && <span className="bg-cyan-100 text-cyan-700 text-[8px] px-1.5 py-[1px] rounded font-bold uppercase tracking-wider border border-cyan-200 w-fit">MGR</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="text-center py-3 px-2 font-medium text-slate-600">
                      <div>{m.billedMeals}</div>
                      {m.penaltyMeals > 0 && <div className="text-[8px] text-rose-500 font-bold">({m.actualMeals} + {m.penaltyMeals} P)</div>}
                    </td>
                    <td className="text-center py-3 px-2 font-medium text-slate-600">{Math.round(m.mealCost)}</td>
                    <td className="text-center py-3 px-2 font-medium text-slate-600">{Math.round(m.fixedCostShare)}</td>
                    <td className="text-center py-3 px-2 font-bold text-slate-800">{Math.round(m.totalCost)}</td>
                    <td className="text-center py-3 px-2 font-bold text-emerald-700">{m.deposit}</td>
                    <td className="text-center py-3 px-2 align-middle">
                      {m.balance > 1 ? (
                          <span className="text-emerald-600 text-[11px] font-bold">পাবে {Math.round(m.balance)}</span> 
                      ) : m.balance < -1 ? (
                          m.isPaid ? (
                              <div className="flex items-center justify-center gap-1">
                                <div className="inline-block border-[2px] border-emerald-600 text-emerald-600 font-black text-[9px] px-2 py-0.5 uppercase tracking-[0.2em] -rotate-12 transform opacity-90 select-none shadow-[0_0_2px_rgba(5,150,105,0.4)] cursor-pointer" onClick={() => !isReadOnly && onTogglePaid(m.id)}>PAID</div>
                                <button onClick={() => onDownloadPaidStatement(m)} className="no-print text-slate-400 hover:text-emerald-600 transition-colors" title="Download Receipt">
                                    <i className="fas fa-file-invoice-dollar"></i>
                                </button>
                              </div>
                          ) : (
                              <div className="flex flex-col items-center">
                                <span className="text-rose-600 text-[11px] font-bold mb-1">দিবে {Math.round(Math.abs(m.balance))}</span>
                                {!isReadOnly && (
                                    <button onClick={() => onTogglePaid(m.id)} className="no-print bg-white border border-slate-300 hover:border-emerald-500 hover:text-emerald-600 text-slate-400 px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-all shadow-sm">
                                        Mark Paid
                                    </button>
                                )}
                              </div>
                          )
                      ) : <span className="text-slate-400 text-[11px] font-bold">সমান</span>}
                    </td>
                    <td className="text-center py-3 px-2 no-print">
                      <div className="flex justify-center gap-1">
                          <button onClick={() => onIndividualDownload(m)} className="text-slate-400 hover:text-blue-600 transition-colors w-6 h-6 flex items-center justify-center bg-slate-100 rounded hover:bg-blue-50" title="Summary PDF"><i className="fas fa-file-invoice"></i></button>
                          <button onClick={() => onMealDetailsDownload(m)} className="text-slate-400 hover:text-amber-600 transition-colors w-6 h-6 flex items-center justify-center bg-slate-100 rounded hover:bg-amber-50" title="Full Meal Log"><i className="fas fa-list-alt"></i></button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Notice & Breakdown Sections */}
          <div className="grid grid-cols-2 gap-10 mt-6">
            <div>
              <div className="text-[10px] font-bold text-rose-800 uppercase tracking-widest border-b border-rose-200 pb-2 mb-3 flex justify-between"><span>Payables (Dibe)</span><span>{payables.length}</span></div>
              <div className="space-y-1">{payables.map(m => (<div key={m.id} className="flex justify-between items-center text-xs py-1.5 border-b border-dashed border-slate-100 last:border-0"><div className="flex items-center gap-2"><div className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center transition-all ${!isReadOnly ? 'cursor-pointer' : 'cursor-default'} ${m.isPaid ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-300'}`} onClick={() => !isReadOnly && onTogglePaid(m.id)}>{m.isPaid && <i className="fas fa-check text-[8px]"></i>}</div><span className={`font-semibold text-slate-600 ${m.isPaid ? 'line-through decoration-slate-300 opacity-60' : ''}`}>{m.name}</span></div>{m.isPaid ? <span className="text-[9px] font-bold text-emerald-600 uppercase">Paid</span> : <span className="font-mono font-bold text-rose-600">{Math.round(Math.abs(m.balance))}</span>}</div>))}{payables.length === 0 && <div className="text-[10px] text-slate-400 italic">No dues pending.</div>}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest border-b border-emerald-200 pb-2 mb-3 flex justify-between"><span>Receivables (Pabe)</span><span>{receivables.length}</span></div>
              <div className="space-y-1">{receivables.map(m => (<div key={m.id} className="flex justify-between items-center text-xs py-1.5 border-b border-dashed border-slate-100 last:border-0"><span className="font-semibold text-slate-600">{m.name}</span><span className="font-mono font-bold text-emerald-600">{Math.round(m.balance)}</span></div>))}{receivables.length === 0 && <div className="text-[10px] text-slate-400 italic">No refunds pending.</div>}</div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Fixed Cost Breakdown</span>
            <div className="text-[11px] text-slate-500 font-mono">{fixedBreakdown}</div>
          </div>

          <div className="mt-6 p-4 bg-amber-50 rounded-lg flex gap-3 items-start border border-amber-100 relative group">
            <i className="fas fa-info-circle text-amber-500 mt-0.5 text-sm"></i>
            <div className="flex-1">
               <strong className="uppercase text-[10px] tracking-wide text-amber-700 block mb-0.5">Notice</strong>
               {!isReadOnly ? (
                  <textarea value={reportNotice} onChange={(e) => onUpdateReportNotice(e.target.value)} className="w-full bg-transparent border-b border-amber-300 focus:outline-none focus:border-amber-500 text-xs text-slate-700 font-medium leading-relaxed resize-none h-auto placeholder-amber-300/50" placeholder="Type notice here..." rows={2} />
               ) : (
                  <p className="text-xs text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">{reportNotice}</p>
               )}
            </div>
          </div>

          {/* Bazaar & Meal Sections */}
          <div className="mt-12">
             <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-4">
                 <div className="flex items-center gap-3">
                     <h3 className="text-xs font-black uppercase tracking-widest text-slate-800">Daily Bazaar List</h3>
                     {onDownloadBazaarPDF && (
                        <button onClick={onDownloadBazaarPDF} className="text-[9px] bg-slate-800 text-white px-2 py-0.5 rounded hover:bg-black transition-colors no-print">
                            <i className="fas fa-file-pdf mr-1"></i> PDF
                        </button>
                     )}
                 </div>
                 <div className="flex gap-2">
                    {hasActiveFilters && <span className="text-[9px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded border border-indigo-200 font-bold no-print">Filtered</span>}
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total: {filteredTotal} Tk</span>
                 </div>
             </div>
             {/* Filter UI */}
             <div className="no-print mb-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex flex-wrap gap-3 text-xs items-center">
                 <div className="flex items-center gap-2 mr-1"><i className="fas fa-filter text-slate-400"></i><span className="font-bold text-slate-500 dark:text-slate-400">Filter:</span></div>
                 <div className="flex items-center gap-1"><input type="date" value={bazaarFilter.startDate} onChange={(e) => setBazaarFilter({...bazaarFilter, startDate: e.target.value})} className="p-1.5 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:outline-none focus:border-indigo-400"/><span className="text-slate-400">-</span><input type="date" value={bazaarFilter.endDate} onChange={(e) => setBazaarFilter({...bazaarFilter, endDate: e.target.value})} className="p-1.5 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:outline-none focus:border-indigo-400"/></div>
                 <select value={bazaarFilter.memberId} onChange={(e) => setBazaarFilter({...bazaarFilter, memberId: e.target.value})} className="p-1.5 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:outline-none focus:border-indigo-400 min-w-[120px]"><option value="">All Members</option>{members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
                 <div className="flex items-center gap-1"><input type="number" value={bazaarFilter.minAmount} onChange={(e) => setBazaarFilter({...bazaarFilter, minAmount: e.target.value})} className="p-1.5 border rounded w-16 dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:outline-none focus:border-indigo-400" placeholder="Min"/><span className="text-slate-400">-</span><input type="number" value={bazaarFilter.maxAmount} onChange={(e) => setBazaarFilter({...bazaarFilter, maxAmount: e.target.value})} className="p-1.5 border rounded w-16 dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:outline-none focus:border-indigo-400" placeholder="Max"/></div>
                 {hasActiveFilters && <button onClick={() => setBazaarFilter({startDate: '', endDate: '', memberId: '', minAmount: '', maxAmount: ''})} className="text-red-400 hover:text-red-600 ml-auto px-2 py-1 bg-red-50 dark:bg-red-900/20 rounded border border-red-100 dark:border-red-800 transition-colors"><i className="fas fa-times mr-1"></i> Clear</button>}
             </div>
             {/* Add Form */}
             {!isReadOnly && (
                 <div className="no-print bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 p-4 rounded-xl border border-indigo-100 dark:border-indigo-800 shadow-sm mb-4 flex flex-wrap gap-3 items-end transition-all hover:shadow-md">
                     <div className="flex-1 min-w-[100px]"><label className="block text-[9px] font-bold text-indigo-400 uppercase mb-1">Date</label><input type="date" value={newBazaar.date} onChange={(e) => setNewBazaar({...newBazaar, date: e.target.value})} className="w-full text-xs p-2 border border-indigo-200 dark:border-indigo-700 dark:bg-slate-700 dark:text-white rounded-lg text-slate-600 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all" /></div>
                     <div className="flex-1 min-w-[120px]"><label className="block text-[9px] font-bold text-indigo-400 uppercase mb-1">Member</label><select value={newBazaar.memberId} onChange={(e) => setNewBazaar({...newBazaar, memberId: e.target.value})} className="w-full text-xs p-2 border border-indigo-200 dark:border-indigo-700 dark:bg-slate-700 dark:text-white rounded-lg text-indigo-700 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all bg-white"><option value="">Select Member</option>{members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
                     <div className="flex-[2] min-w-[150px]"><label className="block text-[9px] font-bold text-violet-400 uppercase mb-1">Items</label><input type="text" placeholder="e.g. Fish, Veg" value={newBazaar.items} onChange={(e) => setNewBazaar({...newBazaar, items: e.target.value})} className="w-full text-xs p-2 border border-violet-200 dark:border-violet-700 dark:bg-slate-700 dark:text-white rounded-lg text-violet-700 dark:text-violet-300 font-semibold placeholder-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-100 focus:border-violet-400 transition-all" /></div>
                     <div className="flex-1 min-w-[80px]"><label className="block text-[9px] font-bold text-emerald-400 uppercase mb-1">Amount</label><input type="number" placeholder="0" value={newBazaar.amount} onChange={(e) => setNewBazaar({...newBazaar, amount: e.target.value})} className="w-full text-xs p-2 border border-emerald-200 dark:border-emerald-700 dark:bg-slate-700 dark:text-white rounded-lg text-emerald-700 dark:text-emerald-400 font-bold placeholder-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400 transition-all" /></div>
                     <button onClick={() => { onAddBazaar(newBazaar); setNewBazaar({...newBazaar, memberId: '', items: '', amount: ''}); }} className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-bold px-5 py-2 rounded-lg shadow-md transform hover:scale-105 transition-all h-[34px]"><i className="fas fa-plus mr-1"></i> Add</button>
                 </div>
             )}
             {/* Table */}
             <table className="w-full border-collapse text-[10px]">
                 <thead><tr className="bg-slate-50 text-slate-500 uppercase tracking-wider"><th className="py-2 px-2 text-left border-b w-[15%]">Date</th><th className="py-2 px-2 text-left border-b w-[20%]">Member</th><th className="py-2 px-2 text-left border-b w-[45%]">Items</th><th className="py-2 px-2 text-right border-b w-[15%]">Amount</th>{!isReadOnly && <th className="py-2 px-2 text-center border-b w-[5%] no-print">Del</th>}</tr></thead>
                 <tbody>{filteredBazaarList.length === 0 ? <tr><td colSpan={5} className="py-4 text-center text-slate-400 italic">No entries found.</td></tr> : filteredBazaarList.map(b => (<tr key={b.id} className="border-b border-slate-100"><td className="py-2 px-2 text-slate-600 font-mono">{b.date}</td><td className="py-2 px-2 font-bold text-slate-700">{b.memberName}</td><td className="py-2 px-2 text-slate-500">{b.items}</td><td className="py-2 px-2 text-right font-bold text-slate-800">{b.amount}</td>{!isReadOnly && <td className="py-2 px-2 text-center no-print"><button onClick={() => onRemoveBazaar(b.id)} className="text-red-300 hover:text-red-500"><i className="fas fa-times"></i></button></td>}</tr>))}</tbody>
             </table>
          </div>

          <div className="mt-12 page-break">
             <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-4"><h3 className="text-xs font-black uppercase tracking-widest text-slate-800">Monthly Meal Sheet</h3>{!isMealChartEnabled && <span className="text-[9px] text-amber-500 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-100">Smart Mode OFF</span>}</div>
             {!isReadOnly && isMealChartEnabled && (
                <div className="no-print bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-3 mb-2"><label className="text-[10px] font-bold text-blue-800 dark:text-blue-300 uppercase">Edit Date:</label><input type="date" value={editMealDate} onChange={(e) => setEditMealDate(e.target.value)} className="text-xs p-1.5 border-2 border-amber-200 dark:border-amber-700 rounded-md font-extrabold text-amber-600 dark:text-amber-400 bg-white dark:bg-slate-700 shadow-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all hover:scale-105 cursor-pointer"/><span className="text-[10px] text-blue-500 dark:text-blue-400 italic ml-2">Select a date to modify meals below.</span></div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">{members.map(m => { 
                        const entryId = `${editMealDate}_${m.id}`; 
                        const entry = dailyMeals.find(d => d.id === entryId) || { breakfast: false, lunch: false, dinner: false }; 
                        
                        const bKey = `${editMealDate}-${m.id}-breakfast`;
                        const lKey = `${editMealDate}-${m.id}-lunch`;
                        const dKey = `${editMealDate}-${m.id}-dinner`;

                        return (
                            <div key={m.id} className="bg-white dark:bg-slate-700 p-2 rounded border border-blue-100 dark:border-slate-600 flex justify-between items-center">
                                <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 truncate w-16" title={m.name}>{m.name}</span>
                                <div className="flex gap-1">
                                    <button onClick={() => onToggleDailyMeal(editMealDate, m.id, 'breakfast')} disabled={loadingMeal === bKey} className={`w-5 h-5 flex items-center justify-center rounded text-[9px] font-bold border ${entry.breakfast ? 'bg-blue-500 text-white border-blue-600' : 'bg-slate-50 dark:bg-slate-800 text-slate-300 border-slate-200 dark:border-slate-600'} ${loadingMeal === bKey ? 'opacity-70' : ''}`} title="Breakfast (.5)">
                                        {loadingMeal === bKey ? <i className="fas fa-circle-notch fa-spin"></i> : "B"}
                                    </button>
                                    <button onClick={() => onToggleDailyMeal(editMealDate, m.id, 'lunch')} disabled={loadingMeal === lKey} className={`w-5 h-5 flex items-center justify-center rounded text-[9px] font-bold border ${entry.lunch ? 'bg-amber-500 text-white border-amber-600' : 'bg-slate-50 dark:bg-slate-800 text-slate-300 border-slate-200 dark:border-slate-600'} ${loadingMeal === lKey ? 'opacity-70' : ''}`} title="Lunch (1)">
                                        {loadingMeal === lKey ? <i className="fas fa-circle-notch fa-spin"></i> : "L"}
                                    </button>
                                    <button onClick={() => onToggleDailyMeal(editMealDate, m.id, 'dinner')} disabled={loadingMeal === dKey} className={`w-5 h-5 flex items-center justify-center rounded text-[9px] font-bold border ${entry.dinner ? 'bg-purple-500 text-white border-purple-600' : 'bg-slate-50 dark:bg-slate-800 text-slate-300 border-slate-200 dark:border-slate-600'} ${loadingMeal === dKey ? 'opacity-70' : ''}`} title="Dinner (1)">
                                        {loadingMeal === dKey ? <i className="fas fa-circle-notch fa-spin"></i> : "D"}
                                    </button>
                                </div>
                            </div>
                        )
                    })}</div>
                </div>
             )}
             <div className="overflow-x-auto"><table className="w-full border-collapse text-[9px] border border-slate-300"><thead><tr className="bg-slate-100"><th className="border border-slate-300 p-1 w-8 text-center text-slate-500">Day</th>{members.map(m => (<th key={m.id} className="border border-slate-300 p-1 text-center text-slate-700 font-bold truncate max-w-[40px]" title={m.name}>{m.name.split(' ')[0]}</th>))}</tr></thead><tbody>{dates.map(day => { const [y, m] = editMealDate.split('-'); const dateStr = `${y}-${m}-${day.toString().padStart(2, '0')}`; return (<tr key={day} className="hover:bg-slate-50"><td className="border border-slate-300 p-1 text-center font-bold text-slate-400 bg-slate-50">{day}</td>{members.map(mem => { const entry = dailyMeals.find(d => d.id === `${dateStr}_${mem.id}`); const val = entry ? (entry.breakfast?.5:0) + (entry.lunch?1:0) + (entry.dinner?1:0) : 0; return (<td key={mem.id} className={`border border-slate-300 p-1 text-center font-mono ${val > 0 ? 'text-slate-800 font-bold' : 'text-slate-200'}`}>{val > 0 ? val : '-'}</td>); })}</tr>); })}<tr className="bg-slate-100 font-bold"><td className="border border-slate-300 p-1 text-center">Tot</td>{members.map(mem => {
                const actual = dailyMeals.filter(d => d.memberId === mem.id).reduce((acc, curr) => acc + (curr.breakfast?.5:0) + (curr.lunch?1:0) + (curr.dinner?1:0), 0);
                return (<td key={mem.id} className="border border-slate-300 p-1 text-center text-slate-900">{actual}</td>)
             })}</tr></tbody></table><p className="text-[8px] text-slate-400 mt-1 italic text-right">* Grid shows data for month of currently selected Edit Date</p></div>
          </div>

          {/* Signature Footer Section */}
          <div className="mt-24 flex justify-between items-end gap-4 h-40">
             
             {/* Admin Signature */}
             <div className="text-center w-48 relative flex flex-col items-center justify-end h-full group">
                {verifications.admin ? (
                   <>
                    <div className="absolute -top-6 right-4 bg-emerald-50 text-emerald-600 text-[9px] font-bold px-2 py-0.5 rounded-full border border-emerald-200 shadow-sm flex items-center gap-1 z-20">
                        <i className="fas fa-check-circle"></i> Verified
                    </div>
                    <img 
                        src={adminSignature} // Dynamic Sig
                        alt="Admin Sig" 
                        className={`h-28 w-auto mb-[-20px] relative z-10 ${signatureStyle}`} 
                    />
                   </>
                ) : (
                    canVerifyAdmin ? (
                        <button onClick={() => onToggleVerification('admin')} className="mb-4 bg-white border-2 border-dashed border-slate-300 text-slate-400 px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wide hover:border-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 transition-all no-print">
                            <i className="fas fa-file-signature mr-1"></i> Click to Verify
                        </button>
                    ) : (
                        <div className="mb-6 text-[10px] font-bold text-slate-300 italic uppercase tracking-widest select-none">Not Verified</div>
                    )
                )}
                <div className="border-t border-slate-900 w-full mt-2 mb-2 relative z-0"></div>
                <div className="font-bold text-[10px] uppercase text-slate-900 tracking-wider">Ornov Bin Tusher Jewel</div>
                <div className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">Admin Signature</div>
             </div>

             {/* Chief Signature */}
             <div className="text-center w-48 relative flex flex-col items-center justify-end h-full">
                {verifications.chief ? (
                    <>
                        <div className="absolute -top-6 right-4 bg-amber-50 text-amber-600 text-[9px] font-bold px-2 py-0.5 rounded-full border border-amber-200 shadow-sm flex items-center gap-1 z-20">
                            <i className="fas fa-check-circle"></i> Verified
                        </div>
                        <img 
                            src={chiefSignature} 
                            className={`h-32 w-auto mb-[-25px] relative z-10 ${signatureStyle}`} 
                            alt="Chief Sig" 
                        />
                    </>
                ) : (
                    canVerifyChief ? (
                        <button onClick={() => onToggleVerification('chief')} className="mb-4 bg-white border-2 border-dashed border-slate-300 text-slate-400 px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wide hover:border-amber-500 hover:text-amber-600 hover:bg-amber-50 transition-all no-print">
                            <i className="fas fa-file-signature mr-1"></i> Click to Verify
                        </button>
                    ) : (
                        <div className="mb-6 text-[10px] font-bold text-slate-300 italic uppercase tracking-widest select-none">Not Verified</div>
                    )
                )}
                <div className="border-t border-slate-900 w-full mt-2 mb-2 relative z-0"></div>
                <div className="font-bold text-[10px] uppercase text-slate-900 tracking-wider">Riyad</div>
                <div className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">Chief Signature</div>
             </div>

             {/* Manager Signature */}
             <div className="text-center w-48 relative flex flex-col items-center justify-end h-full">
                {verifications.manager ? (
                    <>
                        <div className="absolute -top-6 right-4 bg-cyan-50 text-cyan-600 text-[9px] font-bold px-2 py-0.5 rounded-full border border-cyan-200 shadow-sm flex items-center gap-1 z-20">
                            <i className="fas fa-check-circle"></i> Verified
                        </div>
                        <img 
                            src={signature} 
                            className={`h-32 w-auto mb-[-25px] relative z-10 ${signatureStyle}`} 
                            alt="Mgr Sig" 
                        />
                    </>
                ) : (
                    canVerifyManager ? (
                        <button onClick={() => onToggleVerification('manager')} className="mb-4 bg-white border-2 border-dashed border-slate-300 text-slate-400 px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wide hover:border-cyan-500 hover:text-cyan-600 hover:bg-cyan-50 transition-all no-print">
                            <i className="fas fa-file-signature mr-1"></i> Click to Verify
                        </button>
                    ) : (
                        <div className="mb-6 text-[10px] font-bold text-slate-300 italic uppercase tracking-widest select-none">Not Verified</div>
                    )
                )}
                <div className="border-t border-slate-900 w-full mt-2 mb-2 relative z-0"></div>
                <div className="font-black text-sm text-slate-900 uppercase tracking-wide">{stats.managerName}</div>
                <div className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">Manager Signature</div>
             </div>
          </div>
        </div>
      </div>
    );
  }
);
