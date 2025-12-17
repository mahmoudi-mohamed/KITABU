
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, X, BookOpen, Lightbulb, Download, Check, Trash2, Loader2, Wifi, Book as BookIcon, GraduationCap } from 'lucide-react';
import { Book, UserProfile } from '../types';

interface BookShelfViewProps {
  onBack: () => void;
  onOpenBook: (book: Book, startPage?: number) => void;
  user: UserProfile;
  readingProgress: Record<string, number>;
  previewBookId: string | null;
  onClearPreviewBookId: () => void;
  isSpotlightMode: boolean;
  onToggleSpotlight: () => void;
  downloadedBooks: Set<string>;
  onToggleDownload: (bookId: string) => void;
}

const mockBooks: Book[] = [
  { id: '1', title: 'Biology Form 4', author: 'K.L.B', spineColor: 'bg-emerald-700', textColor: 'text-white', height: 'h-36', spinePattern: 'plain' },
  { id: '2', title: 'History of Africa', author: 'Prof. Ogot', spineColor: 'bg-amber-700', textColor: 'text-white', height: 'h-40', spinePattern: 'banded' },
  { id: '3', title: 'Pure Mathematics', author: 'J.K. Backhouse', spineColor: 'bg-blue-800', textColor: 'text-white', height: 'h-36', spinePattern: 'striped' },
  { id: '4', title: 'Intro to Poetry', author: 'A.D. Amateshe', spineColor: 'bg-pink-600', textColor: 'text-white', height: 'h-32', spinePattern: 'plain' },
  { id: '5', title: 'Physics Principles', author: 'Abbott', spineColor: 'bg-slate-800', textColor: 'text-white', height: 'h-40', spinePattern: 'plain' },
  { id: '6', title: 'Chemistry', author: 'R. Gallagher', spineColor: 'bg-yellow-500', textColor: 'text-yellow-900', height: 'h-36', spinePattern: 'banded' },
  { id: '7', title: 'Public Speaking', author: 'Dale Carnegie', spineColor: 'bg-indigo-600', textColor: 'text-white', height: 'h-32', spinePattern: 'plain' },
  { id: '8', title: 'Passing Exams', author: 'Study Guide', spineColor: 'bg-red-600', textColor: 'text-white', height: 'h-28', spinePattern: 'striped' },
  { id: '9', title: 'Geography', author: 'Earth Sciences', spineColor: 'bg-teal-700', textColor: 'text-white', height: 'h-36', spinePattern: 'plain' },
  { id: '10', title: 'The River Between', author: 'Ngugi wa Thiong\'o', spineColor: 'bg-orange-600', textColor: 'text-white', height: 'h-32', spinePattern: 'plain' },
  { id: '11', title: 'Secondary Algebra', author: 'Math Dept', spineColor: 'bg-cyan-700', textColor: 'text-white', height: 'h-36', spinePattern: 'banded' },
  { id: '12', title: 'Business Studies', author: 'K.L.B', spineColor: 'bg-gray-700', textColor: 'text-white', height: 'h-36', spinePattern: 'plain' },
];

