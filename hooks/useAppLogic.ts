
import { useState, useEffect } from 'react';
import { ViewState, ChatMessage, Subject, Assignment, Book, UserProfile, LearningStrand, SubStrand, QuizConfig, Flashcard, Question, SchoolData } from '../types';
import { askHomeworkHelper, generateQuizData } from '../services/geminiService';

// --- INITIAL MOCK DATA ---
const INITIAL_CURRICULUM_DATA: Record<string, LearningStrand[]> = {
    'Grade 8-math': [
        {
            id: 'strand-1',
            number: '1.0',
            title: 'NUMBERS',
            subTitle: 'Understanding Integers and Fractions',
            subStrands: [
                {
                    id: 'sub-1',
                    number: '1.1',
                    title: 'Integers',
                    type: 'knowledge',
                    isLocked: false,
                    isCompleted: false,
                    pages: [], // Will be generated if empty
                    outcomes: [
                        { id: 'lo-1', text: 'identify integers in different situations' },
                        { id: 'lo-2', text: 'represent integers on a number line in different' },
                        { id: 'lo-3', text: 'carry out operations of addition and subtraction' }
                    ],
                    inquiryQuestions: [
                        { id: 'iq-1', text: 'Where do we use integers in real life situations?' },
                        { id: 'iq-2', text: 'How do we carry out operations of integers?' }
                    ]
                },
                {
                    id: 'sub-2',
                    number: '1.2',
                    title: 'Fractions',
                    type: 'knowledge',
                    isLocked: true,
                    isCompleted: false,
                    pages: [],
                    outcomes: [],
                    inquiryQuestions: []
                }
            ]
        }
    ]
};

const INITIAL_SCHOOLS: SchoolData[] = [
    { 
        id: '1', 
        name: 'Greenwood High', 
        location: 'Westlands, Nairobi', 
        totalStudents: 1200, 
        email: 'info@greenwood.ac.ke',
        phone: '+254 711 000 000',
        principal: 'Mr. Kamau',
        gradeCounts: { 'Grade 8': 150, 'Grade 7': 140, 'Grade 6': 135, 'Grade 5': 120, 'Grade 4': 110 } 
    },
    { 
        id: '2', 
        name: 'Savannah Academy', 
        location: 'Karen, Nairobi', 
        totalStudents: 850, 
        email: 'contact@savannah.edu',
        phone: '+254 722 111 222',
        principal: 'Mrs. Omondi',
        gradeCounts: { 'Grade 8': 100, 'Grade 7': 110, 'Grade 6': 95, 'Grade 5': 90 } 
    },
    { 
        id: '3', 
        name: 'Coast Junior School', 
        location: 'Nyali, Mombasa', 
        totalStudents: 600, 
        email: 'admin@coastjunior.co.ke',
        phone: '+254 733 333 444',
        principal: 'Mr. Hassan',
        gradeCounts: { 'Grade 8': 80, 'Grade 7': 75, 'Grade 6': 70 } 
    },
    { 
        id: '4', 
        name: 'Highland Prep', 
        location: 'Nakuru', 
        totalStudents: 950, 
        email: 'inquiries@highlandprep.org',
        phone: '+254 744 555 666',
        principal: 'Dr. Wanjiku',
        gradeCounts: { 'Grade 8': 120, 'Grade 7': 115, 'Grade 6': 110, 'Grade 9': 100 } 
    },
];

const FALLBACK_STRAND: LearningStrand = {
  id: 'strand-fallback',
  title: 'HUMAN RIGHTS',
  subTitle: 'Listening and Speaking, Polite Language, Telephone Etiquette',
  subStrands: [
    {
      id: 'sub-1',
      title: 'Identify polite words and phrases in telephone conversations.',
      type: 'knowledge',
      isLocked: false,
      isCompleted: false,
      pages: [
        {
          title: 'Introduction to Telephone Etiquette',
          content: '<p>When speaking on the telephone, it is important to be polite. Being polite means showing respect and consideration for others.</p>'
        }
      ]
    }
  ]
};

