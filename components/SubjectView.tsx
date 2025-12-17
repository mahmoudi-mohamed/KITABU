
import React from 'react';
import { ChevronLeft, ChevronRight, Brain, BookOpen, ClipboardList, CheckCircle } from 'lucide-react';
import { Subject, LearningStrand } from '../types';

interface SubjectViewProps {
  subject: Subject;
  strands: LearningStrand[];
  currentStrandIndex: number;
  onStrandChange: (index: number) => void;
  onBack: () => void;
  onStartLearning?: () => void;
  onStartBrainTease?: () => void;
  onTakeQuiz?: () => void;
  isBrainTeaseComplete?: boolean;
}

const SubjectView: React.FC<SubjectViewProps> = ({ 
  subject, 
  strands,
  currentStrandIndex,
  onStrandChange,
  onBack, 
  onStartLearning, 
  onStartBrainTease,
  onTakeQuiz,
  isBrainTeaseComplete = false
}) => {
  // Mapping subject IDs to specific gradient classes for the full page background
  const getBgClass = () => {
    switch (subject.id) {
        case 'science': return 'bg-emerald-500';
        case 'english': return 'bg-blue-600';
        case 'math': return 'bg-purple-600';
        case 'kiswahili': return 'bg-amber-500';
        case 'social': return 'bg-red-500';
        default: return 'bg-indigo-500';
    }
  };

  const currentStrand = strands[currentStrandIndex];
  const totalStrands = strands.length;

  const handlePrevStrand = () => {
    if (currentStrandIndex > 0) {
        onStrandChange(currentStrandIndex - 1);
    }
  };

  const handleNextStrand = () => {
    if (currentStrandIndex < totalStrands - 1) {
        onStrandChange(currentStrandIndex + 1);
    }
  };

  return (
    <div className={`fixed inset-0 z-50 flex flex-col ${getBgClass()} animate-in slide-in-from-right duration-300`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 text-white">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-white/20 transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold uppercase tracking-wide opacity-90">{subject.name}</h1>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-8 space-y-4">
        
        {/* Strand Selector Card - Dynamic (Acts as Featured / Current) */}
        <div className="bg-white/20 backdrop-blur-md border border-white/30 rounded-2xl p-4 text-white">
          <div className="flex items-center justify-between mb-3 text-sm font-medium opacity-90">
             <button 
                onClick={handlePrevStrand} 
                disabled={currentStrandIndex === 0}
                className="p-1 hover:bg-white/10 rounded-full disabled:opacity-30 transition-colors"
             >
                <ChevronLeft className="w-4 h-4" />
             </button>
             
             <span>Strand {currentStrandIndex + 1} of {totalStrands}</span>
             
             <button 
                onClick={handleNextStrand} 
                disabled={currentStrandIndex === totalStrands - 1}
                className="p-1 hover:bg-white/10 rounded-full disabled:opacity-30 transition-colors"
             >
                <ChevronRight className="w-4 h-4" />
             </button>
          </div>
          
          <div className="bg-white rounded-xl py-3 px-4 text-center mb-4 shadow-sm min-h-[3rem] flex items-center justify-center">
            <span className="text-gray-800 font-semibold text-sm line-clamp-2">
                {currentStrand ? currentStrand.title : 'No Strands Available'}
            </span>
          </div>

          <div className="w-full bg-black/20 h-1.5 rounded-full overflow-hidden">
            <div 
                className="h-full bg-white rounded-full transition-all duration-300"
                style={{ width: `${((currentStrandIndex + 1) / totalStrands) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Card 1: Brain Tease */}
        <div className="bg-white rounded-2xl p-4 shadow-md relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-20 h-20 bg-green-50 rounded-bl-full -mr-10 -mt-10 z-0 transition-transform group-hover:scale-150"></div>

           <div className="flex items-start justify-between mb-3 relative z-10">
              <div className="flex items-center gap-3">
                 <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isBrainTeaseComplete ? 'bg-gray-100' : 'bg-green-100'}`}>
                    {isBrainTeaseComplete ? (
                         <CheckCircle className="w-6 h-6 text-gray-400" />
                    ) : (
                         <Brain className="w-6 h-6 text-green-600" />
                    )}
                 </div>
                 <div>
                    <h3 className={`font-bold text-lg ${isBrainTeaseComplete ? 'text-gray-500' : 'text-gray-800'}`}>
                        {isBrainTeaseComplete ? 'Brain Tease Completed' : 'Brain Tease'}
                    </h3>
                    <p className="text-xs text-gray-500">
                        {isBrainTeaseComplete ? 'New challenge unlocks with next topic' : 'Warm up your mind with quick exercises'}
                    </p>
                 </div>
              </div>
              {!isBrainTeaseComplete && <ChevronRight className="w-5 h-5 text-gray-300 mt-1" />}
           </div>
           
           <button 
              onClick={isBrainTeaseComplete ? undefined : onStartBrainTease}
              disabled={isBrainTeaseComplete}
              className={`
                 relative z-10 w-full py-3 font-bold rounded-xl shadow-lg transition-all text-sm flex items-center justify-center gap-2
                 ${isBrainTeaseComplete 
                    ? 'bg-gray-100 text-gray-400 shadow-none cursor-default border border-gray-200' 
                    : 'bg-green-600 hover:bg-green-700 text-white shadow-green-200 active:scale-[0.98]'
                 }
              `}
           >
              {isBrainTeaseComplete ? (
                  <>
                    <span>Completed</span>
                    <CheckCircle className="w-4 h-4" />
                  </>
              ) : (
                  <>
                    <span>Start Practice</span>
                    <Brain className="w-4 h-4 opacity-80" />
                  </>
              )}
           </button>
        </div>

        {/* Card 2: Let's Learn */}
        <div className="bg-white rounded-2xl p-4 shadow-md relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50 rounded-bl-full -mr-10 -mt-10 z-0 transition-transform group-hover:scale-150"></div>
           
           <div className="flex items-start justify-between mb-3 relative z-10">
              <div className="flex items-center gap-3">
                 <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-blue-600" />
                 </div>
                 <div>
                    <h3 className="font-bold text-gray-800 text-lg">Let's Learn</h3>
                    <p className="text-xs text-gray-500">Master the concepts with interactive lessons</p>
                 </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-300 mt-1" />
           </div>
           <button 
              onClick={onStartLearning}
              className="relative z-10 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98] text-sm flex items-center justify-center gap-2"
           >
              <span>View Curriculum</span>
              <BookOpen className="w-4 h-4 opacity-80" />
           </button>
        </div>

        {/* Card 3: Take Quiz (UPDATED) */}
        <div className="bg-white rounded-2xl p-4 shadow-md relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-20 h-20 bg-purple-50 rounded-bl-full -mr-10 -mt-10 z-0 transition-transform group-hover:scale-150"></div>

           <div className="flex items-start justify-between mb-3 relative z-10">
              <div className="flex items-center gap-3">
                 <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                    <ClipboardList className="w-6 h-6 text-purple-600" />
                 </div>
                 <div>
                    <h3 className="font-bold text-gray-800 text-lg">Take Quiz</h3>
                    <p className="text-xs text-gray-500">Check your understanding with a quiz</p>
                 </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-300 mt-1" />
           </div>
           <button 
              onClick={onTakeQuiz}
              className="relative z-10 w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg shadow-purple-200 transition-all active:scale-[0.98] text-sm flex items-center justify-center gap-2"
           >
              <span>Start Quiz</span>
              <ClipboardList className="w-4 h-4 opacity-80" />
           </button>
        </div>

      </div>
    </div>
  );
};

export default SubjectView;
