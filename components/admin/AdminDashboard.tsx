
import React, { useState } from 'react';
import { Users, TrendingUp, Activity, DollarSign, ChevronDown } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [dashboardGrade, setDashboardGrade] = useState('All Grades');
  const [timeRange, setTimeRange] = useState('This Year');
  const [isGradeDropdownOpen, setIsGradeDropdownOpen] = useState(false);
  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
       <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Dashboard</h2>
            <p className="text-gray-500 text-sm">Overview & Performance</p>
          </div>
          <div className="flex gap-2 z-30">
             <div className="relative">
                <button 
                    onClick={() => {
                        setIsGradeDropdownOpen(!isGradeDropdownOpen);
                        setIsTimeDropdownOpen(false);
                    }}
                    className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-xs font-bold text-gray-600 flex items-center gap-1 shadow-sm hover:bg-gray-50 active:bg-gray-100 transition-colors"
                >
                    {dashboardGrade} <ChevronDown className={`w-3 h-3 transition-transform ${isGradeDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {isGradeDropdownOpen && (
                    <div className="absolute top-full right-0 mt-2 w-32 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        {['All Grades', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9'].map((g) => (
                            <button
                                key={g}
                                onClick={() => {
                                    setDashboardGrade(g);
                                    setIsGradeDropdownOpen(false);
                                }}
                                className={`w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-gray-50 transition-colors ${dashboardGrade === g ? 'text-blue-600 bg-blue-50' : 'text-gray-600'}`}
                            >
                                {g}
                            </button>
                        ))}
                    </div>
                )}
             </div>

             <div className="relative">
                <button 
                    onClick={() => {
                        setIsTimeDropdownOpen(!isTimeDropdownOpen);
                        setIsGradeDropdownOpen(false);
                    }}
                    className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-xs font-bold text-gray-600 flex items-center gap-1 shadow-sm hover:bg-gray-50 active:bg-gray-100 transition-colors"
                >
                    {timeRange} <ChevronDown className={`w-3 h-3 transition-transform ${isTimeDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {isTimeDropdownOpen && (
                    <div className="absolute top-full right-0 mt-2 w-32 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        {['This Year', 'Last Year', 'Last 30 Days', 'Last 7 Days'].map((t) => (
                            <button
                                key={t}
                                onClick={() => {
                                    setTimeRange(t);
                                    setIsTimeDropdownOpen(false);
                                }}
                                className={`w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-gray-50 transition-colors ${timeRange === t ? 'text-blue-600 bg-blue-50' : 'text-gray-600'}`}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                )}
             </div>
          </div>
       </div>

       <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 -mx-5 px-5">
          <div className="bg-blue-500 rounded-2xl p-5 text-white shadow-lg shadow-blue-200 relative overflow-hidden min-w-[160px] w-[48%] flex-shrink-0 snap-start">
             <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8"></div>
             <p className="text-blue-100 text-xs font-bold uppercase tracking-wider mb-1">Total Users</p>
             <h3 className="text-4xl font-black mb-4">5,000</h3>
             <div className="inline-flex items-center gap-1 bg-white/20 px-2 py-1 rounded-lg text-xs font-medium backdrop-blur-sm">
                <TrendingUp className="w-3 h-3" /> +12% vs last month
             </div>
             <Users className="absolute top-5 right-5 w-8 h-8 text-blue-200 opacity-50" />
          </div>

          <div className="bg-emerald-500 rounded-2xl p-5 text-white shadow-lg shadow-emerald-200 relative overflow-hidden min-w-[160px] w-[48%] flex-shrink-0 snap-start">
             <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8"></div>
             <p className="text-emerald-100 text-xs font-bold uppercase tracking-wider mb-1">Paid Users</p>
             <h3 className="text-4xl font-black mb-4">3,200</h3>
             <div className="inline-flex items-center gap-1 bg-white/20 px-2 py-1 rounded-lg text-xs font-medium backdrop-blur-sm">
                Active Subscriptions
             </div>
             <Activity className="absolute top-5 right-5 w-8 h-8 text-emerald-200 opacity-50" />
          </div>

          <div className="bg-purple-500 rounded-2xl p-5 text-white shadow-lg shadow-purple-200 relative overflow-hidden min-w-[160px] w-[48%] flex-shrink-0 snap-start">
             <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8"></div>
             <p className="text-purple-100 text-xs font-bold uppercase tracking-wider mb-1">Total Revenue</p>
             <h3 className="text-4xl font-black mb-4">KSh 1.5M</h3>
             <div className="inline-flex items-center gap-1 bg-white/20 px-2 py-1 rounded-lg text-xs font-medium backdrop-blur-sm">
                <TrendingUp className="w-3 h-3" /> +8% vs last month
             </div>
             <DollarSign className="absolute top-5 right-5 w-8 h-8 text-purple-200 opacity-50" />
          </div>
       </div>

       {/* Growth Chart */}
       <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-6">
             <div>
                <h3 className="font-bold text-lg text-slate-900">User Growth</h3>
                <p className="text-gray-400 text-xs">Month on Month</p>
             </div>
             <div className="p-2 bg-blue-50 rounded-full text-blue-600">
                <Users className="w-5 h-5" />
             </div>
          </div>
          
          <div className="h-40 w-full relative mb-2">
             <svg viewBox="0 0 100 40" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                <defs>
                   <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#818cf8" stopOpacity="0.5" />
                      <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
                   </linearGradient>
                </defs>
                <path d="M0 40 L0 35 Q 20 32 40 25 T 100 10 V 40 Z" fill="url(#chartGradient)" />
                <path d="M0 35 Q 20 32 40 25 T 100 10" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" />
             </svg>
          </div>
          <div className="flex justify-between text-xs text-gray-400 font-bold px-1">
              <span>Jan</span>
              <span>Mar</span>
              <span>May</span>
              <span>Jul</span>
              <span>Sep</span>
              <span>Nov</span>
          </div>
       </div>
    </div>
  );
};

export default AdminDashboard;