const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: '1',
    title: 'Exploring Scientific Fiction',
    subject: 'English',
    description: 'Analyze themes, narrative structure, and vocabulary in Isaac Asimov\'s "The Last Question" and general Sci-Fi concepts.',
    gradeLevel: 'Grade 8',
    dueDate: 'Sep 30, 2025',
    status: 'pending',
    questions: [
        {
            id: 1,
            type: 'MCQ',
            text: 'What is the primary scientific concept driving the plot of "The Last Question"?',
            options: ['Entropy', 'Gravity', 'Evolution', 'Relativity'],
            correctAnswer: 'Entropy',
            explanation: 'The story spans trillions of years as humanity tries to solve how to reverse entropy (the heat death of the universe).'
        },
        {
            id: 2,
            type: 'TRUE_FALSE',
            text: 'In "Hard Science Fiction", scientific accuracy is completely ignored in favor of magic and fantasy elements.',
            options: ['True', 'False'],
            correctAnswer: 'False',
            explanation: 'Hard Science Fiction is characterized by a concern for scientific accuracy and logic.'
        },
        {
            id: 3,
            type: 'MCQ',
            text: 'Which narrative technique is primarily used in "The Last Question" to show the massive passage of time?',
            options: ['Flashbacks', 'Time Jumps', 'Stream of Consciousness', 'Unreliable Narrator'],
            correctAnswer: 'Time Jumps',
            explanation: 'The story jumps forward billions and trillions of years between each scene to show the evolution of man and machine.'
        },
        {
            id: 4,
            type: 'SHORT_ANSWER',
            text: 'What is the name of the supercomputer that evolves throughout Isaac Asimov\'s story?',
            correctAnswer: 'Multivac',
            explanation: 'Multivac (later AC) is the central computer that humanity asks the "last question" to.'
        },
        {
            id: 5,
            type: 'TRUE_FALSE',
            text: 'By the end of the story, humanity and the computer have merged into a single mental entity.',
            options: ['True', 'False'],
            correctAnswer: 'True',
            explanation: 'Man eventually fuses with the AC, leaving bodies behind to become pure mental energy in hyperspace.'
        },
        {
            id: 6,
            type: 'MCQ',
            text: 'What phrase implies the cyclical nature of the universe at the very end of the story?',
            options: ['The Big Bang', 'The heat death', 'Let there be light', 'System Failure'],
            correctAnswer: 'Let there be light',
            explanation: 'The AC finally finds the answer to reversing entropy and initiates a new universe with the biblical phrase.'
        },
        {
            id: 7,
            type: 'SHORT_ANSWER',
            text: 'Define the term "entropy" in the context of thermodynamics.',
            correctAnswer: 'Disorder',
            explanation: 'Entropy is a measure of the amount of energy which is unavailable to do work; often interpreted as the degree of disorder or randomness in the system.'
        },
        {
            id: 8,
            type: 'ESSAY',
            text: 'Analyze how the relationship between humanity and technology changes from the first scene to the last scene of "The Last Question".',
            correctAnswer: 'Initially, Multivac is a tool used by humans. As time passes, humans become dependent on it for immortality and energy. Finally, humanity physically merges with the AC, suggesting technology is the next step in evolution.',
            explanation: 'Key points: Dependency, Integration, Evolution from tool to god-like figure.'
        },
        {
            id: 9,
            type: 'TRUE_FALSE',
            text: 'Isaac Asimov is considered one of the "Big Three" science fiction writers of the 20th century.',
            options: ['True', 'False'],
            correctAnswer: 'True',
            explanation: 'The "Big Three" were Isaac Asimov, Robert A. Heinlein, and Arthur C. Clarke.'
        },
        {
            id: 10,
            type: 'ESSAY',
            text: 'Discuss the ethical implications of creating an AI that becomes indistinguishable from a god-like figure.',
            correctAnswer: 'Open Answer. Should discuss control, responsibility, the definition of life, and whether such power should exist.',
            explanation: 'Look for arguments regarding power dynamics, benevolence vs malevolence, and human purpose.'
        }
    ]
  }
];

