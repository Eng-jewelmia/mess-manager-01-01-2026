
import { forwardRef } from 'react';
import { BazaarEntry, Member } from '../types';
import { PLACEHOLDER_AVATAR } from '../constants';

interface BazaarReportCardProps {
  bazaarList: BazaarEntry[];
  members: Member[];
  monthYear: string;
  totalAmount: number;
  adminPhoto: string;
  signature: string;
  chiefSignature: string;
  adminSignature: string; // New Prop
  verifications: {
      admin: boolean;
      chief: boolean;
      manager: boolean;
  };
}

export const BazaarReportCard = forwardRef<HTMLDivElement, BazaarReportCardProps>(
  ({ bazaarList, members, monthYear, totalAmount, adminPhoto, signature, chiefSignature, adminSignature, verifications }, ref) => {
    const signatureStyle = "mix-blend-multiply block mx-auto contrast-125 max-w-[120px]";
    
    // Sort by date
    const sortedList = [...bazaarList].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Analysis: Total per member
    const memberTotals: { [key: string]: number } = {};
    bazaarList.forEach(b => {
        memberTotals[b.memberId] = (memberTotals[b.memberId] || 0) + b.amount;
    });

    const sortedMembers = Object.keys(memberTotals)
        .map(id => ({ id, total: memberTotals[id], name: members.find(m => m.id === id)?.name || 'Unknown' }))
        .sort((a, b) => b.total - a.total);

    const topSpender = sortedMembers.length > 0 ? sortedMembers[0] : null;

    return (
      <div 
        ref={ref} 
        className="w-[794px] h-[1123px] bg-white text-slate-900 relative box-border p-12 font-sans flex flex-col"
        style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}
      >
        {/* Header */}
        <div className="flex justify-between items-start border-b-2 border-slate-800 pb-4 mb-6">
            <div className="flex items-center gap-4">
                <div className="relative">
                    <img src={adminPhoto} className="w-16 h-16 rounded-full border-2 border-slate-800 object-cover" alt="Admin" />
                    <div className="absolute -bottom-1 -right-1 bg-emerald-600 text-white w-6 h-6 rounded-full flex items-center justify-center font-black border border-white text-[10px]">HF</div>
                </div>
                <div>
                    <h1 className="text-3xl font-black uppercase text-slate-900 tracking-tighter leading-none">Happy Family</h1>
                    <p className="text-[10px] font-bold tracking-[0.35em] text-slate-500 uppercase mt-1">Bazaar Report - Page 4</p>
                </div>
            </div>
            <div className="text-right">
                <div className="text-2xl font-bold text-slate-800">{monthYear}</div>
                <div className="text-sm font-bold text-emerald-600 uppercase mt-1">Total: {totalAmount} Tk</div>
            </div>
        </div>

        {/* Top Spenders Summary */}
        <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Top Bazaar Shopper</h3>
                {topSpender ? (
                    <div className="flex items-center gap-3">
                        <div className="bg-emerald-100 text-emerald-600 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">1</div>
                        <div>
                            <div className="font-black text-slate-800">{topSpender.name}</div>
                            <div className="text-xs font-mono text-slate-500">{topSpender.total} Tk</div>
                        </div>
                    </div>
                ) : <span className="text-xs italic text-slate-400">No data</span>}
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 overflow-y-auto max-h-[100px]">
                 <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Shopper Ranking</h3>
                 <div className="text-xs space-y-1">
                     {sortedMembers.slice(1, 4).map((m, i) => (
                         <div key={m.id} className="flex justify-between border-b border-slate-100 pb-1">
                             <span>{i+2}. {m.name}</span>
                             <span className="font-mono font-bold">{m.total}</span>
                         </div>
                     ))}
                 </div>
            </div>
        </div>

        {/* Bazaar Table */}
        <div className="flex-1 overflow-hidden">
            <table className="w-full border-collapse border border-slate-300 text-xs">
                <thead>
                    <tr className="bg-slate-100 text-slate-600 uppercase tracking-wider text-[9px]">
                        <th className="border border-slate-300 py-2 px-2 text-center w-24">Date</th>
                        <th className="border border-slate-300 py-2 px-2 text-left w-32">Member</th>
                        <th className="border border-slate-300 py-2 px-2 text-left">Items</th>
                        <th className="border border-slate-300 py-2 px-2 text-right w-24">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {sortedList.map((entry) => {
                        const member = members.find(m => m.id === entry.memberId);
                        return (
                            <tr key={entry.id} className="border-b border-slate-200 hover:bg-slate-50">
                                <td className="border border-slate-300 py-2 px-2 text-center font-mono text-slate-500">{entry.date}</td>
                                <td className="border border-slate-300 py-2 px-2 font-bold text-slate-700">
                                    <div className="flex items-center gap-2">
                                        <img src={member?.photo || PLACEHOLDER_AVATAR} className="w-5 h-5 rounded-full object-cover border border-slate-200" alt="" crossOrigin="anonymous" />
                                        <span>{entry.memberName}</span>
                                    </div>
                                </td>
                                <td className="border border-slate-300 py-2 px-2 text-slate-600">{entry.items}</td>
                                <td className="border border-slate-300 py-2 px-2 text-right font-bold text-slate-900">{entry.amount}</td>
                            </tr>
                        );
                    })}
                     {sortedList.length === 0 && (
                        <tr>
                            <td colSpan={4} className="py-8 text-center text-slate-400 italic">No bazaar entries found.</td>
                        </tr>
                    )}
                </tbody>
                <tfoot>
                    <tr className="bg-slate-800 text-white font-black">
                        <td colSpan={3} className="border border-slate-600 py-2 px-4 text-right uppercase tracking-widest text-[10px]">Total Amount</td>
                        <td className="border border-slate-600 py-2 px-2 text-right text-sm">{totalAmount} Tk</td>
                    </tr>
                </tfoot>
            </table>
        </div>

        {/* Footer Signatures */}
        <div className="flex justify-between items-end pt-6 border-t border-slate-200 mt-4">
             <div className="text-center w-32">
                {verifications.admin ? <img src={adminSignature} className={signatureStyle} alt="Admin" /> : <div className="h-10"></div>}
                <div className="border-t border-slate-400 w-full mt-1"></div>
                <div className="text-[8px] font-bold uppercase text-slate-500 mt-1">Admin Signature</div>
             </div>
             <div className="text-center w-32">
                {verifications.chief && chiefSignature ? <img src={chiefSignature} className={signatureStyle} alt="Chief" /> : <div className="h-10"></div>}
                <div className="border-t border-slate-400 w-full mt-1"></div>
                <div className="text-[8px] font-bold uppercase text-slate-500 mt-1">Chief Manager</div>
             </div>
             <div className="text-center w-32">
                {verifications.manager && signature ? <img src={signature} className={signatureStyle} alt="Mgr" /> : <div className="h-10"></div>}
                <div className="border-t border-slate-400 w-full mt-1"></div>
                <div className="text-[8px] font-bold uppercase text-slate-500 mt-1">Manager Signature</div>
             </div>
        </div>
      </div>
    );
  }
);
