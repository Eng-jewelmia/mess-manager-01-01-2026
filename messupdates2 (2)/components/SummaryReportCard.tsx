
import { forwardRef } from 'react';
import { CalculationResult } from '../types';
import { PLACEHOLDER_AVATAR } from '../constants';

interface SummaryReportCardProps {
  result: CalculationResult | null;
  adminPhoto: string;
  signature: string;
  chiefSignature: string;
  adminSignature: string; // New Prop
  verifications: { admin: boolean; chief: boolean; manager: boolean };
}

export const SummaryReportCard = forwardRef<HTMLDivElement, SummaryReportCardProps>(
  ({ result, adminPhoto, signature, chiefSignature, adminSignature, verifications }, ref) => {
    if (!result) return null;
    const { stats, members } = result;
    const signatureStyle = "mix-blend-multiply block mx-auto contrast-125 max-w-[120px] max-h-[80px] object-contain"; // Added max-h and object-contain for flexibility

    return (
      <div 
        ref={ref} 
        className="w-[794px] h-[1123px] bg-white text-slate-900 relative box-border p-12 font-sans flex flex-col"
        style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}
      >
         {/* Smart Logo Header */}
         <div className="flex justify-between items-end border-b-2 border-slate-900 pb-6 mb-8">
             <div className="flex items-center gap-4">
                 <div className="relative">
                    <img src={adminPhoto} className="w-20 h-20 rounded-full border-4 border-slate-100 shadow-lg object-cover" alt="Admin"/>
                    <div className="absolute -bottom-2 -right-2 bg-slate-900 text-white w-8 h-8 rounded-full flex items-center justify-center font-black border-2 border-white text-xs shadow">HF</div>
                 </div>
                 <div>
                     <h1 className="text-4xl font-black uppercase text-slate-900 tracking-tighter">Happy Family</h1>
                     <div className="text-xs font-bold tracking-[0.4em] text-slate-500 uppercase mt-1 flex items-center gap-2">
                        <i className="fas fa-shield-alt text-emerald-500"></i> Mess Manager Pro
                     </div>
                 </div>
             </div>
             <div className="text-right">
                 <div className="bg-slate-900 text-white px-4 py-1.5 rounded-sm uppercase tracking-widest text-xs font-bold mb-2 inline-block shadow-sm">
                    <i className="fas fa-file-invoice mr-1"></i> Monthly Summary
                 </div>
                 <div className="text-2xl font-bold text-slate-800">{result.reportMonth}</div>
             </div>
         </div>

         {/* Stats Grid */}
         <div className="grid grid-cols-4 gap-4 mb-8 text-center bg-slate-50 p-6 rounded-xl border border-slate-200">
             <div><div className="text-[10px] uppercase font-bold text-slate-400">Total Meals</div><div className="text-2xl font-black text-slate-800">{stats.totalMeals}</div></div>
             <div><div className="text-[10px] uppercase font-bold text-slate-400">Meal Rate</div><div className="text-2xl font-black text-slate-800">{stats.mealRate.toFixed(2)}</div></div>
             <div><div className="text-[10px] uppercase font-bold text-slate-400">Total Fixed</div><div className="text-2xl font-black text-slate-800">{Math.round(stats.totalFixedCost)}</div></div>
             <div><div className="text-[10px] uppercase font-bold text-slate-400">Per Member Fixed</div><div className="text-2xl font-black text-slate-800">{Math.round(stats.fixedPerMember)}</div></div>
         </div>

         {/* Member Table */}
         <div className="flex-1">
             <table className="w-full border-collapse text-xs">
                 <thead>
                     <tr className="bg-slate-900 text-white uppercase tracking-wider">
                         <th className="py-3 px-2 text-left w-[30%]">Member</th>
                         <th className="py-3 px-2 text-center">Meals</th>
                         <th className="py-3 px-2 text-center">Meal Cost</th>
                         <th className="py-3 px-2 text-center">Fixed</th>
                         <th className="py-3 px-2 text-center">Total</th>
                         <th className="py-3 px-2 text-center">Deposit</th>
                         <th className="py-3 px-2 text-right">Balance</th>
                     </tr>
                 </thead>
                 <tbody className="text-slate-700">
                     {members.map((m, idx) => (
                         <tr key={m.id} className={`border-b border-slate-200 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}>
                             <td className="py-3 px-2 font-bold flex items-center gap-2">
                                 <img src={m.photo || PLACEHOLDER_AVATAR} className="w-6 h-6 rounded-full border border-slate-200 object-cover" crossOrigin="anonymous"/>
                                 {m.name}
                             </td>
                             <td className="py-3 px-2 text-center font-medium">{m.billedMeals}</td>
                             <td className="py-3 px-2 text-center text-slate-500">{Math.round(m.mealCost)}</td>
                             <td className="py-3 px-2 text-center text-slate-500">{Math.round(m.fixedCostShare)}</td>
                             <td className="py-3 px-2 text-center font-bold text-slate-900">{Math.round(m.totalCost)}</td>
                             <td className="py-3 px-2 text-center font-bold text-emerald-600">{m.deposit}</td>
                             <td className="py-3 px-2 text-right font-bold">
                                 {m.balance > 1 
                                     ? <span className="text-emerald-600">+{Math.round(m.balance)} (Pabe)</span> 
                                     : m.balance < -1 
                                        ? <span className="text-rose-600">-{Math.round(Math.abs(m.balance))} (Dibe)</span>
                                        : <span className="text-slate-400">-</span>
                                 }
                             </td>
                         </tr>
                     ))}
                 </tbody>
                 <tfoot>
                     <tr className="bg-slate-100 font-black border-t-2 border-slate-900 text-slate-800">
                         <td className="py-3 px-2 uppercase text-[10px] tracking-widest">Total</td>
                         <td className="py-3 px-2 text-center">{stats.totalMeals}</td>
                         <td className="py-3 px-2 text-center">{Math.round(stats.totalMealCost)}</td>
                         <td className="py-3 px-2 text-center">{Math.round(stats.totalFixedCost)}</td>
                         <td className="py-3 px-2 text-center">{Math.round(stats.grandTotalCost)}</td>
                         <td className="py-3 px-2 text-center">{Math.round(stats.totalDeposit)}</td>
                         <td className="py-3 px-2 text-right"></td>
                     </tr>
                 </tfoot>
             </table>
         </div>

         {/* Signatures */}
         <div className="mt-8 flex justify-between items-end pt-8 border-t border-slate-200">
             <div className="text-center w-40">
                {verifications.admin ? <img src={adminSignature} className={signatureStyle} alt="Admin" /> : <div className="h-20"></div>}
                <div className="border-t border-slate-900 w-full mt-2"></div>
                <div className="text-[10px] font-bold uppercase text-slate-900 mt-1">Ornov Bin Tusher Jewel</div>
                <div className="text-[8px] font-bold uppercase text-slate-400">Admin</div>
             </div>
             <div className="text-center w-40">
                {verifications.chief && chiefSignature ? <img src={chiefSignature} className={signatureStyle} alt="Chief" /> : <div className="h-20"></div>}
                <div className="border-t border-slate-900 w-full mt-2"></div>
                <div className="text-[10px] font-bold uppercase text-slate-900 mt-1">Riyad</div>
                <div className="text-[8px] font-bold uppercase text-slate-400">Chief Manager</div>
             </div>
             <div className="text-center w-40">
                {verifications.manager && signature ? <img src={signature} className={signatureStyle} alt="Mgr" /> : <div className="h-20"></div>}
                <div className="border-t border-slate-900 w-full mt-2"></div>
                <div className="text-[10px] font-bold uppercase text-slate-900 mt-1">{stats.managerName}</div>
                <div className="text-[8px] font-bold uppercase text-slate-400">Manager</div>
             </div>
         </div>
      </div>
    );
  }
);