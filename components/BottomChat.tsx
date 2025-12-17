import React, { useState } from 'react';
import { Send, Mic } from 'lucide-react';

interface BottomChatProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  onOpen?: () => void;
  onOpenLive?: () => void;
}

const BottomChat: React.FC<BottomChatProps> = ({ onSendMessage, isLoading, onOpen, onOpenLive }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] px-4 pt-3 pb-5 z-[70]">
      <div className="max-w-xl mx-auto">
        <div className="mb-1.5">
            <label htmlFor="chat-input" className="text-[10px] font-bold text-gray-500 uppercase tracking-wide ml-1">
                Ask AI Tutor
            </label>
        </div>
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="flex-1 relative">
                <input
                    id="chat-input"
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onFocus={() => onOpen && onOpen()}
                    placeholder="Ask for help with homework..."
                    className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm font-medium rounded-xl py-3 px-4 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all shadow-inner"
                    disabled={isLoading}
                    autoComplete="off"
                />
            </div>
            
            <button 
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send Message"
                className={`
                    p-3 rounded-xl transition-all shadow-md flex items-center justify-center focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
                    ${input.trim() 
                        ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95' 
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                    }
                `}
            >
                <Send className="w-5 h-5 ml-0.5" />
            </button>

            <button 
                type="button"
                onClick={onOpenLive}
                aria-label="Start Voice Mode"
                className="p-3 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-all shadow-md active:scale-95 flex items-center justify-center focus:ring-2 focus:ring-offset-2 focus:ring-amber-500"
            >
                <Mic className="w-5 h-5" />
            </button>
        </form>
      </div>
    </div>
  );
};

export default BottomChat;