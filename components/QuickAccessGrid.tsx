
import React from 'react';
import { LayoutGrid, Library, Podcast, FilePen, ClipboardList } from 'lucide-react';

interface QuickAccessGridProps {
  onActionClick: (actionId: string) => void;
  homeworkBadgeCount?: number;
}

const QuickAccessGrid: React.FC<QuickAccessGridProps> = ({ onActionClick, homeworkBadgeCount }) => {
  const actions = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid, active: true },
    { id: 'bookshelf', label: 'Book Shelf', icon: Library, active: false },
    { id: 'podcasts', label: 'Podcasts', icon: Podcast, active: false },
    { id: 'quizme', label: 'QuizMe', icon: FilePen, active: false },
    { id: 'homework', label: 'Homework', icon: ClipboardList, active: false, badge: homeworkBadgeCount },
  ];

  return (
    <div className="w-full bg-white border-b border-gray-100/50 mb-2 sticky top-[60px] z-40">
      <div className="flex items-center justify-between px-6 py-4 overflow-x-auto no-scrollbar md:justify-center md:gap-12">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={() => action.id !== 'dashboard' && onActionClick(action.id)}
            className={`
              flex flex-col items-center gap-1.5 min-w-[64px] relative group transition-colors flex-shrink-0
              ${action.active ? 'text-purple-700' : 'text-gray-600 hover:text-gray-900'}
            `}
          >
            <div className="relative">
              <action.icon 
                className={`w-6 h-6 transition-transform group-active:scale-95 ${action.active ? 'stroke-[2.5px] fill-purple-100 text-purple-700' : 'stroke-2'}`} 
              />
              {action.badge ? (
                <span className="absolute -top-2.5 -right-2 bg-red-600 text-white text-[10px] font-bold h-4 min-w-[16px] flex items-center justify-center rounded-full px-1 border-2 border-white shadow-sm z-10">
                  {action.badge}
                </span>
              ) : null}
            </div>
            
            <span className={`text-[10px] font-bold tracking-tight whitespace-nowrap ${action.active ? 'text-purple-800' : 'text-gray-700'}`}>
              {action.label}
            </span>

            {/* Active Indicator Line */}
            {action.active && (
              <div className="absolute -bottom-4 w-full h-[3px] bg-purple-600 rounded-t-full shadow-[0_-2px_6px_rgba(147,51,234,0.3)]"></div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickAccessGrid;
