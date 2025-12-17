
import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Lock, ChevronDown, ChevronUp, CheckCircle2, List, Layout } from 'lucide-react';
import { LearningStrand, SubStrand } from '../types';

interface LetsLearnListProps {
  strands: LearningStrand[];
  onBack: () => void;
  onSelectSubStrand: (subStrand: SubStrand) => void;
  subjectName: string;
  gradeLevel: string;
}

const LetsLearnList: React.FC<LetsLearnListProps> = ({ 
  strands, 
  onBack, 
  onSelectSubStrand,
  subjectName,
  gradeLevel
}) => {
  // Track expanded state for each strand (default to all expanded or just first)
  const [expandedStrands, setExpandedStrands] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    strands.forEach((s, i) => { initial[s.id] = true; }); // Default expand all
    return initial;
  });

  const toggleStrand = (strandId: string) => {
    setExpandedStrands(prev => ({ ...prev, [strandId]: !prev[strandId] }));
  };

  const renderSubStrandCard = (sub: SubStrand) => {
    const isActive = !sub.isLocked && !sub.isCompleted;
    const isLocked = sub.isLocked;
    const isDone = sub.isCompleted;

    return (
        <div 
            key={sub.id} 
            className={`
                relative bg-white rounded-2xl p-5 shadow-sm border transition-all duration-300
                ${isActive ? 'border-l-4 border-l-orange-400 border-gray-100 scale-[1.01] shadow-md z-10' : 'border-gray-100'}
                ${isLocked ? 'opacity-70 grayscale-[0.5]' : ''}
            `}
        >
            <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                    {isLocked && (
                        <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-500 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">
                            <Lock className="w-3 h-3" /> Locked
                        </span>
                    )}
                    {isDone && (
                        <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">
                            <CheckCircle2 className="w-3 h-3" /> Completed
                        </span>
                    )}
                     <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-1 rounded-full uppercase">
                        {sub.type}
                    </span>
                </div>
            </div>

            <h3 className={`font-semibold text-base mb-3 leading-snug ${isLocked ? 'text-gray-400' : 'text-gray-800'}`}>
                {sub.number && <span className="mr-2 text-gray-400 font-mono text-sm">{sub.number}</span>}
                {sub.title}
            </h3>

            {!isLocked && (
                <button 
                    onClick={() => onSelectSubStrand(sub)}
                    className={`
                        w-full py-2.5 rounded-xl font-bold text-sm shadow-sm transition-transform active:scale-[0.98] border
                        ${isDone 
                            ? 'bg-white border-green-200 text-green-600 hover:bg-green-50' 
                            : 'bg-blue-600 border-transparent text-white hover:bg-blue-700 shadow-blue-200'
                        }
                    `}
                >
                    {isDone ? 'Review Lesson' : 'Start Lesson'}
                </button>
            )}
        </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#f3f6f8] flex flex-col animate-in slide-in-from-right duration-300 font-sans">
      
      {/* Top Header */}
      <div className="bg-white border-b border-gray-200 pt-4 pb-4 px-4 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center justify-between mb-1">
            <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors text-gray-600">
                <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex flex-col items-center">
                <h1 className="text-lg font-extrabold text-gray-900 tracking-tight">Curriculum</h1>
                <span className="text-xs text-gray-500 font-medium">{gradeLevel} • {subjectName}</span>
            </div>
            <div className="w-8"></div>
        </div>
      </div>

      {/* Main Content List */}
      <div className="flex-1 overflow-y-auto px-4 py-6 z-10 relative space-y-8">
        
        {strands.length > 0 ? (
            strands.map((strand, index) => {
                const isExpanded = expandedStrands[strand.id];
                const completedCount = strand.subStrands.filter(s => s.isCompleted).length;
                const totalSub = strand.subStrands.length;
                const progress = totalSub > 0 ? (completedCount / totalSub) * 100 : 0;

                return (
                    <div key={strand.id} className="relative">
                        {/* Connecting Line */}
                        {index !== strands.length - 1 && (
                            <div className="absolute left-[27px] top-12 bottom-[-32px] w-0.5 bg-gray-200 z-0"></div>
                        )}

                        {/* Strand Header Card */}
                        <div 
                            className={`
                                relative z-10 bg-white rounded-2xl border transition-all duration-300 overflow-hidden
                                ${isExpanded ? 'shadow-md border-blue-100 ring-1 ring-blue-100' : 'shadow-sm border-gray-200'}
                            `}
                        >
                            <div 
                                onClick={() => toggleStrand(strand.id)}
                                className="p-5 flex items-start gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                            >
                                {/* Strand Number Bubble */}
                                <div className={`
                                    w-14 h-14 rounded-xl flex items-center justify-center text-lg font-black shrink-0 shadow-sm
                                    ${progress === 100 ? 'bg-green-100 text-green-600' : 'bg-blue-600 text-white'}
                                `}>
                                    {strand.number || index + 1}
                                </div>

                                <div className="flex-1 min-w-0 pt-0.5">
                                    <div className="flex items-center justify-between mb-1">
                                        <h2 className="text-lg font-bold text-gray-900 leading-tight truncate pr-2">
                                            {strand.title}
                                        </h2>
                                        {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                                    </div>
                                    <p className="text-sm text-gray-500 line-clamp-1 mb-2">
                                        {strand.subTitle || `${totalSub} Topics in this strand`}
                                    </p>
                                    
                                    {/* Mini Progress Bar */}
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                            <div 
                                                className={`h-full rounded-full ${progress === 100 ? 'bg-green-500' : 'bg-blue-500'}`} 
                                                style={{ width: `${progress}%` }}
                                            ></div>
                                        </div>
                                        <span className="text-xs font-bold text-gray-400">{completedCount}/{totalSub}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Expanded Content: Sub-strands */}
                            {isExpanded && (
                                <div className="bg-gray-50/50 border-t border-gray-100 p-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                                    {strand.subStrands.length > 0 ? (
                                        strand.subStrands.map(sub => renderSubStrandCard(sub))
                                    ) : (
                                        <div className="text-center py-6 text-gray-400 text-sm">
                                            <p>No topics added to this strand yet.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })
        ) : (
            <div className="flex flex-col items-center justify-center pt-20 text-gray-400">
                <BookOpen className="w-16 h-16 mb-4 opacity-20" />
                <h3 className="text-lg font-bold text-gray-600">No Curriculum Found</h3>
                <p className="text-sm text-center px-6">
                    Curriculum content for this subject hasn't been added yet. Please check back later.
                </p>
            </div>
        )}

      </div>
    </div>
  );
};

export default LetsLearnList;
