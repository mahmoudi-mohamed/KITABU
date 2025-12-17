
import React, { useState, useRef, useEffect } from 'react';
import { Bell, ChevronDown, Check } from 'lucide-react';

interface HeaderProps {
    currentGrade: string;
    onGradeChange: (grade: string) => void;
    onOpenProfile: () => void;
    userAvatar?: string;
}

const grades = [
    "Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8", 
    "Grade 9", "Grade 10", "Form 3", "Form 4"
];

const Header: React.FC<HeaderProps> = ({ currentGrade, onGradeChange, onOpenProfile, userAvatar }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
            setIsDropdownOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="flex items-center gap-3">
        {/* Logo Placeholder - High contrast gradient */}
        <div className="w-8 h-8 bg-gradient-to-br from-indigo-700 to-purple-800 rounded-xl flex items-center justify-center text-white font-bold overflow-hidden shrink-0 shadow-sm" aria-hidden="true">
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
             </svg>
        </div>
        <h1 className="text-lg font-extrabold text-gray-900 tracking-tight">
          KITABU<span className="text-purple-700">.AI</span>
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Grade Selector */}
        <div className="relative" ref={dropdownRef}>
            <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                aria-haspopup="listbox"
                aria-expanded={isDropdownOpen}
                aria-label="Select Grade Level"
                className="flex items-center gap-1.5 bg-gray-50 border border-gray-300 rounded-full px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:ring-2 focus:ring-purple-600 focus:outline-none transition-all"
            >
                {currentGrade}
                <ChevronDown className={`w-3.5 h-3.5 text-gray-600 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isDropdownOpen && (
                <div 
                    role="listbox"
                    className="absolute top-full right-0 mt-2 w-40 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50 animate-in fade-in zoom-in-95 duration-200"
                >
                    <div className="max-h-64 overflow-y-auto no-scrollbar">
                        {grades.map((grade) => (
                            <button
                                key={grade}
                                role="option"
                                aria-selected={currentGrade === grade}
                                onClick={() => {
                                    onGradeChange(grade);
                                    setIsDropdownOpen(false);
                                }}
                                className={`w-full text-left px-4 py-3 text-sm flex items-center justify-between transition-colors
                                    ${currentGrade === grade ? 'bg-purple-50 text-purple-800 font-bold' : 'text-gray-700 hover:bg-gray-50'}
                                `}
                            >
                                <span>{grade}</span>
                                {currentGrade === grade && <Check className="w-4 h-4 text-purple-700" />}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>

        <button 
            className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors focus:ring-2 focus:ring-purple-600 focus:outline-none"
            aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-600 rounded-full border-2 border-white" aria-hidden="true"></span>
        </button>

        <button 
            onClick={onOpenProfile}
            className="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-semibold text-sm shadow-sm shrink-0 hover:ring-2 hover:ring-indigo-600 transition-all overflow-hidden focus:outline-none focus:ring-2 focus:ring-indigo-600"
            aria-label="Open User Profile"
        >
          <img 
            src={userAvatar || "https://api.dicebear.com/7.x/adventurer/svg?seed=Cookie"} 
            alt="" 
            aria-hidden="true"
            className="w-full h-full object-cover"
          />
        </button>
      </div>
    </header>
  );
};

export default Header;
