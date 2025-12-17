import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Settings, BookOpen, Moon, Sun, List, Volume2, VolumeX, Type } from 'lucide-react';
import { Book } from '../types';

interface BookReaderProps {
  book: Book;
  onClose: () => void;
  initialPage: number;
  onUpdateProgress: (page: number) => void;
  isSpotlightMode: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
}

const BookReader: React.FC<BookReaderProps> = ({ 
    book, 
    onClose, 
    initialPage, 
    onUpdateProgress, 
    isSpotlightMode,
    isMuted,
    onToggleMute
}) => {
  const [page, setPage] = useState(initialPage);
  const [theme, setTheme] = useState<'light' | 'sepia' | 'dark'>('light');
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
  const [showSettings, setShowSettings] = useState(false);
  const [content, setContent] = useState<{title?: string; paragraphs: string[]}>({ paragraphs: [] });
  
  // Swipe State
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const totalPages = 142; // Mock total pages

  // Sync theme with Spotlight Mode
  useEffect(() => {
    if (isSpotlightMode) {
        setTheme('dark');
    } else {
        setTheme('light');
    }
  }, [isSpotlightMode]);

  // Update parent progress whenever page changes
  useEffect(() => {
    onUpdateProgress(page);
  }, [page, onUpdateProgress]);

  // Clean up speech when unmounting
  useEffect(() => {
    return () => {
        window.speechSynthesis.cancel();
    };
  }, []);

  // --- Content Generator & Narration Data ---
  
  const getPageData = useCallback((pageNum: number) => {
      // Logic to simulate real book content
      if (pageNum === 1) {
          return {
              title: "Table of Contents",
              paragraphs: ["Chapter 1: The Beginning", "Chapter 2: The Middle", "Chapter 3: The End", "About the Author"]
          };
      }
      
      // Providing some real-ish text so the TTS sounds good (from public domain sources concepts)
      const texts = [
          "It was a bright cold day in April, and the clocks were striking thirteen.",
          "Call me Ishmael. Some years ago—never mind how long precisely—having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world.",
          "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.",
          "Happy families are all alike; every unhappy family is unhappy in its own way.",
          "In a hole in the ground there lived a hobbit. Not a nasty, dirty, wet hole, filled with the ends of worms and an oozy smell, nor yet a dry, bare, sandy hole with nothing in it to sit down on or to eat: it was a hobbit-hole, and that means comfort.",
          "All children, except one, grow up. They soon know that they will grow up, and the way Wendy knew was this.",
          "The man in black fled across the desert, and the gunslinger followed.",
          "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness."
      ];
      
      // Randomly select text based on page number to keep it consistent
      const seed = pageNum % texts.length;
      const mainText = texts[seed];
      
      return {
          paragraphs: [
              mainText,
              "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
              "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."
          ]
      };
  }, []);

  useEffect(() => {
      const data = getPageData(page);
      setContent(data);

      // Simple TTS trigger if not muted
      if (!isMuted && page > 1) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(data.paragraphs[0]);
          utterance.rate = 1.0;
          utterance.pitch = 1.0;
          window.speechSynthesis.speak(utterance);
      } else {
          window.speechSynthesis.cancel();
      }

  }, [page, getPageData, isMuted]);

  // Touch handlers for swipe
  const minSwipeDistance = 50;
  const onTouchStart = (e: React.TouchEvent) => {
      setTouchEnd(null);
      setTouchStart(e.targetTouches[0].clientX);
  };
  const onTouchMove = (e: React.TouchEvent) => setTouchEnd(e.targetTouches[0].clientX);
  const onTouchEnd = () => {
      if (!touchStart || !touchEnd) return;
      const distance = touchStart - touchEnd;
      const isLeftSwipe = distance > minSwipeDistance;
      const isRightSwipe = distance < -minSwipeDistance;
      if (isLeftSwipe && page < totalPages) setPage(p => p + 1);
      if (isRightSwipe && page > 1) setPage(p => p - 1);
  };

  const themeClasses = {
      light: 'bg-white text-gray-900',
      sepia: 'bg-[#f4ecd8] text-[#5b4636]',
      dark: 'bg-gray-900 text-gray-300'
  };

  const fontSizeClasses = {
      sm: 'text-sm',
      base: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl'
  };

  return (
    <div className={`fixed inset-0 z-[60] flex flex-col ${themeClasses[theme]} transition-colors duration-300`}>
        {/* Header */}
        <div className={`flex items-center justify-between px-4 py-3 border-b ${theme === 'dark' ? 'border-gray-800' : 'border-gray-200/50'}`}>
            <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-black/5 transition-colors">
                <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex flex-col items-center">
                <h2 className="text-xs font-bold uppercase tracking-widest opacity-70 line-clamp-1 max-w-[150px]">{book.title}</h2>
                <span className="text-[10px] opacity-50">Page {page} of {totalPages}</span>
            </div>
            <div className="flex items-center gap-1">
                 <button onClick={onToggleMute} className="p-2 rounded-full hover:bg-black/5 transition-colors">
                    {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                 </button>
                 <button 
                    onClick={() => setShowSettings(!showSettings)} 
                    className={`p-2 rounded-full transition-colors ${showSettings ? 'bg-black/10' : 'hover:bg-black/5'}`}
                 >
                    <Settings className="w-5 h-5" />
                 </button>
            </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
            <div className={`absolute top-[60px] right-4 z-20 w-64 rounded-xl shadow-xl border p-4 animate-in slide-in-from-top-2 duration-200 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold uppercase opacity-60">Theme</span>
                    <div className="flex gap-2 bg-black/5 p-1 rounded-lg">
                        <button onClick={() => setTheme('light')} className={`p-2 rounded-md ${theme === 'light' ? 'bg-white shadow-sm' : ''}`}><Sun className="w-4 h-4" /></button>
                        <button onClick={() => setTheme('sepia')} className={`p-2 rounded-md ${theme === 'sepia' ? 'bg-[#f4ecd8] shadow-sm' : ''}`}><BookOpen className="w-4 h-4 text-[#5b4636]" /></button>
                        <button onClick={() => setTheme('dark')} className={`p-2 rounded-md ${theme === 'dark' ? 'bg-gray-700 text-white shadow-sm' : ''}`}><Moon className="w-4 h-4" /></button>
                    </div>
                </div>
                <div className="flex items-center justify-between">
                     <span className="text-xs font-bold uppercase opacity-60">Size</span>
                     <div className="flex gap-2 items-center">
                        <button onClick={() => setFontSize('sm')} className={`p-1.5 rounded-md ${fontSize === 'sm' ? 'bg-black/10' : ''}`}><Type className="w-3 h-3" /></button>
                        <button onClick={() => setFontSize('base')} className={`p-1.5 rounded-md ${fontSize === 'base' ? 'bg-black/10' : ''}`}><Type className="w-4 h-4" /></button>
                        <button onClick={() => setFontSize('lg')} className={`p-1.5 rounded-md ${fontSize === 'lg' ? 'bg-black/10' : ''}`}><Type className="w-5 h-5" /></button>
                        <button onClick={() => setFontSize('xl')} className={`p-1.5 rounded-md ${fontSize === 'xl' ? 'bg-black/10' : ''}`}><Type className="w-6 h-6" /></button>
                     </div>
                </div>
            </div>
        )}

        {/* Content Area */}
        <div 
            className="flex-1 overflow-y-auto px-6 py-8 relative"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
        >
            <div className={`max-w-xl mx-auto ${fontSizeClasses[fontSize]} leading-relaxed space-y-6 font-serif`}>
                {content.title && (
                    <h1 className="text-2xl font-bold text-center mb-8">{content.title}</h1>
                )}
                {content.paragraphs.map((para, idx) => (
                    <p key={idx} className="text-justify indent-6">
                        {para}
                    </p>
                ))}
            </div>
        </div>

        {/* Footer / Progress */}
        <div className={`px-4 py-4 border-t ${theme === 'dark' ? 'border-gray-800' : 'border-gray-200/50'} flex items-center justify-between text-xs font-medium opacity-60`}>
             <button 
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="disabled:opacity-30 p-2 hover:bg-black/5 rounded-full"
             >
                Prev
             </button>
             <span>{Math.round((page / totalPages) * 100)}% Completed</span>
             <button 
                disabled={page >= totalPages}
                onClick={() => setPage(p => p + 1)}
                className="disabled:opacity-30 p-2 hover:bg-black/5 rounded-full"
             >
                Next
             </button>
        </div>
    </div>
  );
};

export default BookReader;