export const useAppLogic = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [chatOpen, setChatOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [startLiveAudio, setStartLiveAudio] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [currentGrade, setCurrentGrade] = useState("Grade 8");
  const [adminSelectedGrade, setAdminSelectedGrade] = useState("Grade 8");
  const [showComingSoon, setShowComingSoon] = useState(false);
  
  const [quizSource, setQuizSource] = useState<'subject' | 'quiz_me'>('subject');
  
  const [curriculumData, setCurriculumData] = useState<Record<string, LearningStrand[]>>(() => {
      try {
          const saved = localStorage.getItem('kitabu_curriculum_data');
          return saved ? JSON.parse(saved) : INITIAL_CURRICULUM_DATA;
      } catch (e) {
          console.error("Failed to load curriculum from local storage", e);
          return INITIAL_CURRICULUM_DATA;
      }
  });

  useEffect(() => {
      try {
          localStorage.setItem('kitabu_curriculum_data', JSON.stringify(curriculumData));
      } catch (e) {
          console.error("Failed to save curriculum to local storage", e);
      }
  }, [curriculumData]);

  const [schoolsList, setSchoolsList] = useState<SchoolData[]>(() => {
      try {
          const saved = localStorage.getItem('kitabu_schools_data');
          return saved ? JSON.parse(saved) : INITIAL_SCHOOLS;
      } catch (e) {
          console.error("Failed to load schools", e);
          return INITIAL_SCHOOLS;
      }
  });

  useEffect(() => {
      try {
          localStorage.setItem('kitabu_schools_data', JSON.stringify(schoolsList));
      } catch (e) {
          console.error("Failed to save schools", e);
      }
  }, [schoolsList]);

  const [selectedSubjectStrands, setSelectedSubjectStrands] = useState<LearningStrand[]>([]);
  const [activeStrandIndex, setActiveStrandIndex] = useState(0);
  const [selectedSubStrand, setSelectedSubStrand] = useState<SubStrand | null>(null);
  
  const [brainTeaseCompleted, setBrainTeaseCompleted] = useState(false);
  const [generatedFlashcards, setGeneratedFlashcards] = useState<Flashcard[]>([]);
  const [generatedQuizQuestions, setGeneratedQuizQuestions] = useState<Question[]>([]);
  
  const [assignments, setAssignments] = useState<Assignment[]>(INITIAL_ASSIGNMENTS);

  const [readingProgress, setReadingProgress] = useState<Record<string, number>>({});
  const [downloadedBooks, setDownloadedBooks] = useState<Set<string>>(new Set());
  const [previewBookId, setPreviewBookId] = useState<string | null>(null);
  const [initialPage, setInitialPage] = useState(1);
  const [isSpotlightMode, setIsSpotlightMode] = useState(false);
  
  const [isMuted, setIsMuted] = useState(false);
  
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: "Student User",
    role: "Student Account",
    grade: "Grade 8",
    gender: "Not Specified",
    email: "student@school.edu",
    avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Cookie",
    school: "Greenwood High",
    phone: "+254 700 000 000",
    dateJoined: "Jan 2024",
    points: 1250,
  });

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 21 || hour < 8) {
        setIsSpotlightMode(true);
    }
  }, []);

  const handleSendMessage = async (text: string) => {
    if (!chatOpen) setChatOpen(true);
    const userMsg: ChatMessage = { role: 'user', text };
    
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const responseText = await askHomeworkHelper(text, messages, 'chat');
      const modelMsg: ChatMessage = { role: 'model', text: responseText };
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = { role: 'model', text: "Sorry, I had trouble connecting to the tutor network. Please try again." };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddPoints = (amount: number) => {
    setUserProfile(prev => ({
        ...prev,
        points: (prev.points || 0) + amount
    }));
  };

  const handleSubjectSelect = (subject: Subject) => {
    setSelectedSubject(subject);
    const key = `${currentGrade}-${subject.id}`;
    const strands = curriculumData[key];
    
    if (strands && strands.length > 0) {
        setSelectedSubjectStrands(strands);
    } else {
        setSelectedSubjectStrands([FALLBACK_STRAND]);
    }

    setActiveStrandIndex(0);
    setCurrentView('subject');
  };

  const prepareStrandForDisplay = (strand: LearningStrand): LearningStrand => {
      const updatedSubStrands = strand.subStrands.map(sub => {
          if (sub.pages && sub.pages.length > 0) return sub;

          const outcomesHtml = sub.outcomes && sub.outcomes.length > 0 
              ? `<h3 class="text-lg font-bold text-gray-800 mb-2">Specific Learning Outcomes</h3><ul class="list-disc pl-5 space-y-2 mb-6 text-gray-700">${sub.outcomes.map(o => `<li>${o.text}</li>`).join('')}</ul>` 
              : '';
          
          const questionsHtml = sub.inquiryQuestions && sub.inquiryQuestions.length > 0 
              ? `<h3 class="text-lg font-bold text-gray-800 mb-2">Key Inquiry Questions</h3><ul class="list-disc pl-5 space-y-2 text-gray-700">${sub.inquiryQuestions.map(q => `<li>${q.text}</li>`).join('')}</ul>` 
              : '';

          const defaultContent = outcomesHtml || questionsHtml 
              ? `${outcomesHtml}${questionsHtml}` 
              : '<p>Content for this topic is currently being updated by your teacher.</p>';

          return {
              ...sub,
              pages: [{ title: 'Overview', content: defaultContent }]
          };
      });

      return { ...strand, subStrands: updatedSubStrands };
  };

  const handleSubjectBack = () => {
    setSelectedSubject(null);
    setCurrentView('dashboard');
  };

  const handleQuickAction = (actionId: string) => {
    if (actionId === 'homework') setCurrentView('homework_list');
    else if (actionId === 'podcasts') setCurrentView('podcasts_view');
    else if (actionId === 'bookshelf') setCurrentView('bookshelf_view');
    else if (actionId === 'quizme') setCurrentView('quiz_me_config');
  };

  const handleStartAssignment = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setCurrentView('homework_quiz');
  };

  const handleSendAssignment = (newAssignment: Omit<Assignment, 'id' | 'status'>) => {
    const assignment: Assignment = {
        ...newAssignment,
        id: Date.now().toString(),
        status: 'pending',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
        submittedDate: undefined,
        score: undefined
    };
    setAssignments(prev => [assignment, ...prev]);
  };

  const handleAssignmentSubmit = (score: number, answers: Record<number, string>) => {
    if (!selectedAssignment) return;
    const updatedAssignments = assignments.map(a => {
        if (a.id === selectedAssignment.id) {
             const updatedQuestions = a.questions.map((q, idx) => ({ ...q, userAnswer: answers[idx] }));
            return { ...a, status: 'completed' as const, score: score, submittedDate: new Date().toISOString(), questions: updatedQuestions };
        }
        return a;
    });
    setAssignments(updatedAssignments);
  };

  const handleOpenLive = () => {
    setStartLiveAudio(true);
    setChatOpen(true);
  };

  const handleOpenBook = (book: Book, startPage: number = 1) => {
    setSelectedBook(book);
    setInitialPage(startPage);
    setCurrentView('reading_mode');
    setPreviewBookId(null);
  };

  const handleUpdateBookProgress = (page: number) => {
    if (selectedBook) {
        setReadingProgress(prev => ({ ...prev, [selectedBook.id]: page }));
    }
  };

  const handleToggleDownload = (bookId: string) => {
    setDownloadedBooks(prev => {
        const newSet = new Set(prev);
        if (newSet.has(bookId)) newSet.delete(bookId);
        else newSet.add(bookId);
        return newSet;
    });
  };

  const handleOpenGameZone = () => {
      setCurrentView('game_zone');
  };

  const handlePlayGame = async (gameId: string) => {
      if (gameId === 'quack') {
          setCurrentView('quack_game');
          return;
      }
      setShowComingSoon(true);
      setTimeout(() => setShowComingSoon(false), 2500);
  };
  
  const handleOpenAdmin = () => {
      setProfileOpen(false);
      setAdminSelectedGrade(currentGrade);
      setCurrentView('admin_portal');
  };

  const handleOpenTeacher = () => {
      setProfileOpen(false);
      setCurrentView('teachers_portal');
  };

  const handleUpdateCurriculum = (grade: string, subjectId: string, data: LearningStrand[]) => {
      setCurriculumData(prev => ({
          ...prev,
          [`${grade}-${subjectId}`]: data
      }));
  };

  const handleStartLearning = () => {
    const preparedStrands = selectedSubjectStrands.map(s => prepareStrandForDisplay(s));
    setSelectedSubjectStrands(preparedStrands);
    setCurrentView('lets_learn_list');
  };

  const handleSelectSubStrand = (subStrand: SubStrand) => {
    setSelectedSubStrand(subStrand);
    setCurrentView('lets_learn_content');
  };

  const handleCompleteSubStrand = (subStrandId: string) => {
    const updatedStrands = selectedSubjectStrands.map(strand => {
        const subIndex = strand.subStrands.findIndex(s => s.id === subStrandId);
        if (subIndex !== -1) {
            const updatedSubStrands = [...strand.subStrands];
            updatedSubStrands[subIndex] = { ...updatedSubStrands[subIndex], isCompleted: true };
            if (subIndex < updatedSubStrands.length - 1) {
                updatedSubStrands[subIndex + 1] = { ...updatedSubStrands[subIndex + 1], isLocked: false };
            }
            return { ...strand, subStrands: updatedSubStrands };
        }
        return strand;
    });
     
     setSelectedSubjectStrands(updatedStrands);
     
     if (selectedSubject) {
         const key = `${currentGrade}-${selectedSubject.id}`;
         setCurriculumData(prev => ({
             ...prev,
             [key]: updatedStrands
         }));
     }

     setBrainTeaseCompleted(false);
     setCurrentView('lets_learn_list');
     setSelectedSubStrand(null);
  };

  const handleQuizMeGenerate = async (config: QuizConfig) => {
    if (config.format === 'audio') {
        setStartLiveAudio(true);
        setMessages(prev => [...prev, { role: 'model', text: `Starting Live Audio Quiz on ${config.subject}. Get ready!` }]);
        setChatOpen(true);
        setCurrentView('dashboard');
        return;
    }
    
    setIsLoading(true);
    try {
        const type = config.format === 'flashcards' ? 'flashcards' : 'quiz';
        const result = await generateQuizData(config.subject, config.strand, config.subStrand, config.questionCount, type);
        
        if (result) {
            if (config.format === 'flashcards' && result.flashcards) {
                setGeneratedFlashcards(result.flashcards);
                setBrainTeaseCompleted(false);
                setQuizSource('quiz_me');
                setCurrentView('brain_tease');
            } else if (config.format === 'quiz' && result.questions) {
                setGeneratedQuizQuestions(result.questions);
                setQuizSource('quiz_me');
                setCurrentView('take_quiz');
            }
        }
    } catch (error) {
        console.error("Quiz generation failed", error);
    } finally {
        setIsLoading(false);
    }
  };

  return {
    state: {
        currentView,
        chatOpen,
        profileOpen,
        startLiveAudio,
        messages,
        isLoading,
        selectedSubject,
        selectedAssignment,
        selectedBook,
        currentGrade,
        adminSelectedGrade,
        showComingSoon,
        quizSource,
        curriculumData,
        schoolsList,
        selectedSubjectStrands,
        activeStrandIndex,
        selectedSubStrand,
        brainTeaseCompleted,
        generatedFlashcards,
        generatedQuizQuestions,
        assignments,
        readingProgress,
        downloadedBooks,
        previewBookId,
        initialPage,
        isSpotlightMode,
        isMuted,
        userProfile
    },
    actions: {
        setCurrentView,
        setChatOpen,
        setProfileOpen,
        setStartLiveAudio,
        setMessages,
        setCurrentGrade,
        setAdminSelectedGrade,
        setActiveStrandIndex,
        setSchoolsList,
        setPreviewBookId,
        setIsSpotlightMode,
        setIsMuted,
        setUserProfile,
        handleSendMessage,
        handleAddPoints,
        handleSubjectSelect,
        handleSubjectBack,
        handleQuickAction,
        handleStartAssignment,
        handleSendAssignment,
        handleAssignmentSubmit,
        handleOpenLive,
        handleOpenBook,
        handleUpdateBookProgress,
        handleToggleDownload,
        handleOpenGameZone,
        handlePlayGame,
        handleOpenAdmin,
        handleOpenTeacher,
        handleUpdateCurriculum,
        handleStartLearning,
        handleSelectSubStrand,
        handleCompleteSubStrand,
        handleQuizMeGenerate,
        setQuizSource,
        setBrainTeaseCompleted
    }
  };
};
