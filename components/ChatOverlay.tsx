
import React, { useRef, useEffect, useState } from 'react';
import { X, Bot, Send, Mic, Sparkles } from 'lucide-react';
import { ChatMessage } from '../types';
import LiveAudioOrb from './LiveAudioOrb';

interface ChatOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (message: string) => void;
  startLiveAudio?: boolean;
}

const ChatOverlay: React.FC<ChatOverlayProps> = ({ isOpen, onClose, messages, isLoading, onSendMessage, startLiveAudio }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState('');
  const [isLiveActive, setIsLiveActive] = useState(false);
  const isWelcomeView = messages.length === 0;

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 350); // Small delay to wait for animation
    }
  }, [isOpen]);

  // Trigger Live Audio if requested by parent
  useEffect(() => {
    if (isOpen && startLiveAudio) {
        setIsLiveActive(true);
    }
  }, [isOpen, startLiveAudio]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleLiveClose = () => {
    setIsLiveActive(false);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop for darker focus */}
      <div 
        className="fixed inset-0 z-[75] bg-black/60 backdrop-blur-[2px] animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Floating Modal Container - Persistent Dark Theme */}
      <div 
        className={`
          fixed inset-4 z-[80] flex flex-col rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10
          animate-in zoom-in-95 slide-in-from-bottom-8 fade-in duration-300 ease-out origin-bottom
          bg-gray-900/95 backdrop-blur-xl text-white
        `}
      >
        {/* LIVE AUDIO ORB OVERLAY */}
        {isLiveActive && (
            <LiveAudioOrb onClose={handleLiveClose} />
        )}

        {/* Header - Consistent Styling */}
        <div className="flex items-center justify-between px-5 py-4 shrink-0 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-lg bg-gradient-to-tr from-indigo-500 to-purple-600 text-white">
               <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight text-white">
                KITABU AI TUTOR
              </h3>
              <p className="text-xs text-white/70 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                  Online
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-full transition-colors hover:bg-white/10 text-white/80"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto relative no-scrollbar" ref={scrollRef}>
          {isWelcomeView ? (
            // WELCOME CONTENT
            <div className="flex flex-col justify-center px-6 pt-4 pb-20 h-full">
               <div className="mb-6">
                 <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                    Hi Student! <span className="animate-wave">👋</span>
                 </h1>
                 <p className="text-white/80 text-sm leading-relaxed">
                    I'm Kitabu, your AI learning companion. <br />
                    What subject would you like to explore today?
                 </p>
               </div>

               <div className="grid grid-cols-2 gap-3 mb-6">
                  {[
                    { label: 'Social Studies', color: 'bg-orange-500', query: 'I need help with Social Studies' },
                    { label: 'English', color: 'bg-green-500', query: 'I need help with English' },
                    { label: 'Mathematics', color: 'bg-blue-500', query: 'I need help with Mathematics' },
                    { label: 'Science', color: 'bg-purple-600', query: 'I need help with Science' },
                  ].map((btn) => (
                    <button 
                        key={btn.label}
                        onClick={() => onSendMessage(btn.query)}
                        className={`${btn.color} hover:brightness-110 transition-all py-3.5 rounded-2xl font-semibold shadow-lg active:scale-95 text-sm border border-white/10`}
                    >
                        {btn.label}
                    </button>
                  ))}
               </div>
               
               <div className="flex items-center gap-2 text-white/40 text-xs justify-center mt-auto">
                  <Sparkles className="w-3 h-3" />
                  <span>AI-Powered Learning</span>
               </div>
            </div>
          ) : (
            // CHAT MESSAGES
            <div className="p-4 space-y-4">
               {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div 
                    className={`
                      max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm
                      ${msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white/10 text-white border border-white/10 rounded-tl-none backdrop-blur-sm'
                      }
                    `}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                   <div className="bg-white/10 p-4 rounded-2xl rounded-tl-none border border-white/10 shadow-sm flex items-center gap-2 backdrop-blur-sm">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                   </div>
                </div>
              )}
              {/* Spacer for input */}
              <div className="h-4"></div>
            </div>
          )}
        </div>

        {/* Floating Input Area - Consistent Dark Style */}
        <div className="p-4 shrink-0 bg-black/20">
           <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
              <div className="flex-1 relative">
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={isWelcomeView ? "Ask me anything about your studies..." : "Type your question..."}
                    className="w-full rounded-2xl py-3.5 pl-4 pr-4 text-sm focus:outline-none focus:ring-2 transition-all shadow-inner bg-white/10 border border-white/10 text-white placeholder:text-white/40 focus:ring-white/30 focus:bg-white/20"
                    disabled={isLoading}
                />
              </div>
              
              <button 
                type="submit"
                disabled={!input.trim() || isLoading}
                className={`
                    p-3.5 rounded-xl transition-all shadow-md flex items-center justify-center
                    ${input.trim() 
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-white/10 text-white/30'
                    }
                `}
              >
                <Send className="w-5 h-5" />
              </button>

              <button 
                type="button"
                onClick={() => setIsLiveActive(true)}
                className="p-3.5 rounded-xl transition-all shadow-md flex items-center justify-center bg-amber-500/90 text-white hover:bg-amber-500"
              >
                <Mic className="w-5 h-5" />
              </button>
           </form>
        </div>

      </div>
    </>
  );
};

export default ChatOverlay;
