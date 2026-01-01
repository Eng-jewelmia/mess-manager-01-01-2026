
import { forwardRef } from 'react';
import { CalculatedMember, FixedCosts } from '../types';
import { PLACEHOLDER_AVATAR } from '../constants';

interface PaidStatementCardProps {
  member: CalculatedMember | null;
  monthYear: string;
  adminPhoto: string;
  adminSignature: string;
  managerSignature: string;
  fixedCosts: FixedCosts;
}

export const PaidStatementCard = forwardRef<HTMLDivElement, PaidStatementCardProps>(
  ({ member, monthYear, adminPhoto, adminSignature, managerSignature, fixedCosts }, ref) => {
    if (!member) return null;

    const signatureStyle = "mix-blend-multiply block mx-auto contrast-125 max-w-[120px]";
    const currentDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

    // Calculate total amount paid (Total Cost - any positive balance remains, but usually Paid means they settled the payable amount)
    // If balance was negative (Payable), they paid that amount + any deposit they had already given.
    // Basically, Total Cost is what they paid in total (Deposit + Final Payment).
    const totalAmount = Math.round(member.totalCost); 
    const finalPayment = Math.round(Math.abs(member.balance));

    return (
      <div 
        ref={ref} 
        className="w-[794px] h-[560px] bg-white text-slate-900 relative box-border p-12 font-sans flex flex-col border-8 border-double border-slate-100"
        style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}
      >
        {/* Watermark */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
            <i className="fas fa-check-circle text-[300px] text-slate-900"></i>
        </div>

        {/* Header */}
        <div className="flex justify-between items-start border-b-2 border-slate-800 pb-4 mb-6 relative z-10">
            <div className="flex items-center gap-4">
                <img src={adminPhoto} className="w-16 h-16 rounded-full border-2 border-slate-800 object-cover" alt="Admin" />
                <div>
                    <h1 className="text-3xl font-black uppercase text-slate-900 tracking-tighter leading-none">Happy Family</h1>
                    <p className="text-xs font-bold tracking-[0.4em] text-emerald-600 uppercase mt-1">Mess Management Pro</p>
                </div>
            </div>
            <div className="text-right">
                <div className="bg-emerald-600 text-white px-4 py-1 rounded-sm uppercase tracking-widest text-sm font-bold shadow-sm inline-block mb-1">
                    Money Receipt
                </div>
                <div className="text-xs font-mono text-slate-500">Date: {currentDate}</div>
            </div>
        </div>

        {/* Content */}
        <div className="flex-1 relative z-10">
            <div className="flex justify-between items-center bg-slate-50 p-6 rounded-xl border border-slate-200 mb-6">
                <div>
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Received From</span>
                    <h2 className="text-2xl font-black text-slate-800">{member.name}</h2>
                    <p className="text-sm font-mono text-slate-500">{member.phone}</p>
                </div>
                <div className="text-right">
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">For The Month Of</span>
                    <h2 className="text-2xl font-black text-slate-800">{monthYear}</h2>
                    <div className="text-xs text-emerald-600 font-bold uppercase mt-1 flex items-center justify-end gap-1">
                        <i className="fas fa-check-circle"></i> Dues Cleared
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-6">
                <div>
                    <h3 className="text-xs font-black uppercase text-slate-500 border-b border-slate-200 pb-1 mb-2">Payment Details</h3>
                    <ul className="space-y-2 text-sm">
                        <li className="flex justify-between">
                            <span className="text-slate-600">Total Meal Cost</span>
                            <span className="font-mono font-bold">{Math.round(member.mealCost)}</span>
                        </li>
                        <li className="flex justify-between">
                            <span className="text-slate-600">Fixed Cost Share</span>
                            <span className="font-mono font-bold">{Math.round(member.fixedCostShare)}</span>
                        </li>
                        <li className="flex justify-between border-t border-dashed border-slate-300 pt-1 mt-1">
                            <span className="font-bold text-slate-800">Grand Total</span>
                            <span className="font-mono font-black text-slate-900">{totalAmount}</span>
                        </li>
                    </ul>
                </div>
                <div>
                    <h3 className="text-xs font-black uppercase text-slate-500 border-b border-slate-200 pb-1 mb-2">Settlement</h3>
                    <ul className="space-y-2 text-sm">
                        <li className="flex justify-between">
                            <span className="text-slate-600">Deposit Paid</span>
                            <span className="font-mono font-bold text-emerald-600">(-) {member.deposit}</span>
                        </li>
                        <li className="flex justify-between">
                            <span className="text-slate-600">Final Due Cleared</span>
                            <span className="font-mono font-bold text-emerald-600">(-) {finalPayment}</span>
                        </li>
                        <li className="flex justify-between border-t border-dashed border-slate-300 pt-1 mt-1">
                            <span className="font-bold text-slate-800">Remaining Due</span>
                            <span className="font-mono font-black text-slate-900">0</span>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="text-center mt-4">
                <p className="text-xs text-slate-400 italic">This is a system generated receipt and marks full settlement for the mentioned month.</p>
            </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-end pt-4 mt-auto relative z-10">
             <div className="text-center w-32">
                <img src={adminSignature} className={signatureStyle} alt="Admin" />
                <div className="border-t border-slate-400 w-full mt-1"></div>
                <div className="text-[8px] font-bold uppercase text-slate-500 mt-1">Admin Signature</div>
             </div>
             <div className="text-center w-32">
                <img src={managerSignature} className={signatureStyle} alt="Mgr" />
                <div className="border-t border-slate-400 w-full mt-1"></div>
                <div className="text-[8px] font-bold uppercase text-slate-500 mt-1">Manager Signature</div>
             </div>
        </div>
      </div>
    );
  }
);
