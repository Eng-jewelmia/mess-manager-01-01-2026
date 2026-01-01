import React, { useState, useEffect } from 'react';
import { Member } from '../types';
import { PLACEHOLDER_AVATAR } from '../constants';

interface MemberRowProps {
  member: Member;
  index: number;
  isReadOnly: boolean;
  isAdmin: boolean;
  canAssignManager: boolean;
  canAssignChief: boolean;
  canEditStructure: boolean;
  onUpdate: (id: string, field: keyof Member, value: any) => void;
  onRemove: (id: string) => void;
  onImageUpload: (id: string, file: File) => void;
  onAssignManager: (id: string) => void; 
}

export const MemberRow: React.FC<MemberRowProps> = ({ member, index, isReadOnly, isAdmin, canAssignManager, canAssignChief, canEditStructure, onUpdate, onRemove, onImageUpload, onAssignManager }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    setIsUploading(false);
  }, [member.photo]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isReadOnly && e.target.files && e.target.files[0]) {
      setIsUploading(true);
      onImageUpload(member.id, e.target.files[0]);
    }
  };

  const handleManagerToggle = () => {
    if (!canAssignManager) return;
    if (member.isManager) {
        if (window.confirm(`Are you sure you want to REVOKE Manager access for ${member.name}?`)) {
            onUpdate(member.id, 'isManager', false);
        }
    } else {
        onAssignManager(member.id);
    }
  };

  const handleChiefToggle = () => {
    if (!canAssignChief) return;
    const action = member.isChief ? "REVOKE" : "PROMOTE to";
    if (window.confirm(`Are you sure you want to ${action} CHIEF MANAGER status for ${member.name}?`)) {
        onUpdate(member.id, 'isChief', !member.isChief);
    }
  };

  const isSystemAdmin = member.name.trim().includes("জুয়েল") || member.name.toLowerCase().includes("jewel");
  const hasBadge = member.isChief || member.isManager || isSystemAdmin;
  const isMealInvalid = member.meal < 0;
  const isDepositInvalid = member.deposit < 0;
  const isStructureReadOnly = isReadOnly || !canEditStructure;

  // Base container styles
  const containerClasses = `
    relative p-3 rounded-2xl mb-3 transition-all duration-300 shadow-sm group
    ${isSystemAdmin ? 'border-2 border-yellow-400 bg-gradient-to-r from-yellow-50 via-white to-yellow-50 dark:from-yellow-900/20 dark:via-slate-800 dark:to-yellow-900/20' : 
      member.isChief ? 'border-2 border-amber-500 bg-gradient-to-r from-amber-50 via-white to-amber-50 dark:from-amber-900/20 dark:via-slate-800 dark:to-amber-900/20' :
      member.isManager ? 'border-2 border-cyan-400 bg-gradient-to-r from-cyan-50 via-white to-cyan-50 dark:from-cyan-900/20 dark:via-slate-800 dark:to-cyan-900/20' :
      'border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-300 dark:hover:border-blue-500'}
  `;

  return (
    <div className={containerClasses}>
      
      {/* Mobile & Desktop Layout Container */}
      <div className="flex flex-row items-center gap-3 md:grid md:grid-cols-[25px_35px_1.5fr_1fr_0.8fr_0.8fr_auto_25px] md:gap-3">
        
        {/* Index & Avatar Group (Left side on mobile) */}
        <div className="flex items-center gap-2 md:contents">
            <span className={`text-center font-bold text-xs w-5 ${hasBadge ? 'text-slate-700 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`}>
                {String(index + 1).padStart(2, '0')}
            </span>
            
            <label className={`w-10 h-10 md:w-9 md:h-9 rounded-full border-2 overflow-hidden relative flex-shrink-0 transition-all shadow-sm ${!isReadOnly ? 'cursor-pointer active:scale-95' : ''} ${isSystemAdmin ? 'border-yellow-400' : member.isChief ? 'border-amber-500' : member.isManager ? 'border-cyan-400' : 'border-gray-200 dark:border-slate-600'}`}>
                <img src={member.photo || PLACEHOLDER_AVATAR} alt="User" className={`w-full h-full object-cover ${isUploading ? 'opacity-50 blur-[1px]' : ''}`} />
                {isUploading && <div className="absolute inset-0 flex items-center justify-center bg-black/30"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div></div>}
                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} disabled={isReadOnly || isUploading} />
            </label>
        </div>

        {/* Name & Phone (Middle on mobile) */}
        <div className="flex-1 min-w-0 md:contents">
            <div className="flex flex-col md:block">
                {/* Name Input */}
                <div className="relative flex items-center">
                    <input 
                        type="text" 
                        value={member.name}
                        onChange={(e) => onUpdate(member.id, 'name', e.target.value)}
                        readOnly={isStructureReadOnly}
                        className={`w-full py-0 md:py-1.5 bg-transparent font-bold text-sm md:text-sm text-slate-800 dark:text-slate-100 truncate focus:outline-none ${!isStructureReadOnly ? 'border-b border-dashed border-slate-300' : ''}`}
                    />
                    {/* Badges */}
                    <div className="flex items-center gap-1 ml-1">
                        {isSystemAdmin && <i className="fas fa-crown text-yellow-500 text-[10px] animate-pulse"></i>}
                        {member.isChief && !isSystemAdmin && <i className="fas fa-star text-amber-500 text-[10px]"></i>}
                        {member.isManager && !isSystemAdmin && <i className="fas fa-user-clock text-cyan-500 text-[10px]"></i>}
                    </div>
                </div>
                
                {/* Phone Input */}
                <input 
                    type="text" 
                    value={member.phone}
                    onChange={(e) => onUpdate(member.id, 'phone', e.target.value)}
                    placeholder="No Mobile"
                    readOnly={isStructureReadOnly}
                    className="w-full text-[10px] md:text-xs text-slate-500 dark:text-slate-400 font-mono bg-transparent focus:outline-none truncate mt-0.5"
                />
            </div>
        </div>

        {/* Inputs & Actions (Right side on mobile) */}
        <div className="flex items-center gap-2 md:contents">
            
            {/* Meal & Deposit Inputs - Grid on Mobile */}
            <div className="grid grid-cols-2 gap-2 md:contents w-32 md:w-auto">
                <div className="relative">
                    <input 
                        type="number" 
                        value={member.meal}
                        onChange={(e) => onUpdate(member.id, 'meal', parseFloat(e.target.value) || 0)}
                        step="0.5" min="0" readOnly={isReadOnly}
                        className={`w-full h-8 md:py-1.5 px-1 text-center rounded-lg font-bold text-sm bg-slate-50 dark:bg-slate-900/50 border transition-all ${isMealInvalid ? 'border-red-400 text-red-600' : 'border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-100'} ${isReadOnly ? 'opacity-80' : 'focus:ring-2 focus:ring-blue-400 focus:border-blue-400'}`}
                        onFocus={(e) => !isReadOnly && e.target.select()}
                    />
                    <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[8px] text-slate-400 pointer-events-none md:hidden">M</span>
                </div>
                <div className="relative">
                    <input 
                        type="number" 
                        value={member.deposit}
                        onChange={(e) => onUpdate(member.id, 'deposit', parseFloat(e.target.value) || 0)}
                        min="0" readOnly={isReadOnly}
                        className={`w-full h-8 md:py-1.5 px-1 text-center rounded-lg font-bold text-sm bg-slate-50 dark:bg-slate-900/50 border transition-all ${isDepositInvalid ? 'border-red-400 text-red-600' : 'border-slate-200 dark:border-slate-600 text-emerald-600 dark:text-emerald-400'} ${isReadOnly ? 'opacity-80' : 'focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400'}`}
                        onFocus={(e) => !isReadOnly && e.target.select()}
                    />
                    <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[8px] text-slate-400 pointer-events-none md:hidden">৳</span>
                </div>
            </div>

            {/* Action Buttons (Hidden on mobile by default, shown in details or smaller icons) */}
            <div className="hidden md:flex justify-center gap-1">
                <button className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${canAssignChief ? 'hover:bg-amber-100 text-amber-500' : 'hidden'} ${member.isChief ? 'bg-amber-100' : 'text-slate-300'}`} onClick={handleChiefToggle}><i className="fas fa-star text-xs"></i></button>
                <button className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${canAssignManager ? 'hover:bg-cyan-100 text-cyan-600' : 'opacity-20'} ${member.isManager ? 'bg-cyan-100' : 'text-slate-300'}`} onClick={handleManagerToggle} disabled={!canAssignManager}><i className="fas fa-crown text-xs"></i></button>
            </div>

            {/* Trash / Expand Button */}
            <div className="flex flex-col gap-1">
                 <button 
                    onClick={() => setShowDetails(!showDetails)}
                    className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 md:bg-transparent md:hover:bg-slate-100"
                >
                    <i className={`fas fa-chevron-${showDetails ? 'up' : 'down'} text-[10px]`}></i>
                </button>
            </div>
        </div>
      </div>

      {/* Expanded Details Section */}
      {showDetails && (
         <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 animate-fade-in-up">
             <div className="flex flex-wrap gap-2 items-center justify-between">
                 <div className="flex gap-2">
                    {/* Mobile Only Action Buttons */}
                    <button onClick={handleManagerToggle} disabled={!canAssignManager} className={`md:hidden px-3 py-1 rounded-lg text-xs font-bold border flex items-center gap-1 ${member.isManager ? 'bg-cyan-100 border-cyan-200 text-cyan-700' : 'border-slate-200 text-slate-400'}`}>
                        <i className="fas fa-crown"></i> Manager
                    </button>
                    <button onClick={handleChiefToggle} disabled={!canAssignChief} className={`md:hidden px-3 py-1 rounded-lg text-xs font-bold border flex items-center gap-1 ${member.isChief ? 'bg-amber-100 border-amber-200 text-amber-700' : 'border-slate-200 text-slate-400'}`}>
                        <i className="fas fa-star"></i> Chief
                    </button>
                 </div>
                 
                 <div className="flex items-center gap-2 ml-auto">
                     <span className={`text-xs font-bold px-2 py-1 rounded ${member.isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                         {member.isPaid ? 'PAID' : 'UNPAID'}
                     </span>
                     {!isStructureReadOnly && (
                         <button onClick={() => onRemove(member.id)} className="bg-red-50 hover:bg-red-100 text-red-500 p-2 rounded-lg transition-colors">
                             <i className="fas fa-trash-alt"></i>
                         </button>
                     )}
                 </div>
             </div>
             <div className="mt-2 text-[10px] text-slate-400 font-mono text-center">ID: {member.id}</div>
         </div>
      )}
    </div>
  );
};