const BookShelfView: React.FC<BookShelfViewProps> = ({ 
    onBack, 
    onOpenBook, 
    user, 
    readingProgress,
    previewBookId,
    onClearPreviewBookId,
    isSpotlightMode,
    onToggleSpotlight,
    downloadedBooks,
    onToggleDownload
}) => {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [downloadingBookId, setDownloadingBookId] = useState<string | null>(null);

  // Effect to handle navigation back from Reader -> Preview Modal
  useEffect(() => {
    if (previewBookId) {
        const book = mockBooks.find(b => b.id === previewBookId);
        if (book) {
            setSelectedBook(book);
        }
    }
  }, [previewBookId]);

  const handleCloseModal = () => {
      setSelectedBook(null);
      onClearPreviewBookId();
  };

  // Helper to determine start page
  const getSavedPage = (bookId: string) => {
      return readingProgress[bookId] || 1;
  };

  const handleDownloadClick = (e: React.MouseEvent, bookId: string) => {
    e.stopPropagation();
    if (downloadedBooks.has(bookId)) {
        // Toggle off / remove download
        onToggleDownload(bookId);
    } else {
        // Simulate download
        setDownloadingBookId(bookId);
        setTimeout(() => {
            onToggleDownload(bookId);
            setDownloadingBookId(null);
        }, 2000);
    }
  };

  // Return a cute small emoji
  const getAvatarEmoji = () => {
    return '🧸';
  };

  return (
    <div 
        className={`
            fixed inset-0 z-50 flex flex-col animate-in slide-in-from-right duration-300 font-hand transition-colors duration-700
            ${isSpotlightMode ? 'bg-[#1c1917] text-gray-100' : 'bg-[#fdf2e9] text-gray-800'}
        `}
    >
      {/* Spotlight Effect Overlay */}
      <div 
        className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-700 ${isSpotlightMode ? 'opacity-100' : 'opacity-0'}`}
        style={{
            background: 'radial-gradient(circle at 50% 20%, rgba(255, 230, 200, 0.15) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0.6) 90%)'
        }}
      ></div>

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-6 z-10 relative">
         <button onClick={onBack} className={`p-2 -ml-2 rounded-full transition-colors ${isSpotlightMode ? 'hover:bg-white/10 text-gray-200' : 'hover:bg-black/5 text-gray-800'}`}>
           <ArrowLeft className="w-6 h-6" />
         </button>
         <h1 className="text-2xl font-bold tracking-tight font-sans transition-colors duration-700">
            {user.name.split(' ')[0]}'s Library
         </h1>
         <button 
            onClick={onToggleSpotlight}
            className={`p-2 -mr-2 rounded-full transition-all duration-300 ${isSpotlightMode ? 'bg-yellow-500/20 text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.5)]' : 'hover:bg-black/5 text-gray-400'}`}
         >
            <Lightbulb className={`w-6 h-6 ${isSpotlightMode ? 'fill-yellow-400' : ''}`} />
         </button>
      </div>

      {/* Shelf Container */}
      <div className="flex-1 overflow-y-auto px-6 pb-24 pt-4 z-10 relative">
        
        {/* Helper function to render a shelf row */}
        {[0, 1].map((shelfIndex) => (
            <div key={shelfIndex} className="mb-16 relative">
                {/* Books Row */}
                <div className="flex items-end justify-center gap-1.5 px-4 z-10 relative">
                    {mockBooks.slice(shelfIndex * 6, (shelfIndex + 1) * 6).map((book) => {
                        const isDownloaded = downloadedBooks.has(book.id);
                        return (
                            <button
                                key={book.id}
                                onClick={(e) => {
                                    e.stopPropagation(); 
                                    setSelectedBook(book);
                                }}
                                className={`
                                    relative w-9 sm:w-11 ${book.height} ${book.spineColor} ${book.textColor} 
                                    rounded-sm shadow-sm hover:-translate-y-2 transition-transform duration-200
                                    flex flex-col items-center justify-center overflow-hidden border-l border-white/20 border-r border-black/10
                                    ${isSpotlightMode ? 'brightness-[0.85] hover:brightness-100' : ''}
                                `}
                            >
                                {/* Spine Details */}
                                {book.spinePattern === 'banded' && (
                                    <div className="absolute top-4 w-full h-1 bg-white/30"></div>
                                )}
                                {book.spinePattern === 'striped' && (
                                    <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%,transparent_100%)] bg-[length:10px_10px]"></div>
                                )}

                                {/* Book Title - Rotated for consistency across devices */}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="-rotate-90 w-28 text-center origin-center">
                                        <span className="block text-[10px] font-bold tracking-widest uppercase truncate leading-none px-1 drop-shadow-sm">
                                            {book.title}
                                        </span>
                                    </div>
                                </div>
                                
                                {/* Downloaded Indicator Badge on Spine */}
                                {isDownloaded && (
                                    <div className="absolute bottom-1 right-1">
                                        <div className="bg-white/30 rounded-full p-[2px]">
                                            <Check className="w-2 h-2 text-current" strokeWidth={3} />
                                        </div>
                                    </div>
                                )}
                            </button>
                        );
                    })}
                    
                    {/* Decorative items on shelf */}
                    {shelfIndex === 0 && (
                        <div className={`absolute left-0 bottom-0 transform -translate-x-1 w-12 h-16 pointer-events-none transition-opacity duration-700 ${isSpotlightMode ? 'opacity-60' : 'opacity-90'}`}>
                            <span className="absolute bottom-0 text-3xl">🪴</span>
                        </div>
                    )}
                    {shelfIndex === 0 && (
                        <div className="absolute right-0 bottom-0 w-16 h-16 pointer-events-none z-20 flex items-end justify-center">
                            <span className="text-5xl transform translate-y-0 drop-shadow-lg">
                                {getAvatarEmoji()}
                            </span>
                        </div>
                    )}
                    {shelfIndex === 1 && (
                         <div className={`absolute left-2 bottom-0 w-8 h-12 pointer-events-none transition-opacity duration-700 ${isSpotlightMode ? 'opacity-60' : 'opacity-100'}`}>
                            <span className="absolute bottom-0 text-3xl">📚</span>
                        </div>
                    )}
                    {shelfIndex === 1 && (
                         <div className={`absolute right-8 bottom-0 w-8 h-12 pointer-events-none transition-opacity duration-700 ${isSpotlightMode ? 'opacity-60' : 'opacity-100'}`}>
                            <span className="absolute bottom-0 text-3xl">👓</span>
                        </div>
                    )}
                </div>

                {/* The Shelf Plank */}
                <div className={`h-4 w-full rounded-full shadow-xl relative z-0 mt-[-2px] transition-colors duration-700 ${isSpotlightMode ? 'bg-[#3f322b]' : 'bg-[#c2a48d]'}`}>
                    <div className={`absolute top-0 w-full h-1 rounded-t-full opacity-50 transition-colors duration-700 ${isSpotlightMode ? 'bg-[#5c4a40]' : 'bg-[#dcc4b0]'}`}></div>
                </div>
            </div>
        ))}
      </div>

      {/* Request Book Button (Bottom Right) */}
      <div className="absolute bottom-8 right-6 z-20">
        <button className={`
            pl-4 pr-6 py-3 rounded-full font-bold shadow-lg flex items-center gap-2 hover:scale-105 transition-all
            ${isSpotlightMode 
                ? 'bg-white/10 text-white border border-white/20 backdrop-blur-md hover:bg-white/20' 
                : 'bg-[#2c2420] text-[#f4ecd8]'
            }
        `}>
            <Plus className="w-5 h-5" />
            <span>REQUEST BOOK</span>
        </button>
      </div>

      {/* Floating Book Preview Modal */}
      {selectedBook && (
        <>
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] animate-in fade-in duration-300" onClick={handleCloseModal}></div>
            <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 pointer-events-none">
                <div className="bg-white p-2 rounded-r-xl rounded-l-md shadow-2xl w-72 aspect-[2/3] animate-in zoom-in-95 duration-300 pointer-events-auto relative flex flex-col">
                    {/* Book Cover Design - Clickable to open Contents */}
                    <div 
                        onClick={() => onOpenBook(selectedBook, 1)}
                        className={`
                            flex-1 rounded-r-lg rounded-l-sm ${selectedBook.spineColor} relative overflow-hidden 
                            flex flex-col p-6 items-center text-center cursor-pointer transition-opacity hover:opacity-95 shadow-inner
                        `}
                    >
                        <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/20 to-transparent z-10"></div> {/* Spine shadow */}
                        
                        {/* Decorative Top Border */}
                        <div className={`w-full h-2 border-t-2 border-b-2 ${selectedBook.textColor} opacity-30 mb-8`}></div>

                        <div className={`font-serif font-bold text-3xl leading-tight mb-2 ${selectedBook.textColor} drop-shadow-sm`}>
                            {selectedBook.title}
                        </div>
                        
                        {/* Divider */}
                        <div className={`w-12 h-1 ${selectedBook.textColor} opacity-50 rounded-full mb-4`}></div>

                        <div className={`text-sm font-semibold ${selectedBook.textColor} opacity-90 uppercase tracking-widest`}>
                            {selectedBook.author}
                        </div>

                        {/* Center Icon based on title logic (Simulated) */}
                        <div className={`mt-auto mb-auto w-20 h-20 border-2 border-current opacity-20 rounded-full flex items-center justify-center ${selectedBook.textColor}`}>
                            <BookIcon className="w-10 h-10" />
                        </div>

                        {/* Bottom Badge */}
                        <div className={`mt-auto mb-8 flex items-center gap-1 opacity-60 ${selectedBook.textColor}`}>
                            <GraduationCap className="w-4 h-4" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Education Series</span>
                        </div>

                        {/* Download Badge Over Cover if downloaded */}
                        {downloadedBooks.has(selectedBook.id) && (
                            <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white px-2 py-1 rounded-full flex items-center gap-1 shadow-sm border border-white/20">
                                <Wifi className="w-3 h-3" />
                                <span className="text-[10px] font-bold uppercase">Offline</span>
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="absolute -bottom-16 left-0 right-0 flex justify-center gap-3">
                        <button 
                            onClick={handleCloseModal}
                            className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg text-gray-800 hover:bg-gray-100 shrink-0"
                        >
                            <X className="w-6 h-6" />
                        </button>
                        
                        <button 
                            onClick={(e) => handleDownloadClick(e, selectedBook.id)}
                            className={`
                                w-12 h-12 rounded-full flex items-center justify-center shadow-lg shrink-0 transition-colors
                                ${downloadedBooks.has(selectedBook.id) 
                                    ? 'bg-gray-200 text-gray-500 hover:bg-red-100 hover:text-red-500' 
                                    : 'bg-white text-blue-600 hover:bg-blue-50'
                                }
                            `}
                            title={downloadedBooks.has(selectedBook.id) ? "Remove Download" : "Download for Offline"}
                            disabled={downloadingBookId === selectedBook.id}
                        >
                             {downloadingBookId === selectedBook.id ? (
                                 <Loader2 className="w-5 h-5 animate-spin" />
                             ) : downloadedBooks.has(selectedBook.id) ? (
                                 <Trash2 className="w-5 h-5" />
                             ) : (
                                 <Download className="w-5 h-5" />
                             )}
                        </button>

                        <button 
                            onClick={() => onOpenBook(selectedBook, getSavedPage(selectedBook.id))}
                            className="bg-emerald-500 text-white px-6 py-3 rounded-full font-bold shadow-lg hover:bg-emerald-400 flex items-center gap-2 whitespace-nowrap flex-1 justify-center"
                        >
                            <BookOpen className="w-5 h-5" />
                            {getSavedPage(selectedBook.id) > 1 ? 'Resume' : 'Read'}
                        </button>
                    </div>
                </div>
            </div>
        </>
      )}
    </div>
  );
};

export default BookShelfView;
