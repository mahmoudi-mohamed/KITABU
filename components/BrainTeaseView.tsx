
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Brain, ChevronLeft, ChevronRight, RotateCw, CheckCircle2, AlertCircle, Clock, Hand, Sparkles } from 'lucide-react';
import { Flashcard } from '../types';

interface BrainTeaseViewProps {
  onClose: () => void;
  onComplete: () => void;
  subjectName?: string;
  cards?: Flashcard[];
}

// Mock data matching the context of "Polite Language"
const DEFAULT_MOCK_FLASHCARDS: Flashcard[] = [
  {
    id: '1',
    question: 'What is the definition of polite language?',
    answer: 'Polite language refers to words and expressions used to show respect, consideration, and good manners towards others.'
  },
  {
    id: '2',
    question: 'Give an example of a polite phrase used when asking for help.',
    answer: '"Could you please help me?" or "Would you mind assisting me?"'
  },
  {
    id: '3',
    question: 'Why is tone of voice important in telephone etiquette?',
    answer: 'Since the other person cannot see your body language, your tone of voice conveys your attitude and emotions.'
  },
  {
    id: '4',
    question: 'What should you say if you dial the wrong number?',
    answer: 'You should apologize politely, for example: "I\'m sorry, I seem to have the wrong number."'
  },
  {
    id: '5',
    question: 'True or False: It is okay to eat while speaking on the phone.',
    answer: 'False. Eating while on the phone can make it difficult for the other person to understand you and is considered rude.'
  },
];

const MIN_STUDY_TIME_MS = 2000; // 2 seconds minimum to read

