import React from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  notifications?: {
      members?: number;
      report?: number;
  };
  language: Language;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab, notifications, language }) => {
  const t = TRANSLATIONS[language];

  const tabs = [
    { id: 'dashboard', label: t.dashboard, icon: 'fa-chart-pie' },
    { id: 'members', label: t.members, icon: 'fa-users', badge: notifications?.members },
    { id: 'bazaar', label: t.bazaar, icon: 'fa-shopping-basket' },
    { id: 'mealchart', label: t.mealChart, icon: 'fa-utensils' },
    { id: 'report', label: t.report, icon: 'fa-file-invoice', badge: notifications?.report },
  ];

  return (
    <>
      {/* Mobile Bottom Navigation (Glassmorphism & Safe Area) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 z-[100] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <div className="flex justify-around items-center h-16 px-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300 relative rounded-xl active:scale-90 ${
                activeTab === tab.id
                  ? 'text-primary dark:text-blue-400'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              <div className={`text-xl transition-all duration-300 ${activeTab === tab.id ? 'transform -translate-y-1 scale-110 drop-shadow-md' : ''}`}>
                 <i className={`fas ${tab.icon}`}></i>
              </div>
              <span className={`text-[9px] font-bold uppercase tracking-wide transition-opacity ${activeTab === tab.id ? 'opacity-100' : 'opacity-70'}`}>
                  {tab.label}
              </span>
              
              {/* Active Indicator Dot */}
              {activeTab === tab.id && (
                  <span className="absolute bottom-1 w-1 h-1 bg-primary dark:bg-blue-400 rounded-full"></span>
              )}

              {/* Notification Badge */}
              {tab.badge && tab.badge > 0 && (
                <span className="absolute top-2 right-3 md:right-8 bg-red-600 text-white text-[9px] font-bold px-1 min-w-[16px] h-4 flex items-center justify-center rounded-full animate-bounce border-2 border-white dark:border-slate-900 shadow-sm z-10">
                    {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Sidebar / Top Nav Integration */}
      <div className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-900/50 p-1 rounded-lg">
          {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${
                    activeTab === tab.id 
                    ? 'bg-white dark:bg-slate-700 text-primary dark:text-white shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                  <i className={`fas ${tab.icon}`}></i>
                  {tab.label}
                  {tab.badge && tab.badge > 0 && (
                      <span className="bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-full">{tab.badge}</span>
                  )}
              </button>
          ))}
      </div>
    </>
  );
};