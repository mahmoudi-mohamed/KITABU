
import React, { useState } from 'react';
import { ArrowLeft, ChevronDown, Check, Sparkles, Brain, ClipboardList, Mic, Loader2 } from 'lucide-react';
import { QuizConfig } from '../types';

interface QuizMeViewProps {
  onBack: () => void;
  onGenerate: (config: QuizConfig) => void;
}

const subjects = [
  "Science", "Mathematics", "English", "Social Studies", "Kiswahili"
];

const mockStrands: Record<string, string[]> = {
  "Science": ["Matter", "Force and Motion", "Plants", "Human Body", "Energy"],
  "Mathematics": ["Algebra", "Geometry", "Statistics", "Number Theory"],
  "English": ["Grammar", "Literature", "Writing", "Oral Skills"],
  "Social Studies": ["History", "Geography", "Civics", "Economics"],
  "Kiswahili": ["Ngeli", "Fasihi", "Insha", "Ufahamu"]
};

const QuizMeView: React.FC<QuizMeViewProps> = ({ onBack, onGenerate }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [isLoading, setIsLoading] = useState(false);
  
  const [config, setConfig] = useState<QuizConfig>({
    subject: "",
    strand: "",
    subStrand: "",
    questionCount: 10,
    format: 'flashcards'
  });

  const isValidStep1 = config.subject && config.strand && config.subStrand;

  const handleNext = () => {
    if (isValidStep1) setStep(2);
  };

  const handleGenerateClick = () => {
    setIsLoading(true);
    // Simulate generic loading or specific logic before parent call
    // We defer the actual API call logic to App.tsx via onGenerate to keep this view clean
    onGenerate(config);
  };

  if (isLoading) {
      return (
          <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center animate-in fade-in">
              <div className="relative mb-6">
                  <div className="absolute inset-0 bg-purple-500 rounded-full animate-ping opacity-20"></div>
                  <div className="w-20 h-20 bg-gradient-to-tr from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white shadow-xl relative z-10">
                      <Sparkles className="w-10 h-10 animate-pulse" />
                  </div>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Generating your Quiz...</h2>
              <p className="text-gray-600 text-sm font-medium animate-pulse">Consulting the AI Tutor</p>
          </div>
      );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#f8f9fa] flex flex-col animate-in slide-in-from-right duration-300">
      
      {/* Header */}
      <div className="px-4 py-4 bg-white border-b border-gray-200 flex items-center gap-3 shadow-sm">
         <button onClick={step === 1 ? onBack : () => setStep(1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-700">
            <ArrowLeft className="w-6 h-6" />
         </button>
         <div className="flex items-center gap-2">
             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                 QM
             </div>
             <h1 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-purple-700 to-pink-600">
                 QuizMe
             </h1>
         </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        
        {step === 1 && (
            <div className="max-w-md mx-auto animate-in slide-in-from-right">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Choose Your Topic</h2>
                    <p className="text-gray-600 text-sm px-4 font-medium">
                        Select subject, strand, and sub-strand for personalized learning
                    </p>
                </div>

                <div className="space-y-5 bg-white p-6 rounded-[2rem] shadow-sm border border-gray-200">
                    
                    {/* Subject Select */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-600 uppercase tracking-wider ml-1">Subject</label>
                        <div className="relative">
                            <select 
                                value={config.subject}
                                onChange={(e) => setConfig({...config, subject: e.target.value, strand: "", subStrand: ""})}
                                className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-900 py-3.5 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white transition-all font-bold"
                            >
                                <option value="" disabled>Select a subject</option>
                                {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                        </div>
                    </div>

                    {/* Strand Select */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-600 uppercase tracking-wider ml-1">Strand</label>
                        <div className="relative">
                            <select 
                                value={config.strand}
                                onChange={(e) => setConfig({...config, strand: e.target.value})}
                                disabled={!config.subject}
                                className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-900 py-3.5 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white transition-all font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <option value="" disabled>Select a strand</option>
                                {config.subject && mockStrands[config.subject]?.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                        </div>
                    </div>

                    {/* Sub-strand Select (Mocked for now as just generic options) */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-600 uppercase tracking-wider ml-1">Sub-strand</label>
                        <div className="relative">
                            <select 
                                value={config.subStrand}
                                onChange={(e) => setConfig({...config, subStrand: e.target.value})}
                                disabled={!config.strand}
                                className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-900 py-3.5 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white transition-all font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <option value="" disabled>Select a sub-strand</option>
                                <option value="Basics">Basics & Fundamentals</option>
                                <option value="Advanced">Advanced Concepts</option>
                                <option value="Application">Real-world Application</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                        </div>
                    </div>

                    {/* Question Count */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-600 uppercase tracking-wider ml-1">Number of Questions</label>
                        <div className="relative">
                            <select 
                                value={config.questionCount}
                                onChange={(e) => setConfig({...config, questionCount: Number(e.target.value)})}
                                className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-900 py-3.5 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white transition-all font-bold"
                            >
                                <option value={5}>5 Questions</option>
                                <option value={10}>10 Questions</option>
                                <option value={15}>15 Questions</option>
                                <option value={20}>20 Questions</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                        </div>
                    </div>

                    <button 
                        onClick={handleNext}
                        disabled={!isValidStep1}
                        className={`
                            w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all mt-4
                            ${isValidStep1 ? 'bg-orange-400 hover:bg-orange-500 text-white active:scale-[0.98]' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}
                        `}
                    >
                        Next
                    </button>
                </div>
            </div>
        )}

        {step === 2 && (
             <div className="max-w-md mx-auto animate-in slide-in-from-right">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Choose Format</h2>
                    <p className="text-gray-600 text-sm px-4 font-medium">
                        How would you like to practice today?
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 mb-8">
                    
                    {/* Flashcards Option */}
                    <button 
                        onClick={() => setConfig({...config, format: 'flashcards'})}
                        className={`
                            p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-4
                            ${config.format === 'flashcards' 
                                ? 'border-purple-600 bg-purple-50 ring-2 ring-purple-200 shadow-md' 
                                : 'border-gray-200 bg-white hover:border-gray-300'
                            }
                        `}
                    >
                        <div className={`p-3 rounded-xl ${config.format === 'flashcards' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                            <Brain className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className={`font-bold text-lg ${config.format === 'flashcards' ? 'text-purple-800' : 'text-gray-900'}`}>Flashcards</h3>
                            <p className="text-xs text-gray-600 font-medium">Learn concepts by flipping cards</p>
                        </div>
                        {config.format === 'flashcards' && <Check className="w-6 h-6 text-purple-700 ml-auto" />}
                    </button>

                    {/* Quiz Option */}
                    <button 
                        onClick={() => setConfig({...config, format: 'quiz'})}
                        className={`
                            p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-4
                            ${config.format === 'quiz' 
                                ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200 shadow-md' 
                                : 'border-gray-200 bg-white hover:border-gray-300'
                            }
                        `}
                    >
                        <div className={`p-3 rounded-xl ${config.format === 'quiz' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                            <ClipboardList className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className={`font-bold text-lg ${config.format === 'quiz' ? 'text-blue-800' : 'text-gray-900'}`}>Quiz Format</h3>
                            <p className="text-xs text-gray-600 font-medium">Standard multiple choice quiz</p>
                        </div>
                        {config.format === 'quiz' && <Check className="w-6 h-6 text-blue-700 ml-auto" />}
                    </button>

                    {/* Live Audio Option */}
                    <button 
                        onClick={() => setConfig({...config, format: 'audio'})}
                        className={`
                            p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-4
                            ${config.format === 'audio' 
                                ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200 shadow-md' 
                                : 'border-gray-200 bg-white hover:border-gray-300'
                            }
                        `}
                    >
                        <div className={`p-3 rounded-xl ${config.format === 'audio' ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                            <Mic className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className={`font-bold text-lg ${config.format === 'audio' ? 'text-amber-800' : 'text-gray-900'}`}>Live Audio Quiz</h3>
                            <p className="text-xs text-gray-600 font-medium">Interactive voice-based quiz</p>
                        </div>
                        {config.format === 'audio' && <Check className="w-6 h-6 text-amber-700 ml-auto" />}
                    </button>

                </div>

                <button 
                    onClick={handleGenerateClick}
                    className="w-full py-4 bg-gradient-to-r from-purple-700 to-pink-600 text-white font-bold text-lg rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                >
                    <Sparkles className="w-5 h-5" />
                    Generate
                </button>
             </div>
        )}

      </div>
    </div>
  );
};

export default QuizMeView;
