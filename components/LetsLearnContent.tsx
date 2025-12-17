import React, { useState } from 'react';
import { X, ChevronRight, CheckCircle, ChevronLeft } from 'lucide-react';
import { SubStrand } from '../types';

interface LetsLearnContentProps {
  subStrand: SubStrand;
  onClose: () => void;
  onComplete: (subStrandId: string) => void;
}

const LetsLearnContent: React.FC<LetsLearnContentProps> = ({ subStrand, onClose, onComplete }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const totalPages = subStrand.pages.length;

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(prev => prev + 1);
    } else {
      onComplete(subStrand.id);
    }
  };

  const handlePrev = () => {
      if (currentPage > 0) {
          setCurrentPage(prev => prev - 1);
      }
  };

  const progress = ((currentPage + 1) / totalPages) * 100;

  return (
    <div className="fixed inset-0 z-[60] bg-white flex flex-col animate-in slide-in-from-bottom duration-300">
      
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
         <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-500">
            <X className="w-6 h-6" />
         </button>
         
         <div className="flex flex-col items-center">
             <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Learning</span>
             <span className="text-xs font-bold text-gray-800 line-clamp-1 max-w-[150px]">{subStrand.title}</span>
         </div>

         <div className="w-8"></div> {/* Spacer */}
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-gray-100">
         <div 
            className="h-full bg-blue-600 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
         ></div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6 relative">
          <div className="max-w-lg mx-auto">
              <span className="inline-block px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold mb-4">
                 Page {currentPage + 1} of {totalPages}
              </span>
              
              <h1 className="text-2xl font-bold text-gray-900 mb-6 leading-tight">
                  {subStrand.pages[currentPage].title}
              </h1>

              <div 
                className="prose prose-blue prose-lg text-gray-600 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: subStrand.pages[currentPage].content }}
              />
          </div>
      </div>

      {/* Footer Controls */}
      <div className="p-6 border-t border-gray-100 bg-gray-50 shrink-0">
          <div className="flex items-center gap-4 max-w-lg mx-auto">
              {currentPage > 0 && (
                  <button 
                    onClick={handlePrev}
                    className="p-4 rounded-xl bg-white border border-gray-200 text-gray-600 shadow-sm hover:bg-gray-50"
                  >
                      <ChevronLeft className="w-6 h-6" />
                  </button>
              )}
              
              <button 
                onClick={handleNext}
                className={`
                    flex-1 py-4 rounded-xl font-bold text-white text-lg shadow-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98]
                    ${currentPage === totalPages - 1 ? 'bg-green-500 hover:bg-green-600' : 'bg-blue-600 hover:bg-blue-700'}
                `}
              >
                  {currentPage === totalPages - 1 ? (
                      <>Complete <CheckCircle className="w-6 h-6" /></>
                  ) : (
                      <>Next <ChevronRight className="w-6 h-6" /></>
                  )}
              </button>
          </div>
      </div>

    </div>
  );
};

export default LetsLearnContent;