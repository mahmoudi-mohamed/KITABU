
import React, { useState, useEffect, useRef } from 'react';
import { X, Check, ArrowLeft, RotateCcw, Home, Lightbulb, Star, Trophy, Frown, PartyPopper, Info, Sparkles, ArrowRight, Clock, Mic, Square, Loader2 } from 'lucide-react';
import { Assignment } from '../types';
import { askHomeworkHelper, transcribeAudio } from '../services/geminiService';

// --- Simple CSS Confetti Implementation ---
const Confetti: React.FC = () => {
  const [particles, setParticles] = useState<{id: number, x: number, y: number, color: string, delay: number}[]>([]);

  useEffect(() => {
    const colors = ['#FFC700', '#FF0000', '#2E3192', '#41BBC7', '#73CD4B'];
    const count = 50;
    const newParticles = Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: Math.random() * 100, // vw
      y: -10 - Math.random() * 20, // vh (start above)
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 2, // seconds
      rotation: Math.random() * 360,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-50">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute w-3 h-3 rounded-sm animate-confetti-fall"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: '3s',
            transform: `rotate(${p.rotation}deg)`
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
        .animate-confetti-fall {
          animation-name: confetti-fall;
          animation-timing-function: linear;
          animation-fill-mode: forwards;
        }
      `}</style>
    </div>
  );
};

interface HomeworkQuizProps {
  assignment: Assignment;
  onClose: () => void;
  onSubmit: (score: number, answers: Record<number, string>) => void;
}

type QuizStatus = 'active' | 'scored' | 'review';

const HomeworkQuiz: React.FC<HomeworkQuizProps> = ({ assignment, onClose, onSubmit }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>(() => {
    const initial: Record<number, string> = {};
    if (assignment.questions) {
        assignment.questions.forEach((q, idx) => {
            if (q.userAnswer) initial[idx] = q.userAnswer;
        });
    }
    return initial;
  });
  const [status, setStatus] = useState<QuizStatus>('active');
  const [score, setScore] = useState(0);

  // Anti-Rush Logic
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [rushWarning, setRushWarning] = useState(false);

  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  // AI Explanation Modal State
  const [explanationModal, setExplanationModal] = useState<{
    isOpen: boolean;
    isLoading: boolean;
    text: string;
  } | null>(null);

  const totalQuestions = assignment.questions?.length || 0;
  const currentQuestion = assignment.questions?.[currentQuestionIndex];

  // Initialize status if assignment is already completed
  useEffect(() => {
    if (assignment.status === 'completed') {
        setStatus('review');
        if (assignment.score !== undefined) {
            setScore(assignment.score);
        }
    }
  }, [assignment]);

  // Reset Timer and Audio State on Question Change
  useEffect(() => {
    setQuestionStartTime(Date.now());
    setRushWarning(false);
    setIsRecording(false);
    setIsTranscribing(false);
    setTimeLeft(10);
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Cleanup any ongoing recording
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
    }
  }, [currentQuestionIndex]);

  // Auto-hide warning
  useEffect(() => {
    if (rushWarning) {
        const timer = setTimeout(() => setRushWarning(false), 3000);
        return () => clearTimeout(timer);
    }
  }, [rushWarning]);

  // Countdown Effect
  useEffect(() => {
    if (isRecording && timeLeft > 0) {
        timerRef.current = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);
    } else if (timeLeft === 0 && isRecording) {
        stopRecording();
    }
    return () => {
        if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording, timeLeft]);

  if (!currentQuestion) {
      return (
        <div className="absolute inset-4 z-[60] bg-white rounded-[2.5rem] shadow-2xl flex flex-col items-center justify-center p-6 animate-in zoom-in-95 duration-300">
            <X className="w-12 h-12 text-gray-300 mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Questions Found</h2>
            <button onClick={onClose} className="mt-4 text-blue-700 font-bold hover:underline">Go Back</button>
        </div>
      );
  }

  const calculateScore = () => {
    let correctCount = 0;
    assignment.questions.forEach((q, idx) => {
        const userAnswer = answers[idx];
        if (!userAnswer) return;
        if (q.type === 'MCQ' || q.type === 'TRUE_FALSE') {
            if (userAnswer === q.correctAnswer) correctCount++;
        } else {
            if (userAnswer.length > 5) correctCount++; 
        }
    });
    return correctCount;
  };

  const handleSubmit = () => {
    const finalScore = calculateScore();
    setScore(finalScore);
    setStatus('scored');
    onSubmit(finalScore, answers);
  };

  const handleNext = () => {
    // Rushing Protection
    if (status === 'active') {
        const timeSpent = Date.now() - questionStartTime;
        if (timeSpent < 5000) {
            setRushWarning(true);
            return;
        }
    }

    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleAnswerSelect = (option: string) => {
    if (status === 'review') return;
    setAnswers(prev => ({...prev, [currentQuestionIndex]: option}));
  };

  // --- AUDIO INPUT HANDLERS ---
  const startRecording = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];

        mediaRecorderRef.current.ondataavailable = (event) => {
            if (event.data.size > 0) {
                audioChunksRef.current.push(event.data);
            }
        };

        mediaRecorderRef.current.start();
        setIsRecording(true);
        setTimeLeft(10);
    } catch (err) {
        console.error("Error accessing microphone:", err);
        alert("Could not access microphone. Please allow permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
        // Clear interval immediately
        if (timerRef.current) clearInterval(timerRef.current);
        
        mediaRecorderRef.current.onstop = async () => {
            setIsRecording(false);
            setIsTranscribing(true);
            
            const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorderRef.current?.mimeType || 'audio/webm' });
            const reader = new FileReader();
            reader.readAsDataURL(audioBlob);
            reader.onloadend = async () => {
                const base64Audio = (reader.result as string).split(',')[1];
                const mimeType = audioBlob.type;
                
                try {
                    const text = await transcribeAudio(base64Audio, mimeType);
                    handleAnswerSelect(text);
                } catch (error) {
                    console.error("Transcription failed", error);
                    alert("Failed to transcribe audio. Please try again.");
                } finally {
                    setIsTranscribing(false);
                    // Stop all tracks to release mic
                    mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());
                }
            };
        };
        mediaRecorderRef.current.stop();
    }
  };

  const handleRedo = () => {
      setAnswers(prev => {
          const newAnswers = { ...prev };
          delete newAnswers[currentQuestionIndex];
          return newAnswers;
      });
  };

  const handleExplainAI = async (e: React.MouseEvent, question: string, userAnswer: string, correctAnswer: string) => {
    e.stopPropagation(); // Prevent triggering any parent clicks
    setExplanationModal({ isOpen: true, isLoading: true, text: '' });
    
    try {
        let prompt = `I was answering a homework question: "${question}". \nThe correct answer is "${correctAnswer}".`;
        
        if (userAnswer === correctAnswer) {
             prompt += `\nI got it right (I answered "${userAnswer}"), but can you give me a deeper, interesting explanation of why this is the correct answer?`;
        } else if (!userAnswer || userAnswer === "No answer selected") {
             prompt += `\nI didn't answer it. Please explain the answer simply.`;
        } else {
             prompt += `\nI answered "${userAnswer}". Please explain simply why my answer is incorrect and why the correct answer is right.`;
        }

        prompt += `\nKeep it friendly and concise for a Grade 8 student.`;
        
        // Pass 'explanation' mode to get a clear answer instead of a question
        const response = await askHomeworkHelper(prompt, [], 'explanation');
        setExplanationModal({ isOpen: true, isLoading: false, text: response });
    } catch (error) {
        setExplanationModal({ isOpen: true, isLoading: false, text: "I'm having trouble connecting to the network right now. Please try again later." });
    }
  };

  // Safe Options Retrieval
  const getQuestionOptions = () => {
      if (currentQuestion.type === 'TRUE_FALSE') {
          return ['True', 'False'];
      }
      return currentQuestion.options || [];
  };

  const options = getQuestionOptions();

  // --- SCORE VIEW (Redesigned) ---
  if (status === 'scored') {
      const percentage = Math.round((score / totalQuestions) * 100);
      const isPass = percentage >= 50;
      const isPerfect = percentage === 100;
      
      let reactionEmoji = "🤔";
      let reactionTitle = "Keep Practicing";
      let reactionColor = "text-orange-600";
      let bgGradient = "from-orange-50 to-white";
      let icon = <Frown className="w-16 h-16 text-orange-500" />;

      if (isPerfect) {
        reactionEmoji = "🤩";
        reactionTitle = "Legendary!";
        reactionColor = "text-yellow-600";
        bgGradient = "from-yellow-50 to-white";
        icon = <Trophy className="w-16 h-16 text-yellow-500" />;
      } else if (percentage >= 80) {
        reactionEmoji = "🎉";
        reactionTitle = "Amazing Job!";
        reactionColor = "text-purple-700";
        bgGradient = "from-purple-50 to-white";
        icon = <PartyPopper className="w-16 h-16 text-purple-600" />;
      } else if (isPass) {
        reactionEmoji = "👍";
        reactionTitle = "Good Effort!";
        reactionColor = "text-green-700";
        bgGradient = "from-green-50 to-white";
        icon = <Star className="w-16 h-16 text-green-600" />;
      }

      return (
        <div className={`absolute inset-4 z-[60] bg-gradient-to-b ${bgGradient} rounded-[2.5rem] shadow-2xl flex flex-col items-center justify-between p-6 animate-in zoom-in-95 duration-500 overflow-hidden`}>
            {isPass && <Confetti />}
            
            <div className="w-full flex justify-end">
                 <button onClick={onClose} className="p-2 rounded-full hover:bg-black/5 transition-colors">
                    <X className="w-6 h-6 text-gray-500" />
                 </button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center w-full">
                {/* Animated Avatar / Emoji */}
                <div className="mb-6 relative">
                    <div className="text-[8rem] leading-none animate-bounce" style={{ animationDuration: '2s' }}>
                        {reactionEmoji}
                    </div>
                    {/* Floating mini icons */}
                    {isPass && (
                        <>
                            <div className="absolute top-0 right-0 animate-ping text-2xl">✨</div>
                            <div className="absolute bottom-4 left-0 animate-bounce text-2xl" style={{ animationDelay: '0.5s' }}>⭐</div>
                        </>
                    )}
                </div>

                <h2 className={`text-3xl font-extrabold ${reactionColor} mb-2 tracking-tight`}>
                    {reactionTitle}
                </h2>
                
                <div className="flex items-baseline gap-2 mb-8">
                    <span className="text-gray-500 font-bold">You scored</span>
                    <span className={`text-3xl font-black ${reactionColor}`}>{percentage}%</span>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-2 gap-3 w-full max-w-xs mb-8">
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 flex flex-col items-center">
                        <span className="text-xs font-bold text-gray-500 uppercase">Correct</span>
                        <span className="text-2xl font-black text-green-600">{score}</span>
                    </div>
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 flex flex-col items-center">
                        <span className="text-xs font-bold text-gray-500 uppercase">Total</span>
                        <span className="text-2xl font-black text-blue-600">{totalQuestions}</span>
                    </div>
                </div>
            </div>

            <div className="w-full max-w-xs space-y-3 pb-4">
                <button 
                    onClick={() => {
                        setStatus('review');
                        setCurrentQuestionIndex(0);
                    }}
                    className="w-full py-4 bg-white border-2 border-gray-200 hover:border-blue-400 text-gray-800 font-bold rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2"
                >
                    <RotateCcw className="w-5 h-5" />
                    Review Answers
                </button>
                <button 
                    onClick={onClose}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all"
                >
                    Continue
                </button>
            </div>
        </div>
      );
  }

  // --- QUIZ & REVIEW VIEW (Resized Layout) ---
  const isReview = status === 'review';

  return (
    <>
    <div className="absolute inset-4 z-[60] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-300">
        
        {/* Header */}
        <div className={`px-5 py-4 flex items-center justify-between shrink-0 ${isReview ? 'bg-amber-50' : 'bg-white'}`}>
             <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors">
                <X className="w-6 h-6 text-gray-500" />
            </button>
            
            {/* Simple Progress Bar */}
            <div className="flex-1 mx-4 h-2.5 bg-gray-200 rounded-full overflow-hidden">
                <div 
                    className={`h-full rounded-full transition-all duration-300 ${isReview ? 'bg-amber-500' : 'bg-blue-600'}`}
                    style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
                ></div>
            </div>

            <span className="text-sm font-bold text-gray-500 font-mono">
                {currentQuestionIndex + 1}/{totalQuestions}
            </span>
        </div>

        {/* Content Area - Flex Column to handle resizing */}
        <div className="flex-1 flex flex-col min-h-0 bg-gray-50 relative">
            
            {/* Rush Warning Toast */}
            {rushWarning && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-orange-100 border border-orange-200 text-orange-800 px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-bounce">
                    <Clock className="w-4 h-4 text-orange-600" />
                    <span className="text-xs font-bold whitespace-nowrap">Slow down! Think carefully (5s).</span>
                </div>
            )}

            {/* Question Text (Fixed at top of content, but allows slight grow if needed) */}
            <div className="px-6 py-4 shrink-0 bg-white shadow-sm z-10 border-b border-gray-100">
                 <h3 className="text-lg font-extrabold text-gray-900 leading-snug">
                    {currentQuestion.text}
                 </h3>
            </div>

            {/* Answer Options - The Main Scrollable Area */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
                {currentQuestion.type === 'MCQ' || currentQuestion.type === 'TRUE_FALSE' ? (
                    options.map((option, idx) => {
                        const isSelected = answers[currentQuestionIndex] === option;
                        const isCorrect = option === currentQuestion.correctAnswer;
                        
                        let styles = "bg-white border-gray-300 text-gray-800 hover:bg-gray-50 hover:border-gray-400"; // default

                        if (isReview) {
                             if (isCorrect) {
                                 styles = "bg-green-100 border-green-600 text-green-900 ring-1 ring-green-600 font-bold";
                             } else if (isSelected && !isCorrect) {
                                 styles = "bg-red-100 border-red-500 text-red-900 ring-1 ring-red-500 opacity-90 font-bold";
                             } else {
                                 styles = "bg-gray-50 border-transparent text-gray-400 opacity-60";
                             }
                        } else {
                             // Active Mode
                             if (isSelected) styles = "bg-blue-100 border-blue-600 text-blue-900 ring-1 ring-blue-600 shadow-sm font-bold";
                        }

                        return (
                            <button
                                key={idx}
                                onClick={() => handleAnswerSelect(option)}
                                className={`
                                    w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between
                                    font-medium text-sm
                                    ${styles}
                                    ${isReview ? 'cursor-default' : 'cursor-pointer'}
                                `}
                            >
                                <span className="flex-1 mr-2">{option}</span>
                                <div className="flex items-center gap-2 shrink-0">
                                    {isReview && isCorrect && <Check className="w-5 h-5 text-green-700" />}
                                    {isReview && isSelected && !isCorrect && <X className="w-5 h-5 text-red-600" />}
                                </div>
                            </button>
                        );
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center py-8 gap-4">
                        {answers[currentQuestionIndex] ? (
                            /* COMPLETED STATE: Read-only Text */
                            <div className="w-full relative animate-in fade-in zoom-in-95">
                                <div className={`p-6 rounded-2xl border-2 bg-blue-50 border-blue-200 text-blue-900 text-lg font-medium leading-relaxed`}>
                                    "{answers[currentQuestionIndex]}"
                                </div>
                                {!isReview && (
                                    <button 
                                        onClick={handleRedo}
                                        className="absolute -top-3 -right-3 p-2 bg-white rounded-full shadow-md text-red-500 hover:bg-red-50 border border-gray-100 transition-colors"
                                        title="Redo Recording"
                                    >
                                        <RotateCcw className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        ) : (
                            /* INTERACTIVE STATES */
                            <>
                                {isRecording ? (
                                    /* RECORDING STATE */
                                    <div className="flex flex-col items-center gap-4 animate-in fade-in">
                                        <div className="relative w-32 h-32 flex items-center justify-center">
                                            <div className="absolute inset-0 bg-red-500 rounded-full opacity-20 animate-ping"></div>
                                            <div className="absolute inset-2 bg-red-500 rounded-full opacity-20 animate-pulse"></div>
                                            
                                            <div className="relative bg-white w-24 h-24 rounded-full flex items-center justify-center shadow-xl border-4 border-red-100">
                                                <span className="text-3xl font-black text-red-600 font-mono">
                                                    00:{timeLeft.toString().padStart(2, '0')}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-2 text-red-600 font-bold animate-pulse">
                                            <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                                            Listening...
                                        </div>

                                        <button
                                            onClick={stopRecording}
                                            className="mt-4 px-8 py-3 bg-red-100 text-red-600 rounded-xl font-bold hover:bg-red-200 transition-colors flex items-center gap-2"
                                        >
                                            <Square className="w-4 h-4 fill-current" />
                                            Stop
                                        </button>
                                    </div>
                                ) : isTranscribing ? (
                                    /* TRANSCRIBING STATE */
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center">
                                            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                                        </div>
                                        <span className="text-sm font-bold text-gray-500">Transcribing...</span>
                                    </div>
                                ) : (
                                    /* IDLE STATE */
                                    <button
                                        onClick={startRecording}
                                        disabled={isReview}
                                        className="group relative w-full aspect-video max-h-64 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[2rem] flex flex-col items-center justify-center shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all"
                                    >
                                        <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mb-4 group-hover:bg-white/30 transition-colors">
                                            <Mic className="w-10 h-10 text-white" />
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-1">Tap to Record Answer</h3>
                                        <span className="text-white/70 text-xs font-bold bg-black/20 px-3 py-1 rounded-full">
                                            10 Second Limit
                                        </span>
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                )}
                
                {/* Spacer to ensure last item isn't hidden behind Explanation panel if content is long */}
                <div className="h-4"></div>
            </div>

            {/* Review Explanation Panel - Fixed at bottom of content area */}
            {isReview && currentQuestion.explanation && (
                <div className="shrink-0 bg-amber-50 border-t border-amber-200 p-4 animate-in slide-in-from-bottom-5 relative">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-amber-200 rounded-full shrink-0">
                            <Lightbulb className="w-5 h-5 text-amber-800" />
                        </div>
                        <div className="flex-1 pr-8">
                            <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wide mb-1">Quick Explanation</h4>
                            <p className="text-sm text-amber-900 leading-relaxed font-medium">
                                {currentQuestion.explanation}
                            </p>
                        </div>
                        {/* AI Explanation Button */}
                        <button 
                            onClick={(e) => handleExplainAI(
                                e, 
                                currentQuestion.text, 
                                answers[currentQuestionIndex] || "No answer selected", 
                                String(currentQuestion.correctAnswer)
                            )}
                            className="absolute top-4 right-4 p-2 rounded-full bg-white text-blue-700 shadow-sm border border-blue-200 hover:bg-blue-50 transition-colors"
                            title="Ask AI for details"
                        >
                            <Info className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}
        </div>

        {/* Footer Navigation */}
        <div className={`p-4 border-t border-gray-200 shrink-0 bg-white`}>
             <button 
                onClick={handleNext}
                disabled={(status === 'active' && !answers[currentQuestionIndex]) || isRecording || isTranscribing}
                className={`
                    w-full py-3.5 rounded-2xl font-bold text-base transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2
                    ${(status === 'active' && !answers[currentQuestionIndex]) || isRecording || isTranscribing
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                        : isReview 
                            ? 'bg-amber-500 hover:bg-amber-600 text-white'
                            : 'bg-green-600 hover:bg-green-700 text-white'
                    }
                `}
            >
                {isReview 
                    ? (currentQuestionIndex === totalQuestions - 1 ? 'Finish Review' : 'Next Question') 
                    : (currentQuestionIndex === totalQuestions - 1 ? 'Submit' : 'Next')
                }
                {(status === 'active' && !!answers[currentQuestionIndex]) && !isRecording && !isTranscribing && <ArrowRight className="w-5 h-5" />}
            </button>
            
            {/* Previous button specific for Review only to keep UI clean during quiz */}
            {isReview && currentQuestionIndex > 0 && (
                <button 
                    onClick={handlePrev}
                    className="w-full mt-2 py-3 text-gray-500 font-bold text-sm hover:text-gray-700 hover:bg-gray-50 rounded-xl transition-colors"
                >
                    Previous
                </button>
            )}
        </div>
    </div>

    {/* AI Explanation Modal */}
    {explanationModal?.isOpen && (
            <div 
                className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200"
                onClick={() => setExplanationModal(null)}
            >
                <div 
                    className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl relative animate-in zoom-in-95 duration-200 overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Background decoration */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 z-0"></div>
                    
                    <button 
                        onClick={() => setExplanationModal(null)}
                        className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-700 z-10 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-purple-700 flex items-center justify-center text-white shadow-md">
                                <Sparkles className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 text-lg leading-tight">AI Tutor</h3>
                                <p className="text-xs text-gray-600 font-medium">Deep Explanation</p>
                            </div>
                        </div>

                        <div className="bg-gray-50 rounded-2xl p-4 min-h-[100px] max-h-[60vh] overflow-y-auto border border-gray-100">
                            {explanationModal.isLoading ? (
                                <div className="space-y-3">
                                    <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
                                    <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse"></div>
                                    <div className="h-4 bg-gray-200 rounded w-4/5 animate-pulse"></div>
                                </div>
                            ) : (
                                <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                                    {explanationModal.text.replace(/\*\*/g, '')}
                                </p>
                            )}
                        </div>

                        {!explanationModal.isLoading && (
                            <div className="mt-4 text-center">
                                <button 
                                    onClick={() => setExplanationModal(null)}
                                    className="text-blue-700 font-bold text-sm hover:underline"
                                >
                                    Got it, thanks!
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
    )}
    </>
  );
};

export default HomeworkQuiz;
