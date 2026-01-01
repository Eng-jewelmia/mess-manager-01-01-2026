
import { forwardRef } from 'react';
import { CalculatedMember, DailyMealEntry, BazaarEntry } from '../types';
import { PLACEHOLDER_AVATAR } from '../constants';

interface MealDetailsCardProps {
  member: CalculatedMember | null;
  dailyMeals: DailyMealEntry[];
  bazaarList?: BazaarEntry[]; // Added prop
  monthYear: string;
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

export const MealDetailsCard = forwardRef<HTMLDivElement, MealDetailsCardProps>(
  ({ member, dailyMeals, bazaarList = [], monthYear, adminPhoto, signature, chiefSignature, adminSignature, verifications }, ref) => {
    if (!member) return null;

    const daysInMonth = 31; 
    const days = Array.from({length: daysInMonth}, (_, i) => i + 1);
    const signatureStyle = "mix-blend-multiply block mx-auto contrast-125 max-w-[120px]";

    // Filter bazaar for this member
    const myBazaar = bazaarList.filter(b => b.memberId === member.id).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const totalMyBazaar = myBazaar.reduce((acc, curr) => acc + curr.amount, 0);

    return (
      <div 
        ref={ref} 
        className="w-[794px] h-[1123px] bg-white text-slate-900 relative box-border overflow-hidden p-10 font-sans flex flex-col"
        style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}
      >
         {/* Special Header Layout as requested: Admin Left, Photo Middle */}
         <div className="flex justify-between items-start border-b-2 border-slate-800 pb-4 mb-4 relative flex-shrink-0">
            {/* Admin Photo Left Corner */}
            <div className="flex flex-col items-center absolute left-0 top-0">
                 <div className="relative">
                    <img src={adminPhoto} className="w-14 h-14 rounded-lg border-2 border-slate-800 object-cover shadow-lg" alt="Admin" />
                    <div className="absolute -bottom-1 -right-1 bg-slate-900 text-white w-5 h-5 rounded flex items-center justify-center font-black border border-white text-[8px]">HF</div>
                 </div>
                 <span className="text-[8px] font-bold uppercase mt-1 text-slate-500 tracking-wider">Admin</span>
            </div>

            <div className="w-full text-center mt-2">
                 <h1 className="text-2xl font-black uppercase text-slate-900 tracking-tighter leading-none mb-1">Happy Family</h1>
                 <p className="text-[9px] font-bold tracking-[0.5em] text-slate-500 uppercase">Monthly Detail Report - Page 3</p>
                 
                 {/* Member Photo Middle */}
                 <div className="flex justify-center my-2">
                     <div className="relative">
                        <img src={member.photo || PLACEHOLDER_AVATAR} className="w-16 h-16 rounded-full border-4 border-slate-100 shadow-xl object-cover" alt="Member" crossOrigin="anonymous"/>
                        <div className="absolute bottom-0 right-0 bg-slate-900 text-white text-[8px] font-bold px-2 py-0.5 rounded-full">{member.id}</div>
                     </div>
                 </div>
                 <h2 className="text-xl font-black text-slate-800 uppercase">{member.name}</h2>
                 <p className="text-xs font-mono text-slate-600">{member.phone}</p>
            </div>

            <div className="absolute right-0 top-0 text-right">
                <div className="text-lg font-bold text-slate-800">{monthYear}</div>
                <div className="text-[10px] font-bold text-emerald-600">Total Billed: {member.billedMeals}</div>
            </div>
        </div>

        {/* Content Area: Two Columns (Meal Log & Bazaar History) */}
        <div className="flex-1 flex gap-6 overflow-hidden">
            
            {/* Left: Meal Log */}
            <div className="w-[55%] flex flex-col">
                <h3 className="text-xs font-black uppercase text-slate-700 bg-slate-100 p-1.5 text-center mb-1">Meal Log</h3>
                <div className="flex-1 border border-slate-300">
                    <table className="w-full border-collapse text-[9px]">
                        <thead>
                            <tr className="bg-slate-200 text-slate-600 uppercase tracking-wider">
                                <th className="border-b border-slate-300 py-1 px-1 text-center w-8">Date</th>
                                <th className="border-b border-slate-300 py-1 px-1 text-center">B (.5)</th>
                                <th className="border-b border-slate-300 py-1 px-1 text-center">L (1)</th>
                                <th className="border-b border-slate-300 py-1 px-1 text-center">D (1)</th>
                                <th className="border-b border-slate-300 py-1 px-1 text-center w-8 bg-slate-100">Tot</th>
                            </tr>
                        </thead>
                        <tbody>
                            {days.map(day => {
                                const dayStr = String(day).padStart(2, '0');
                                const entry = dailyMeals.find(d => d.memberId === member.id && d.date.endsWith(`-${dayStr}`));
                                
                                const b = entry?.breakfast ? 0.5 : 0;
                                const l = entry?.lunch ? 1 : 0;
                                const d = entry?.dinner ? 1 : 0;
                                const total = b + l + d;
                                
                                return (
                                    <tr key={day} className="border-b border-slate-200 hover:bg-slate-50 h-[21px]">
                                        <td className="border-r border-slate-200 text-center font-bold text-slate-500 bg-slate-50">{dayStr}</td>
                                        <td className="border-r border-slate-200 text-center text-slate-700">
                                            {b > 0 ? <span className="text-[8px]">●</span> : <span className="text-slate-200">-</span>}
                                        </td>
                                        <td className="border-r border-slate-200 text-center text-slate-700">
                                            {l > 0 ? <span className="text-[8px]">●</span> : <span className="text-slate-200">-</span>}
                                        </td>
                                        <td className="border-r border-slate-200 text-center text-slate-700">
                                            {d > 0 ? <span className="text-[8px]">●</span> : <span className="text-slate-200">-</span>}
                                        </td>
                                        <td className="text-center font-bold text-slate-900 bg-slate-50">
                                            {total > 0 ? total : ''}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
                {/* Meal Legend */}
                <div className="mt-1 text-[8px] text-slate-500 bg-slate-50 p-1 border border-slate-100 text-center">
                    <span className="font-bold">Legend:</span> B = Breakfast (0.5) &bull; L = Lunch (1.0) &bull; D = Dinner (1.0)
                </div>
            </div>

            {/* Right: Bazaar Contribution & Financials */}
            <div className="w-[45%] flex flex-col">
                {/* Bazaar Section */}
                <div className="flex-1 mb-4 flex flex-col">
                    <div className="flex justify-between items-center bg-emerald-50 p-1.5 mb-1 border border-emerald-100">
                        <h3 className="text-xs font-black uppercase text-emerald-800">My Bazaar</h3>
                        <span className="text-[9px] font-bold text-emerald-600 bg-white px-1.5 rounded">{myBazaar.length} Days</span>
                    </div>
                    
                    <div className="border border-emerald-200 flex-1 relative bg-white">
                        {myBazaar.length > 0 ? (
                            <table className="w-full text-[9px]">
                                <thead className="bg-emerald-100 text-emerald-800 font-bold">
                                    <tr>
                                        <th className="py-1 px-2 text-left w-16">Date</th>
                                        <th className="py-1 px-2 text-left">Items</th>
                                        <th className="py-1 px-2 text-right w-14">Tk</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {myBazaar.map((b, i) => (
                                        <tr key={i} className="border-b border-emerald-50 hover:bg-emerald-50/30">
                                            <td className="py-1 px-2 font-mono text-emerald-700">{b.date.split('-').slice(1).join('/')}</td>
                                            <td className="py-1 px-2 text-slate-600 truncate max-w-[80px]" title={b.items}>{b.items}</td>
                                            <td className="py-1 px-2 text-right font-bold text-slate-800">{b.amount}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-300 italic text-[10px] p-4 text-center">
                                <i className="fas fa-shopping-basket text-2xl mb-1 opacity-20"></i>
                                No bazaar contributions this month.
                            </div>
                        )}
                        
                        {/* Total Row pinned to bottom of table area if needed, or just next section */}
                    </div>
                    <div className="bg-emerald-700 text-white p-1.5 flex justify-between items-center text-[10px] font-bold uppercase mt-[-1px] z-10 relative">
                        <span>Total Bazaar</span>
                        <span className="text-xs">{totalMyBazaar} Tk</span>
                    </div>
                </div>

                {/* Financial Summary */}
                <div className="mt-auto border-t-2 border-slate-800 pt-2">
                    <h3 className="text-[10px] font-black uppercase text-slate-400 mb-2 tracking-widest">Financial Summary</h3>
                    <div className="space-y-1 text-[10px]">
                        <div className="flex justify-between border-b border-dashed border-slate-200 pb-1">
                            <span className="text-slate-600">Total Meal Cost</span>
                            <span className="font-mono font-bold">{Math.round(member.mealCost)}</span>
                        </div>
                        <div className="flex justify-between border-b border-dashed border-slate-200 pb-1">
                            <span className="text-slate-600">Fixed Cost Share</span>
                            <span className="font-mono font-bold">{Math.round(member.fixedCostShare)}</span>
                        </div>
                        <div className="flex justify-between bg-slate-100 p-1 font-bold rounded">
                            <span className="text-slate-800 uppercase">Grand Total Cost</span>
                            <span className="text-slate-900">{Math.round(member.totalCost)}</span>
                        </div>
                        <div className="flex justify-between p-1">
                            <span className="text-emerald-600 font-bold">Deposit Given</span>
                            <span className="text-emerald-700 font-black">(-) {member.deposit}</span>
                        </div>
                        <div className="flex justify-between bg-slate-800 text-white p-1.5 rounded font-black text-xs uppercase mt-1">
                            <span>Balance ({member.balance > 0 ? 'Get' : 'Pay'})</span>
                            <span>{Math.round(Math.abs(member.balance))}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Footer Stats Row */}
        <div className="grid grid-cols-3 gap-4 mt-4 border-t-2 border-slate-800 pt-3 flex-shrink-0">
             <div className="bg-slate-50 p-1.5 text-center border border-slate-200">
                 <div className="text-[8px] uppercase font-bold text-slate-500">Actual Meals</div>
                 <div className="text-sm font-black">{member.actualMeals}</div>
             </div>
             <div className="bg-rose-50 p-1.5 text-center border border-rose-200">
                 <div className="text-[8px] uppercase font-bold text-rose-500">Penalty (Min 35)</div>
                 <div className="text-sm font-black text-rose-600">+{member.penaltyMeals}</div>
             </div>
             <div className="bg-emerald-50 p-1.5 text-center border border-emerald-200">
                 <div className="text-[8px] uppercase font-bold text-emerald-600">Total Billed</div>
                 <div className="text-sm font-black text-emerald-700">{member.billedMeals}</div>
             </div>
        </div>

        {/* Footer Signatures */}
        <div className="flex justify-between items-end pt-4 mt-2 h-24 flex-shrink-0">
             <div className="text-center w-28">
                {verifications.admin ? <img src={adminSignature} className={signatureStyle} alt="Admin" /> : <div className="h-8"></div>}
                <div className="border-t border-slate-400 w-full mt-1"></div>
                <div className="text-[8px] font-bold uppercase text-slate-500 mt-1">Admin</div>
             </div>
             <div className="text-center w-28">
                {verifications.chief && chiefSignature ? <img src={chiefSignature} className={signatureStyle} alt="Chief" /> : <div className="h-8"></div>}
                <div className="border-t border-slate-400 w-full mt-1"></div>
                <div className="text-[8px] font-bold uppercase text-slate-500 mt-1">Chief</div>
             </div>
             <div className="text-center w-28">
                {verifications.manager && signature ? <img src={signature} className={signatureStyle} alt="Mgr" /> : <div className="h-8"></div>}
                <div className="border-t border-slate-400 w-full mt-1"></div>
                <div className="text-[8px] font-bold uppercase text-slate-500 mt-1">Manager</div>
             </div>
        </div>
      </div>
    );
  }
);
