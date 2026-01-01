import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import { CalculationResult, Member, FixedCosts } from '../types';
import { PLACEHOLDER_AVATAR } from '../constants';

interface DashboardViewProps {
  result: CalculationResult | null;
  members: Member[];
  fixedCosts: FixedCosts;
  bazaarTotal: number;
  pendingDues: number;
  onCardClick: () => void;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export const DashboardView: React.FC<DashboardViewProps> = ({ result, members, fixedCosts, bazaarTotal, pendingDues, onCardClick }) => {
  
  // Data Preparation
  const costData = [
    { name: 'Meal Cost', value: bazaarTotal },
    { name: 'Rent', value: fixedCosts.rent },
    { name: 'Utility/Bills', value: fixedCosts.utility + fixedCosts.wifi + fixedCosts.gas + fixedCosts.maid + fixedCosts.masala }
  ].filter(d => d.value > 0);

  const memberMealData = members.map(m => ({
    name: m.name.split(' ')[0],
    meals: m.meal,
    deposit: m.deposit
  })).sort((a,b) => b.meals - a.meals).slice(0, 10);

  const activeMembersCount = members.filter(m => m.meal > 0 || m.deposit > 0).length;
  const hasData = bazaarTotal > 0 || fixedCosts.rent > 0 || activeMembersCount > 0;

  const membersWithDues = result 
    ? result.members.filter(m => m.balance < -1 && !m.isPaid)
    : [];

  const StatCard = ({ title, value, sub, gradient, icon, animate = false, isHighlight = false }: any) => (
      <div 
        onClick={onCardClick}
        className={`relative overflow-hidden rounded-2xl p-4 md:p-5 text-white shadow-lg md:shadow-xl transition-all duration-300 active:scale-95 md:hover:scale-[1.03] cursor-pointer group border border-white/10 ${gradient} ${isHighlight ? 'ring-2 md:ring-4 ring-white/20' : ''}`}
      >
          <div className="absolute -right-4 -bottom-4 md:-right-6 md:-bottom-6 opacity-20 group-hover:opacity-30 transition-opacity transform rotate-12">
              <i className={`fas ${icon} text-6xl md:text-8xl`}></i>
          </div>
          <div className="relative z-10">
              <div className="text-[10px] md:text-xs font-bold uppercase tracking-wider opacity-90 mb-1 flex items-center gap-1">
                  {title} {isHighlight && <i className="fas fa-star text-yellow-300 animate-spin-slow"></i>}
              </div>
              <div className="text-2xl md:text-4xl font-black tracking-tight">{value} <span className="text-xs md:text-base font-medium opacity-80">{sub}</span></div>
              {animate && <div className="absolute top-2 right-2 w-2 h-2 md:w-3 md:h-3 bg-white rounded-full animate-ping"></div>}
          </div>
      </div>
  );

  return (
    <div className="space-y-6 md:space-y-8 tab-content animate-fade-in-up pb-24 md:pb-20">
        
        {/* --- LIVE DUES TICKER --- */}
        {membersWithDues.length > 0 && (
            <div className="w-full bg-slate-900 rounded-xl overflow-hidden shadow-xl border border-slate-700 relative h-16 md:h-20 flex items-center">
                <div className="absolute left-0 top-0 bottom-0 bg-red-600 z-20 flex items-center px-4 md:px-6 shadow-[4px_0_10px_rgba(0,0,0,0.5)]">
                    <div className="flex flex-col items-center">
                        <span className="text-white font-black uppercase text-[9px] md:text-xs tracking-widest">Pending</span>
                        <span className="text-white font-black uppercase text-sm md:text-lg leading-none">DUES</span>
                    </div>
                    <div className="ml-2 w-1.5 h-1.5 md:w-2 md:h-2 bg-white rounded-full animate-ping"></div>
                </div>
                <div className="w-full h-full flex items-center overflow-hidden">
                    <div className="animate-marquee whitespace-nowrap flex items-center pl-24 md:pl-32">
                        {membersWithDues.map((m, idx) => (
                            <div key={m.id} className="inline-flex items-center gap-2 md:gap-3 bg-slate-800/50 border border-slate-700/50 rounded-full pr-4 md:pr-6 pl-1.5 md:pl-2 py-1 mr-4 md:mr-6 backdrop-blur-sm">
                                <img src={m.photo || PLACEHOLDER_AVATAR} className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-red-500 object-cover" alt={m.name} />
                                <div className="flex flex-col">
                                    <span className="text-slate-200 font-bold text-xs md:text-sm leading-none">{m.name}</span>
                                    <span className="text-red-400 font-mono font-black text-[10px] md:text-xs">{Math.round(Math.abs(m.balance))} Tk</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}

        {/* Quick Stats Cards - 2 Columns on Mobile for better density */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 md:gap-5">
            <div className="col-span-2 sm:col-span-1">
                <StatCard 
                    title="Meal Rate" 
                    value={result?.stats.mealRate.toFixed(2) || '0.00'} 
                    sub="Tk" 
                    gradient="bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800" 
                    icon="fa-chart-line"
                    isHighlight={true}
                    animate={true}
                />
            </div>
            <StatCard title="Pending" value={pendingDues} sub="Mem" gradient="bg-gradient-to-br from-rose-500 to-red-600" icon="fa-exclamation-circle" animate={pendingDues > 0} />
            <StatCard title="Active" value={activeMembersCount} sub="Mem" gradient="bg-gradient-to-br from-blue-500 to-cyan-600" icon="fa-users" />
            <StatCard title="Deposit" value={members.reduce((a,b) => a+b.deposit, 0).toLocaleString()} sub="Tk" gradient="bg-gradient-to-br from-emerald-500 to-teal-600" icon="fa-wallet" />
            <div className="col-span-2 sm:col-span-1">
                <StatCard title="Total Meals" value={result?.stats.totalMeals || 0} sub="M" gradient="bg-gradient-to-br from-amber-500 to-orange-600" icon="fa-utensils" />
            </div>
        </div>

        {/* Charts Section */}
        {hasData ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                <div className="bg-white dark:bg-slate-800 p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-[350px] md:h-[400px]">
                    <h3 className="text-sm md:text-lg font-bold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
                        <span className="w-6 h-6 md:w-8 md:h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600"><i className="fas fa-wallet text-xs md:text-sm"></i></span>
                        Cost Distribution
                    </h3>
                    <div className="w-full flex-1 -ml-2">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={costData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                                    {costData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff', borderRadius: '12px', fontSize: '12px' }} />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{fontSize: '11px'}} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-[350px] md:h-[400px]">
                    <h3 className="text-sm md:text-lg font-bold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
                        <span className="w-6 h-6 md:w-8 md:h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600"><i className="fas fa-chart-bar text-xs md:text-sm"></i></span>
                        Top Meals
                    </h3>
                    <div className="w-full flex-1 -ml-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={memberMealData} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false} />
                                <XAxis dataKey="name" tick={{fontSize: 10, fill: '#64748b', fontWeight: 600}} axisLine={false} tickLine={false} interval={0} />
                                <YAxis tick={{fontSize: 10, fill: '#64748b'}} axisLine={false} tickLine={false} />
                                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff', borderRadius: '12px', fontSize: '12px' }} />
                                <Bar dataKey="meals" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        ) : (
            <div className="bg-slate-100 dark:bg-slate-800/50 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 md:p-16 text-center">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 text-2xl md:text-3xl">
                    <i className="fas fa-chart-pie"></i>
                </div>
                <p className="text-slate-600 dark:text-slate-300 font-bold text-base md:text-lg">No Analytics Data</p>
            </div>
        )}
    </div>
  );
};