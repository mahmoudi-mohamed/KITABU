
import React, { useState } from 'react';
import { ArrowLeft, Calendar, ChevronRight, CheckCircle2, Clock, Calculator, Beaker, BookOpen, Globe, Languages, Filter } from 'lucide-react';
import { Assignment } from '../types';

interface HomeworkListProps {
  assignments: Assignment[];
  onBack: () => void;
  onStartAssignment: (assignment: Assignment) => void;
}

const getSubjectConfig = (subject: string) => {
  const s = subject.toLowerCase();
  if (s.includes('math')) return { color: 'text-blue-700', bg: 'bg-blue-100', border: 'border-blue-200', icon: <Calculator className="w-4 h-4" /> };
  if (s.includes('science')) return { color: 'text-emerald-700', bg: 'bg-emerald-100', border: 'border-emerald-200', icon: <Beaker className="w-4 h-4" /> };
  if (s.includes('english')) return { color: 'text-pink-700', bg: 'bg-pink-100', border: 'border-pink-200', icon: <BookOpen className="w-4 h-4" /> };
  if (s.includes('social')) return { color: 'text-orange-700', bg: 'bg-orange-100', border: 'border-orange-200', icon: <Globe className="w-4 h-4" /> };
  if (s.includes('kiswahili')) return { color: 'text-purple-700', bg: 'bg-purple-100', border: 'border-purple-200', icon: <Languages className="w-4 h-4" /> };
  return { color: 'text-gray-700', bg: 'bg-gray-100', border: 'border-gray-200', icon: <BookOpen className="w-4 h-4" /> };
};

const HomeworkList: React.FC<HomeworkListProps> = ({ assignments, onBack, onStartAssignment }) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const filteredAssignments = assignments
    .filter(a => {
        if (filter === 'all') return true;
        return a.status === filter;
    })
    .sort((a, b) => {
      // Pending first, then by date
      if (a.status === b.status) {
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return a.status === 'pending' ? -1 : 1;
    });

  const pendingCount = assignments.filter(a => a.status === 'pending').length;

  return (
    <div className="fixed inset-0 z-[60] bg-[#F2F2F7] flex flex-col animate-in slide-in-from-right duration-300 font-sans">
       
      {/* Sticky Header */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-gray-200/50 sticky top-0 z-20">
        <div className="px-4 py-3 flex items-center justify-between">
            <button 
                onClick={onBack} 
                className="flex items-center gap-1 text-blue-700 hover:text-blue-800 active:opacity-60 transition-opacity p-1 -ml-1"
            >
                <ArrowLeft className="w-6 h-6" />
                <span className="text-base font-bold">Back</span>
            </button>
            
            <h1 className="text-base font-semibold text-gray-900">Homework</h1>
            
            <div className="w-10"></div> {/* Spacer for balance */}
        </div>

        {/* Filter Tabs */}
        <div className="px-4 pb-3">
            <div className="bg-[#767680]/15 p-0.5 rounded-lg flex">
                <button 
                    onClick={() => setFilter('all')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-[7px] shadow-sm transition-all ${filter === 'all' ? 'bg-white text-gray-900' : 'bg-transparent text-gray-600 shadow-none'}`}
                >
                    All
                </button>
                <button 
                    onClick={() => setFilter('pending')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-[7px] shadow-sm transition-all ${filter === 'pending' ? 'bg-white text-gray-900' : 'bg-transparent text-gray-600 shadow-none'}`}
                >
                    Pending <span className="ml-1 opacity-60">({pendingCount})</span>
                </button>
                <button 
                    onClick={() => setFilter('completed')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-[7px] shadow-sm transition-all ${filter === 'completed' ? 'bg-white text-gray-900' : 'bg-transparent text-gray-600 shadow-none'}`}
                >
                    Done
                </button>
            </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {filteredAssignments.length > 0 ? (
            filteredAssignments.map(assignment => {
                const config = getSubjectConfig(assignment.subject);
                const isCompleted = assignment.status === 'completed';

                return (
                    <button 
                        key={assignment.id}
                        onClick={() => onStartAssignment(assignment)}
                        className={`
                            w-full text-left group
                            bg-white rounded-2xl p-5
                            border border-gray-200
                            shadow-sm hover:shadow-md hover:border-blue-200
                            transition-all duration-300 active:scale-[0.99]
                            flex flex-col gap-3 relative overflow-hidden
                        `}
                    >
                        {/* Status Strip */}
                        {isCompleted && (
                            <div className="absolute top-0 left-0 bottom-0 w-1 bg-green-500"></div>
                        )}

                        {/* Top Row: Subject & Due Date */}
                        <div className="flex items-center justify-between w-full">
                            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${config.bg} ${config.color} border ${config.border}`}>
                                {config.icon}
                                <span>{assignment.subject}</span>
                            </div>
                            
                            <div className={`flex items-center gap-1.5 text-xs font-bold ${isCompleted ? 'text-green-700' : 'text-gray-500'}`}>
                                {isCompleted ? (
                                    <>
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        <span>Completed</span>
                                    </>
                                ) : (
                                    <>
                                        <Clock className="w-3.5 h-3.5" />
                                        <span>Due {assignment.dueDate}</span>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Middle: Title & Desc */}
                        <div>
                            <h3 className={`text-base font-bold text-gray-900 leading-tight mb-1 group-hover:text-blue-700 transition-colors ${isCompleted ? 'line-through text-gray-400' : ''}`}>
                                {assignment.title}
                            </h3>
                            <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed font-medium">
                                {assignment.description}
                            </p>
                        </div>

                        {/* Bottom: Action / Score */}
                        <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-1">
                             <div className="text-xs font-bold text-gray-500">
                                {assignment.questions.length} Questions
                             </div>

                             {isCompleted ? (
                                 <div className="flex items-center gap-1 bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold">
                                     <span>Score: {assignment.score}%</span>
                                 </div>
                             ) : (
                                 <div className="flex items-center gap-1 text-blue-700 text-xs font-bold group-hover:translate-x-1 transition-transform">
                                     <span>Start Assignment</span>
                                     <ChevronRight className="w-4 h-4" />
                                 </div>
                             )}
                        </div>
                    </button>
                )
            })
        ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-gray-900 font-bold text-lg">All caught up!</h3>
                <p className="font-medium text-gray-500 text-sm">No homework found in this filter.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default HomeworkList;
