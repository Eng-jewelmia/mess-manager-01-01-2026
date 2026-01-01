
import { forwardRef } from 'react';
import { Member, DailyMealEntry } from '../types';

interface MealMatrixCardProps {
  members: Member[];
  dailyMeals: DailyMealEntry[];
  monthYear: string;
  adminPhoto: string;
  signature: string;
  chiefSignature: string;
  adminSignature: string; // New Prop
  verifications: { admin: boolean; chief: boolean; manager: boolean };
}

export const MealMatrixCard = forwardRef<HTMLDivElement, MealMatrixCardProps>(
  ({ members, dailyMeals, monthYear, adminPhoto, signature, chiefSignature, adminSignature, verifications }, ref) => {
    
    // Generate dates 1-31
    const dates = Array.from({length: 31}, (_, i) => i + 1);

    const signatureStyle = "mix-blend-multiply block mx-auto contrast-125 max-w-[100px]";

    return (
      <div 
        ref={ref} 
        className="w-[1123px] h-[794px] bg-white text-slate-900 relative box-border p-8 font-sans flex flex-col" // Landscape A4 approx width in px at 96dpi
        style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}
      >
         {/* Header */}
         <div className="flex justify-between items-center border-b-2 border-slate-800 pb-2 mb-4">
            <div className="flex items-center gap-3">
                <div className="relative">
                    <img src={adminPhoto} className="w-12 h-12 rounded-full border-2 border-slate-800" alt="Admin" />
                    <div className="absolute -bottom-1 -right-1 bg-slate-900 text-white w-5 h-5 rounded-full flex items-center justify-center font-black border border-white text-[8px]">HF</div>
                </div>
                <div>
                    <h1 className="text-2xl font-black uppercase text-slate-900 leading-none">Happy Family</h1>
                    <p className="text-[10px] font-bold tracking-[0.3em] text-slate-500 uppercase">Monthly Meal Sheet - Page 2</p>
                </div>
            </div>
            <div className="text-right">
                <div className="text-slate-800 font-bold text-lg">{monthYear}</div>
            </div>
        </div>

        {/* Matrix Table */}
        <div className="flex-1 overflow-hidden">
            <table className="w-full border-collapse border border-slate-300 text-[9px]">
                <thead>
                    <tr className="bg-slate-800 text-white">
                        <th className="border border-slate-600 p-1 w-8">Day</th>
                        {members.map(m => (
                            <th key={m.id} className="border border-slate-600 p-1 text-center truncate max-w-[40px]">
                                {m.name.split(' ')[0]}
                            </th>
                        ))}
                        <th className="border border-slate-600 p-1 bg-slate-900 w-10">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {dates.map(day => {
                        let dailyTotal = 0;
                        const dayStr = String(day).padStart(2, '0');
                        
                        return (
                            <tr key={day} className="even:bg-slate-50">
                                <td className="border border-slate-300 p-1 text-center font-bold bg-slate-100">{day}</td>
                                {members.map(m => {
                                    // Match entry ending in -DD
                                    const entry = dailyMeals.find(d => d.memberId === m.id && d.date.endsWith(`-${dayStr}`));
                                    const val = entry ? (entry.breakfast?0.5:0) + (entry.lunch?1:0) + (entry.dinner?1:0) : 0;
                                    dailyTotal += val;
                                    return (
                                        <td key={m.id} className={`border border-slate-300 p-0.5 text-center ${val > 0 ? 'font-bold text-slate-800' : 'text-slate-200'}`}>
                                            {val > 0 ? val : '-'}
                                        </td>
                                    );
                                })}
                                <td className="border border-slate-300 p-1 text-center font-black bg-slate-100">{dailyTotal}</td>
                            </tr>
                        );
                    })}
                    {/* Totals Row */}
                    <tr className="bg-slate-800 text-white font-bold h-8">
                        <td className="border border-slate-600 text-center">TOT</td>
                        {members.map(m => {
                            const total = dailyMeals.filter(d => d.memberId === m.id).reduce((acc, curr) => acc + (curr.breakfast?0.5:0) + (curr.lunch?1:0) + (curr.dinner?1:0), 0);
                            return <td key={m.id} className="border border-slate-600 text-center">{total}</td>;
                        })}
                        <td className="border border-slate-600 text-center bg-slate-900">
                             {dailyMeals.reduce((acc, curr) => acc + (curr.breakfast?0.5:0) + (curr.lunch?1:0) + (curr.dinner?1:0), 0)}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        {/* Footer Signatures */}
        <div className="flex justify-between items-end pt-2 border-t border-slate-200 mt-2">
             <div className="text-center w-32">
                {verifications.admin ? <img src={adminSignature} className={signatureStyle} alt="Admin" /> : <div className="h-10"></div>}
                <div className="border-t border-slate-400 w-full mt-1"></div>
                <div className="text-[8px] font-bold uppercase text-slate-500">Admin</div>
             </div>
             <div className="text-center w-32">
                {verifications.chief && chiefSignature ? <img src={chiefSignature} className={signatureStyle} alt="Chief" /> : <div className="h-10"></div>}
                <div className="border-t border-slate-400 w-full mt-1"></div>
                <div className="text-[8px] font-bold uppercase text-slate-500">Chief Manager</div>
             </div>
             <div className="text-center w-32">
                {verifications.manager && signature ? <img src={signature} className={signatureStyle} alt="Mgr" /> : <div className="h-10"></div>}
                <div className="border-t border-slate-400 w-full mt-1"></div>
                <div className="text-[8px] font-bold uppercase text-slate-500">Manager</div>
             </div>
        </div>
      </div>
    );
  }
);