const BrainTeaseView: React.FC<BrainTeaseViewProps> = ({ onClose, onComplete, subjectName = "Brain Tease", cards }) => {
  const flashcards = cards && cards.length > 0 ? cards : DEFAULT_MOCK_FLASHCARDS;
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  // Logic enforcement states
  const [hasRevealed, setHasRevealed] = useState(false);
  const [cardStartTime, setCardStartTime] = useState(Date.now());
  const [warning, setWarning] = useState<string | null>(null);
  
  // Swipe State
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const totalCards = flashcards.length;
  const currentCard = flashcards[currentIndex];

  // Reset state when index changes
  useEffect(() => {
    setIsFlipped(false);
    setHasRevealed(false);
    setCardStartTime(Date.now());
    setWarning(null);
  }, [currentIndex]);

  // Auto-clear warning after 3 seconds
  useEffect(() => {
    if (warning) {
        const timer = setTimeout(() => setWarning(null), 3000);
        return () => clearTimeout(timer);
    }
  }, [warning]);
  
  const handleNext = () => {
    // 1. Must reveal answer
    if (!hasRevealed) {
        setWarning("Flip the card to see the answer first!");
        // Shake animation could go here
        return;
    }

    // 2. Must spend at least X seconds
    const elapsed = Date.now() - cardStartTime;
    if (elapsed < MIN_STUDY_TIME_MS) {
        setWarning(`Take a moment to memorize it.`);
        return;
    }

    if (currentIndex < totalCards - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const toggleFlip = () => {
    if (!isFlipped) {
        setHasRevealed(true);
        setWarning(null); // Clear warnings if they are interacting
    }
    setIsFlipped(!isFlipped);
  };

  // Swipe Handlers
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
        handleNext();
    }
    if (isRightSwipe) {
        handlePrev();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-100 flex flex-col animate-in slide-in-from-right duration-300 font-sans">
      
      {/* Header */}
      <div className="px-4 py-4 flex items-center justify-between bg-white shrink-0 border-b border-gray-200 z-20">
         <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-700">
            <ArrowLeft className="w-6 h-6" />
         </button>
         
         <div className="flex items-center gap-2">
             <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white">
                 <Brain className="w-4 h-4" />
             </div>
             <h1 className="font-bold text-lg text-gray-900">{subjectName}</h1>
         </div>

         <div className="flex flex-col items-end">
             <span className="text-[10px] text-gray-400 uppercase font-bold">Card</span>
             <span className="text-xs font-bold text-gray-800">{currentIndex + 1} / {totalCards}</span>
         </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1 w-full bg-gray-200">
          <div 
             className="h-full bg-indigo-600 transition-all duration-300 ease-out"
             style={{ width: `${((currentIndex + 1) / totalCards) * 100}%` }}
          ></div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
          
          {/* Warning Toast */}
          {warning && (
              <div className="absolute top-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-gray-900 text-white px-5 py-3 rounded-full shadow-xl animate-in slide-in-from-top-4 fade-in duration-300 w-max max-w-[90%]">
                  {warning.includes('Flip') ? <RotateCw className="w-4 h-4 text-orange-400" /> : <Clock className="w-4 h-4 text-blue-400" />}
                  <span className="text-sm font-semibold">{warning}</span>
              </div>
          )}

          {/* Flashcard Container - Portrait Rectangle */}
          <div 
            className="w-full max-w-sm aspect-[3/4] perspective-1000 relative group"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
              <div 
                className={`relative w-full h-full transition-transform duration-500 transform-style-3d cursor-pointer shadow-2xl rounded-3xl ${isFlipped ? 'rotate-y-180' : ''}`}
                onClick={toggleFlip}
              >
                  {/* Front Side (Question) */}
                  <div className="absolute inset-0 backface-hidden bg-white rounded-3xl flex flex-col items-center justify-center p-8 text-center border border-gray-100">
                      <div className="absolute top-6 left-6 flex items-center gap-2">
                        <span className="w-2 h-8 bg-orange-500 rounded-full"></span>
                        <span className="text-orange-500 font-extrabold uppercase text-xs tracking-widest">Question</span>
                      </div>
                      
                      <h2 className="text-gray-900 font-bold text-2xl md:text-3xl leading-snug drop-shadow-sm">
                          {currentCard.question}
                      </h2>
                      
                      <div className="absolute bottom-6 text-gray-400 text-xs font-semibold animate-pulse flex items-center gap-1.5">
                          Tap card to flip <Sparkles className="w-3 h-3" />
                      </div>
                  </div>

                  {/* Back Side (Answer) */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl flex flex-col items-center justify-center p-8 text-center border border-indigo-500/50">
                      <div className="absolute top-6 right-6 flex items-center gap-2">
                        <span className="text-indigo-200 font-extrabold uppercase text-xs tracking-widest">Answer</span>
                        <span className="w-2 h-8 bg-indigo-300 rounded-full"></span>
                      </div>
                      
                      <div className="overflow-y-auto max-h-[70%] w-full no-scrollbar">
                        <p className="text-white font-medium text-xl md:text-2xl leading-relaxed">
                            {currentCard.answer}
                        </p>
                      </div>

                      <div className="absolute bottom-6 right-6">
                          <RotateCw className="w-6 h-6 text-indigo-300 opacity-60" />
                      </div>
                  </div>
              </div>
          </div>

          {/* Gesture Hint */}
          <div className="mt-8 text-gray-400 text-xs font-semibold flex items-center gap-2 opacity-60">
             <Hand className="w-4 h-4 animate-pulse" />
             <span>Swipe left for next card</span>
          </div>

      </div>

      {/* Controls Bar */}
      <div className="p-4 bg-white border-t border-gray-200 shrink-0 grid grid-cols-2 gap-4">
            <button 
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className={`
                    py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all
                    ${currentIndex === 0 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 active:scale-[0.98]'
                    }
                `}
            >
                <ChevronLeft className="w-5 h-5" /> Previous
            </button>

            <button 
                onClick={handleNext}
                className={`
                    py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98]
                    ${!hasRevealed && currentIndex < totalCards - 1
                        ? 'bg-gray-800 text-white opacity-80' 
                        : currentIndex === totalCards - 1
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }
                `}
            >
                {currentIndex === totalCards - 1 ? (
                    <>Finish <CheckCircle2 className="w-5 h-5" /></>
                ) : (
                    <>Next Card <ChevronRight className="w-5 h-5" /></>
                )}
            </button>
      </div>

      <style>{`
        .perspective-1000 {
            perspective: 1000px;
        }
        .transform-style-3d {
            transform-style: preserve-3d;
        }
        .backface-hidden {
            backface-visibility: hidden;
        }
        .rotate-y-180 {
            transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
};

export default BrainTeaseView;
