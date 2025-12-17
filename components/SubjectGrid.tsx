
import React from 'react';
import { Gamepad2, Atom, BookOpen, Calculator, Globe, Languages } from 'lucide-react';
import { Subject } from '../types';

// Updated Subject list with mapped Lucide icons and WCAG compliant darker gradients
const subjects: Subject[] = [
  { id: 'science', name: 'Science', colorFrom: 'from-emerald-600', colorTo: 'to-teal-700', icon: <Atom className="w-6 h-6 mb-1" /> },
  { id: 'english', name: 'English', colorFrom: 'from-blue-600', colorTo: 'to-indigo-700', icon: <BookOpen className="w-6 h-6 mb-1" /> },
  { id: 'math', name: 'Mathematics', colorFrom: 'from-purple-600', colorTo: 'to-violet-700', icon: <Calculator className="w-6 h-6 mb-1" /> },
  { id: 'kiswahili', name: 'Kiswahili', colorFrom: 'from-amber-600', colorTo: 'to-orange-700', icon: <Languages className="w-6 h-6 mb-1" /> },
  { id: 'social', name: 'Social Studies', colorFrom: 'from-red-600', colorTo: 'to-rose-700', icon: <Globe className="w-6 h-6 mb-1" /> },
];

interface SubjectGridProps {
  onSelectSubject: (subject: Subject) => void;
  onOpenGameZone: () => void;
}

const SubjectGrid: React.FC<SubjectGridProps> = ({ onSelectSubject, onOpenGameZone }) => {
  return (
    <div className="px-4 mt-0 mb-4">
      <div className="grid grid-cols-2 gap-3">
        {subjects.map((subject) => (
            <button 
            key={subject.id}
            onClick={() => onSelectSubject(subject)}
            className={`
                relative h-24 rounded-2xl flex flex-col items-center justify-center 
                bg-gradient-to-br ${subject.colorFrom} ${subject.colorTo} 
                text-white shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all overflow-hidden group
                focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-purple-500/30
            `}
            aria-label={`Open ${subject.name} subject`}
            >
            {/* Texture Overlay */}
            <div className="absolute top-0 left-0 w-full h-full bg-white opacity-5 mix-blend-overlay group-hover:opacity-10 transition-opacity"></div>
            <div className="absolute -right-6 -top-6 w-16 h-16 bg-white/10 rounded-full blur-xl"></div>
            
            <div className="relative z-10 flex flex-col items-center justify-center w-full px-2 text-center">
                <div className="opacity-90 group-hover:opacity-100 transition-opacity transform group-hover:-translate-y-1 duration-300">
                    {subject.icon}
                </div>
                <span className="font-bold text-base leading-tight tracking-wide drop-shadow-sm">
                    {subject.name}
                </span>
                {subject.subtitle && (
                    <div className="flex items-center gap-1.5 mt-1 bg-black/20 px-2 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                        <span className="text-[10px] font-medium text-white/90">{subject.subtitle}</span>
                    </div>
                )}
            </div>
            </button>
        ))}

        {/* Game Zone Button - High Contrast */}
        <button 
            onClick={onOpenGameZone}
            className="relative h-24 rounded-2xl flex flex-col items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900 text-white shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all overflow-hidden group focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-gray-500/30"
            aria-label="Open Game Zone"
        >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-blue-500/20 rounded-full blur-xl group-hover:bg-blue-500/30 transition-colors"></div>
            
            <div className="relative z-10 flex flex-col items-center justify-center w-full px-2">
                <Gamepad2 className="w-6 h-6 mb-1 text-blue-400 group-hover:text-blue-300 transition-colors" />
                <span className="font-bold text-base leading-tight">Game Zone</span>
                <div className="flex items-center gap-1.5 mt-1.5 bg-white/10 px-2 py-0.5 rounded-full backdrop-blur-sm">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                    <span className="text-[10px] font-bold text-green-300 uppercase tracking-wide">Live</span>
                </div>
            </div>
        </button>
      </div>
    </div>
  );
};

export default SubjectGrid;
