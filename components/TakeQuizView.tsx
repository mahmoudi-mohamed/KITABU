
import React, { useState, useEffect, useRef } from 'react';
import { X, Check, ArrowRight, RotateCcw, HelpCircle, AlertCircle, Info, Sparkles, Trophy, Frown, PartyPopper, Mic, Square, Loader2, Eye, Clock } from 'lucide-react';
import { Question, QuestionType } from '../types';
import { askHomeworkHelper, transcribeAudio } from '../services/geminiService';

interface TakeQuizViewProps {
  onClose: () => void;
  subjectName: string;
  questions?: Question[];
}

// Mock Data Generator for the Quiz
const generateMockQuiz = (subject: string): Question[] => {
    // In a real app, this would fetch from an API or filter a large database
    // We need 10 questions: 5 MCQ, 2 TF, 2 Short Answer, 1 Essay
    
    const questions: Question[] = [
        // 5 MCQs (50%)
        {
            id: 1, type: 'MCQ',
            text: 'Which of the following is considered a polite way to interrupt a conversation?',
            options: ['"Shut up!"', '"Excuse me..."', '"Hey you!"', '"Listen to me!"'],
            correctAnswer: '"Excuse me..."',
            explanation: 'Using "Excuse me" acknowledges the interruption and asks for permission to speak without being rude.'
        },
        {
            id: 2, type: 'MCQ',
            text: 'What is the primary purpose of active listening?',
            options: ['To prepare your next argument', 'To hear the words only', 'To understand the speaker\'s message and feelings', 'To judge the speaker'],
            correctAnswer: 'To understand the speaker\'s message and feelings',
            explanation: 'Active listening involves fully concentrating, understanding, responding, and then remembering what is being said.'
        },
        {
            id: 3, type: 'MCQ',
            text: 'When making a phone call, what is the first thing you should do?',
            options: ['Start talking about your problem', 'Identify yourself', 'Ask "Who is this?"', 'Wait for the other person to speak'],
            correctAnswer: 'Identify yourself',
            explanation: 'It is polite to state who you are immediately so the receiver knows who they are talking to.'
        },
        {
            id: 4, type: 'MCQ',
            text: 'Which tone of voice is inappropriate for a formal phone call?',
            options: ['Calm', 'Clear', 'Sarcastic', 'Respectful'],
            correctAnswer: 'Sarcastic',
            explanation: 'Sarcasm can be easily misunderstood on the phone and is considered unprofessional and rude.'
        },
        {
            id: 5, type: 'MCQ',
            text: 'The Universal Declaration of Human Rights was adopted by which organization?',
            options: ['NATO', 'United Nations', 'WHO', 'UNICEF'],
            correctAnswer: 'United Nations',
            explanation: 'The UDHR was adopted by the UN General Assembly on 10 December 1948.'
        },
        // 2 True/False (20%)
        {
            id: 6, type: 'TRUE_FALSE',
            text: 'It is polite to chew gum while speaking on the telephone.',
            options: ['True', 'False'],
            correctAnswer: 'False',
            explanation: 'Chewing gum can create distracting noises and makes speech unclear, which is rude.'
        },
        {
            id: 7, type: 'TRUE_FALSE',
            text: 'Human rights are only for adults.',
            options: ['True', 'False'],
            correctAnswer: 'False',
            explanation: 'Human rights are inherent to all human beings, regardless of age, race, sex, nationality, ethnicity, language, religion, or any other status.'
        },
        // 2 Short Answer (20%)
        {
            id: 8, type: 'SHORT_ANSWER',
            text: 'What is the "magic word" often used when making a request?',
            correctAnswer: 'Please',
            explanation: 'Using "please" turns a command into a request and shows respect.'
        },
        {
            id: 9, type: 'SHORT_ANSWER',
            text: 'Complete the proverb: "Actions speak louder than ______."',
            correctAnswer: 'Words',
            explanation: 'This proverb means that what you do is more significant than what you say.'
        },
        // 1 Essay/Audio (10%)
        {
            id: 10, type: 'ESSAY',
            text: 'Briefly explain why telephone etiquette is important in professional settings.',
            correctAnswer: 'Model Answer: Telephone etiquette is important because it reflects your professionalism and the image of your company. It ensures clear communication, prevents misunderstandings, and builds good relationships with clients or colleagues.',
            explanation: 'Key points: Professionalism, Company Image, Clarity, Relationships.'
        }
    ];

    // Shuffle array for randomness (simple version)
    return questions.sort(() => Math.random() - 0.5);
};

const TakeQuizView: React.FC<TakeQuizViewProps> = ({ onClose, subjectName, questions: customQuestions }) => {
  const [questions] = useState<Question[]>(() => customQuestions || generateMockQuiz(subjectName));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [results, setResults] = useState<Record<number, 'correct' | 'incorrect' | 'pending'>>({});
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  
  // View State: quiz -> score -> review
  const [viewMode, setViewMode] = useState<'quiz' | 'score' | 'review'>('quiz');
  
  // AI Modal
  const [explanationModal, setExplanationModal] = useState<{
    isOpen: boolean; text: string; isLoading: boolean;
  } | null>(null);

  // Short Answer/Essay Grading State
  const [isGrading, setIsGrading] = useState(false);

  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;

  // Cleanup on unmount or question change
  useEffect(() => {
    setIsRecording(false);
    setIsTranscribing(false);
    setTimeLeft(10);
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
    }
  }, [currentIndex, viewMode]);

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

  const handleSelectOption = (option: string) => {
    if (feedback) return; // Prevent changing after checking
    setAnswers(prev => ({ ...prev, [currentIndex]: option }));
  };

  // --- Audio Handlers ---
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
                    handleSelectOption(text);
                } catch (error) {
                    console.error("Transcription failed", error);
                    alert("Failed to transcribe audio.");
                } finally {
                    setIsTranscribing(false);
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
          delete newAnswers[currentIndex];
          return newAnswers;
      });
  };

  const checkAnswer = async () => {
    const userAnswer = answers[currentIndex];
    if (!userAnswer) return;

    if (currentQuestion.type === 'MCQ' || currentQuestion.type === 'TRUE_FALSE') {
        // Direct comparison
        const isCorrect = userAnswer === currentQuestion.correctAnswer;
        setFeedback(isCorrect ? 'correct' : 'incorrect');
        setResults(prev => ({ ...prev, [currentIndex]: isCorrect ? 'correct' : 'incorrect' }));
    } else {
        // AI Grading for Short Answer / Essay
        setIsGrading(true);
        try {
            // In a real app, we'd call the AI here. For this demo, we'll use simple string matching for Short Answer
            // and a "Good effort" pass for Essay unless it's empty.
            let isCorrect = false;
            
            if (currentQuestion.type === 'SHORT_ANSWER') {
                const cleanUser = userAnswer.trim().toLowerCase();
                const cleanCorrect = String(currentQuestion.correctAnswer).trim().toLowerCase();
                isCorrect = cleanUser === cleanCorrect;
            } else {
                // Essay - loosely grade for length > 10 chars
                isCorrect = userAnswer.length > 10;
            }
            
            setFeedback(isCorrect ? 'correct' : 'incorrect');
            setResults(prev => ({ ...prev, [currentIndex]: isCorrect ? 'correct' : 'incorrect' }));
        } finally {
            setIsGrading(false);
        }
    }
  };

  const handleNext = () => {
    setFeedback(null);
    if (currentIndex < totalQuestions - 1) {
        setCurrentIndex(prev => prev + 1);
    } else {
        setViewMode('score');
    }
  };

  const handleAIExplain = async (e: React.MouseEvent, questionText?: string, userAnswer?: string, correctAnswer?: string) => {
    e.stopPropagation();
    setExplanationModal({ isOpen: true, text: '', isLoading: true });
    
    // Fallback to current question if specific data isn't provided (for Quiz mode)
    const qText = questionText || currentQuestion.text;
    const uAnswer = userAnswer || answers[currentIndex];
    const cAnswer = correctAnswer || String(currentQuestion.correctAnswer);

    const prompt = `
        I'm a Grade 8 student.
        Question: "${qText}"
        Correct Answer: "${cAnswer}"
        My Answer: "${uAnswer}"
        
        Can you explain why the correct answer is right and if I was wrong, why? Keep it brief and fun.
    `;

    try {
        const response = await askHomeworkHelper(prompt, [], 'explanation');
        setExplanationModal({ isOpen: true, text: response, isLoading: false });
    } catch (err) {
        setExplanationModal({ isOpen: true, text: "Could not connect to AI Tutor.", isLoading: false });
    }
  };

  // --- SCORE SCREEN ---
  if (viewMode === 'score') {
      const score = Object.values(results).filter(r => r === 'correct').length;
      const percentage = Math.round((score / totalQuestions) * 100);
      const isPass = percentage >= 50;

      return (
        <div className="absolute inset-4 z-[60] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
             <div className={`flex-1 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b ${isPass ? 'from-green-50 to-white' : 'from-orange-50 to-white'}`}>
                <div className="mb-6">
                    {percentage === 100 ? (
                        <Trophy className="w-24 h-24 text-yellow-500 animate-bounce" />
                    ) : isPass ? (
                        <PartyPopper className="w-24 h-24 text-green-500 animate-pulse" />
                    ) : (
                        <Frown className="w-24 h-24 text-orange-400" />
                    )}
                </div>
                
                <h2 className={`text-3xl font-extrabold mb-2 ${isPass ? 'text-green-600' : 'text-orange-500'}`}>
                    {isPass ? 'Quiz Completed!' : 'Keep Practicing!'}
                </h2>
                <p className="text-gray-500 font-medium mb-8">
                    You scored <span className="text-2xl font-bold text-gray-800">{percentage}%</span>
                </p>

                <div className="grid grid-cols-5 gap-2 w-full max-w-xs mb-8">
                    {questions.map((_, idx) => (
                        <div 
                            key={idx}
                            className={`
                                h-2 rounded-full 
                                ${results[idx] === 'correct' ? 'bg-green-500' : 'bg-red-500'}
                            `}
                        />
                    ))}
                </div>

                <div className="flex flex-col gap-3 w-full max-w-xs">
                    <button 
                        onClick={onClose}
                        className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl shadow-lg hover:bg-gray-800 transition-all"
                    >
                        Done
                    </button>
                    <button 
                        onClick={() => {
                            // Reset
                            setCurrentIndex(0);
                            setAnswers({});
                            setResults({});
                            setFeedback(null);
                            setViewMode('quiz');
                        }}
                        className="w-full py-4 bg-white text-gray-600 font-bold rounded-2xl border border-gray-200 hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                    >
                        <RotateCcw className="w-4 h-4" /> Try Again
                    </button>
                    <button 
                        onClick={() => setViewMode('review')}
                        className="w-full py-4 bg-blue-50 text-blue-600 font-bold rounded-2xl hover:bg-blue-100 transition-all flex items-center justify-center gap-2"
                    >
                        <Eye className="w-4 h-4" /> Review Answers
                    </button>
                </div>
             </div>
        </div>
      );
  }

  // --- REVIEW SCREEN ---
  if (viewMode === 'review') {
    return (
        <div className="absolute inset-4 z-[60] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-right duration-300">
             {/* Header */}
             <div className="px-6 py-5 bg-white border-b border-gray-100 shrink-0 flex items-center justify-between">
                <button onClick={() => setViewMode('score')} className="p-2 -ml-2 rounded-full hover:bg-gray-50">
                    <ArrowRight className="w-6 h-6 text-gray-400 rotate-180" />
                </button>
                <h2 className="text-lg font-bold text-gray-900">Review Answers</h2>
                <div className="w-8"></div>
             </div>

             {/* Review List */}
             <div className="flex-1 overflow-y-auto bg-gray-50/50 p-5 space-y-6">
                {questions.map((q, idx) => {
                    const status = results[idx];
                    const userAnswer = answers[idx];
                    return (
                        <div key={q.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                             <div className="flex items-start gap-3 mb-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${status === 'correct' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                    {status === 'correct' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                                </div>
                                <div className="flex-1">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Question {idx + 1}</span>
                                    <h3 className="font-bold text-gray-800 text-sm">{q.text}</h3>
                                </div>
                             </div>

                             <div className="space-y-2 mb-4">
                                <div className={`p-3 rounded-xl border text-sm ${status === 'correct' ? 'bg-green-50 border-green-100 text-green-800' : 'bg-red-50 border-red-100 text-red-800'}`}>
                                    <span className="text-xs font-bold opacity-70 block mb-0.5">Your Answer:</span>
                                    {userAnswer || "(No Answer)"}
                                </div>
                                {status !== 'correct' && (
                                    <div className="p-3 rounded-xl border bg-gray-50 border-gray-100 text-gray-700 text-sm">
                                        <span className="text-xs font-bold opacity-70 block mb-0.5">Correct Answer:</span>
                                        {String(q.correctAnswer)}
                                    </div>
                                )}
                             </div>
                             
                             {q.explanation && (
                                <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-50 relative">
                                    <h4 className="text-xs font-bold text-blue-800 mb-1 flex items-center gap-1">
                                        <Info className="w-3 h-3" /> Explanation
                                    </h4>
                                    <p className="text-xs text-blue-900/80 leading-relaxed pr-8">
                                        {q.explanation}
                                    </p>
                                    <button 
                                        onClick={(e) => handleAIExplain(e, q.text, userAnswer, String(q.correctAnswer))}
                                        className="absolute top-2 right-2 p-1.5 bg-white text-blue-600 rounded-full shadow-sm hover:bg-blue-50"
                                        title="Ask AI"
                                    >
                                        <Sparkles className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                             )}
                        </div>
                    );
                })}
             </div>
             
             <div className="p-4 border-t border-gray-100 bg-white">
                <button 
                    onClick={onClose}
                    className="w-full py-3 bg-gray-900 text-white font-bold rounded-xl"
                >
                    Close Review
                </button>
             </div>
        </div>
    );
  }

  // --- QUIZ SCREEN ---
  return (
    <div className="absolute inset-4 z-[60] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-300 border border-gray-100">
      
      {/* Header with Colored Indicators */}
      <div className="px-6 py-5 bg-white border-b border-gray-50 shrink-0">
          <div className="flex items-center justify-between mb-4">
              <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-gray-50">
                  <X className="w-6 h-6 text-gray-400" />
              </button>
              <h2 className="text-sm font-bold text-gray-800 uppercase tracking-widest">{subjectName} Quiz</h2>
              <div className="w-8"></div>
          </div>

          {/* Question Indicators */}
          <div className="flex items-center justify-between gap-1">
              {questions.map((_, idx) => {
                  let colorClass = "bg-gray-100";
                  if (idx === currentIndex) colorClass = "bg-blue-500 scale-125 ring-2 ring-blue-100";
                  else if (results[idx] === 'correct') colorClass = "bg-green-500";
                  else if (results[idx] === 'incorrect') colorClass = "bg-red-500";
                  
                  return (
                      <div 
                        key={idx}
                        className={`h-2.5 w-full rounded-full transition-all duration-300 ${colorClass}`}
                      />
                  );
              })}
          </div>
      </div>

      {/* Main Content - Scrollable Question & Options */}
      <div className="flex-1 overflow-y-auto bg-gray-50/50 p-5 scroll-smooth">
          <div className="bg-white rounded-2xl p-5 shadow-sm mb-4">
              <div className="flex items-center gap-2 mb-4">
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold uppercase">
                      Question {currentIndex + 1}
                  </span>
                  <span className="text-xs text-gray-400 font-medium ml-auto">
                      {currentQuestion.type.replace('_', ' ')}
                  </span>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 leading-snug">
                  {currentQuestion.text}
              </h3>
          </div>

          {/* Options / Input */}
          <div className="space-y-3 pb-4">
              {(currentQuestion.type === 'MCQ' || currentQuestion.type === 'TRUE_FALSE') && (
                  currentQuestion.options?.map((option, idx) => {
                      const isSelected = answers[currentIndex] === option;
                      let optionClass = "bg-white border-transparent hover:border-blue-200 text-gray-600";
                      
                      // Highlight logic during feedback
                      if (feedback) {
                          if (option === currentQuestion.correctAnswer) {
                              optionClass = "bg-green-100 border-green-500 text-green-800 ring-1 ring-green-500";
                          } else if (isSelected && feedback === 'incorrect') {
                              optionClass = "bg-red-100 border-red-500 text-red-800 ring-1 ring-red-500";
                          } else {
                              optionClass = "bg-gray-50 opacity-50";
                          }
                      } else if (isSelected) {
                          optionClass = "bg-blue-600 text-white shadow-md transform scale-[1.02]";
                      }

                      return (
                          <button
                            key={idx}
                            onClick={() => handleSelectOption(option)}
                            disabled={!!feedback}
                            className={`
                                w-full p-4 rounded-xl border-2 text-left font-semibold transition-all duration-200
                                ${optionClass}
                            `}
                          >
                              <div className="flex items-center justify-between">
                                  <span>{option}</span>
                                  {feedback && option === currentQuestion.correctAnswer && <Check className="w-5 h-5" />}
                                  {feedback === 'incorrect' && isSelected && <X className="w-5 h-5" />}
                              </div>
                          </button>
                      );
                  })
              )}

              {(currentQuestion.type === 'SHORT_ANSWER' || currentQuestion.type === 'ESSAY') && (
                  <div className="flex flex-col gap-4">
                        {answers[currentIndex] ? (
                            /* COMPLETED STATE: Read-only Text */
                            <div className="w-full relative animate-in fade-in zoom-in-95">
                                <div className={`p-6 rounded-2xl border-2 ${feedback ? 'bg-gray-100 text-gray-700 border-transparent' : 'bg-blue-50 border-blue-200 text-blue-900'} text-lg font-medium leading-relaxed`}>
                                    "{answers[currentIndex]}"
                                </div>
                                {!feedback && (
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
                                    <div className="flex flex-col items-center justify-center py-8 gap-4 animate-in fade-in">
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
                                    <div className="flex flex-col items-center justify-center py-12 gap-4">
                                        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center">
                                            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                                        </div>
                                        <span className="text-sm font-bold text-gray-500">Transcribing...</span>
                                    </div>
                                ) : (
                                    /* IDLE STATE */
                                    <div className="py-4">
                                        <button
                                            onClick={startRecording}
                                            disabled={!!feedback}
                                            className={`
                                                group relative w-full aspect-video max-h-64 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[2rem] 
                                                flex flex-col items-center justify-center shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all
                                                ${feedback ? 'opacity-50 cursor-not-allowed grayscale' : ''}
                                            `}
                                        >
                                            <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mb-4 group-hover:bg-white/30 transition-colors">
                                                <Mic className="w-10 h-10 text-white" />
                                            </div>
                                            <h3 className="text-xl font-bold text-white mb-1">Tap to Record Answer</h3>
                                            <span className="text-white/70 text-xs font-bold bg-black/20 px-3 py-1 rounded-full">
                                                10 Second Limit
                                            </span>
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                  </div>
              )}
          </div>
      </div>

      {/* Explanation Panel (Fixed at bottom above footer) */}
      {feedback && (
          <div className="shrink-0 bg-white border-t border-gray-100 px-5 pt-4 pb-2 z-10 animate-in slide-in-from-bottom-10 fade-in duration-300 shadow-[0_-8px_20px_rgba(0,0,0,0.03)]">
              <div className={`rounded-2xl p-4 border ${feedback === 'correct' ? 'bg-green-50 border-green-100' : 'bg-orange-50 border-orange-100'}`}>
                  <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-full shrink-0 ${feedback === 'correct' ? 'bg-green-200 text-green-700' : 'bg-orange-200 text-orange-700'}`}>
                          {feedback === 'correct' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                          <h4 className={`font-bold text-sm uppercase mb-1 ${feedback === 'correct' ? 'text-green-800' : 'text-orange-800'}`}>
                              {feedback === 'correct' ? 'Correct!' : 'Not quite right'}
                          </h4>
                          <div className="max-h-[25vh] overflow-y-auto pr-1">
                            <p className={`text-sm leading-relaxed mb-2 ${feedback === 'correct' ? 'text-green-900' : 'text-orange-900'}`}>
                                {currentQuestion.explanation}
                            </p>
                            {feedback === 'incorrect' && currentQuestion.type !== 'MCQ' && currentQuestion.type !== 'TRUE_FALSE' && (
                                <div className="text-xs bg-white/60 p-2 rounded-lg mt-2">
                                    <strong>Correct Answer:</strong> {String(currentQuestion.correctAnswer)}
                                </div>
                            )}
                          </div>
                      </div>
                      <button 
                        onClick={handleAIExplain}
                        className="p-2 bg-white rounded-full shadow-sm text-blue-600 hover:bg-blue-50 shrink-0"
                      >
                          <Info className="w-5 h-5" />
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Footer Controls */}
      <div className="p-5 border-t border-gray-100 bg-white shrink-0 pt-3">
          {!feedback ? (
            <button 
                onClick={checkAnswer}
                disabled={!answers[currentIndex] || isGrading || isRecording || isTranscribing}
                className={`
                    w-full py-4 rounded-2xl font-bold text-lg shadow-lg transition-all active:scale-[0.98]
                    ${(!answers[currentIndex] || isRecording || isTranscribing)
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }
                `}
            >
                {isGrading ? 'Grading...' : 'Check'}
            </button>
          ) : (
            <button 
                onClick={handleNext}
                className={`
                    w-full py-4 rounded-2xl font-bold text-lg shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2
                    ${currentIndex === totalQuestions - 1 
                        ? 'bg-gray-900 text-white hover:bg-black' 
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }
                `}
            >
                {currentIndex === totalQuestions - 1 ? 'Finish Quiz' : 'Next Question'}
                <ArrowRight className="w-5 h-5" />
            </button>
          )}
      </div>

      {/* AI Explanation Modal */}
      {explanationModal?.isOpen && (
            <div 
                className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200"
                onClick={() => setExplanationModal(null)}
            >
                <div 
                    className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl relative animate-in zoom-in-95 duration-200 overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 z-0"></div>
                    <button onClick={() => setExplanationModal(null)} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 z-10"><X className="w-5 h-5" /></button>

                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white shadow-md">
                                <Sparkles className="w-5 h-5" />
                            </div>
                            <h3 className="font-bold text-gray-900 text-lg">AI Tutor</h3>
                        </div>

                        <div className="bg-gray-50 rounded-2xl p-4 min-h-[100px] max-h-[60vh] overflow-y-auto">
                            {explanationModal.isLoading ? (
                                <div className="space-y-3 p-2">
                                    <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
                                    <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse"></div>
                                    <div className="h-4 bg-gray-200 rounded w-4/5 animate-pulse"></div>
                                </div>
                            ) : (
                                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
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

    </div>
  );
};

export default TakeQuizView;
