
import React from 'react';
import { ArrowLeft, Trophy, Swords, Sparkles, Flame, Ghost } from 'lucide-react';

interface GameZoneViewProps {
  onBack: () => void;
  onPlayGame: (gameId: string) => void;
  totalPoints: number;
}

const games = [
  {
    id: 'quack',
    title: 'Quack!',
    description: 'Scream to jump! A voice-controlled adventure.',
    gradient: 'from-yellow-400 to-orange-500',
    icon: <span className="text-3xl filter drop-shadow-sm transform -scale-x-100 block">🐔</span>,
    online: true
  },
  {
    id: 'quiz-battle',
    title: 'Quiz Battle',
    description: 'Challenge other students in head-to-head quiz battles',
    gradient: 'from-purple-600 to-indigo-600',
    icon: <Swords className="w-8 h-8 text-white" />,
    online: true
  }
];

const GameZoneView: React.FC<GameZoneViewProps> = ({ onBack, onPlayGame, totalPoints }) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#fffbf5] flex flex-col animate-in slide-in-from-right duration-300 font-sans">
      {/* Header */}
      <div className="px-4 py-3 bg-white/80 backdrop-blur-md shrink-0 border-b border-orange-50">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-gray-100/50 transition-colors">
                    <ArrowLeft className="w-6 h-6 text-gray-700" />
                </button>
                <div className="flex flex-col">
                     <div className="flex items-center gap-1.5 text-orange-600">
                        <Flame className="w-5 h-5 fill-orange-500" />
                        <h1 className="text-xl font-bold text-gray-800 tracking-tight">Game Zone</h1>
                     </div>
                     <div className="flex items-center gap-1.5 ml-0.5">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        <span className="text-xs font-bold text-green-600">Online</span>
                     </div>
                </div>
            </div>

            {/* Points & Rank Card */}
            <div className="bg-white border border-orange-100 rounded-xl px-4 py-2 shadow-sm flex flex-col items-center min-w-[100px]">
                <div className="flex items-center gap-3 text-sm font-bold text-gray-800 mb-0.5">
                    <div className="flex items-center gap-1 text-orange-600">
                        <Trophy className="w-4 h-4" />
                        <span>{totalPoints.toLocaleString()}</span>
                    </div>
                </div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">Points</span>
            </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col p-4 overflow-y-auto">
         <h2 className="text-lg font-extrabold text-gray-900 mb-3 flex items-center gap-2 shrink-0">
            Available Games <span className="text-gray-400 font-medium text-base">({games.length})</span>
         </h2>

         <div className="flex flex-col gap-3 pb-20">
            {games.map((game) => (
                <button
                    key={game.id}
                    onClick={() => onPlayGame(game.id)}
                    className={`
                        w-full text-left relative group overflow-hidden rounded-2xl transition-all duration-300 active:scale-[0.98] shadow-md hover:shadow-lg
                        h-32 flex items-center shrink-0
                    `}
                >
                    {/* Gradient Background */}
                    <div className={`absolute inset-0 bg-gradient-to-r ${game.gradient}`}></div>

                    {/* Decorative Circles */}
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
                    <div className="absolute -left-4 -bottom-4 w-20 h-20 bg-black/5 rounded-full blur-xl"></div>

                    {/* Content Container */}
                    <div className="relative z-10 w-full h-full px-5 flex items-center gap-4">
                        {/* Icon Box */}
                        <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0 shadow-inner">
                             {game.icon}
                        </div>

                        {/* Text */}
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                            <h3 className="text-xl font-black text-white mb-1 tracking-tight leading-none">{game.title}</h3>
                            <p className="text-white/90 text-sm font-medium leading-snug line-clamp-2">
                                {game.description}
                            </p>
                        </div>

                        {/* Online Indicator */}
                        {game.online && (
                            <div className="absolute top-3 right-3 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-white/20 shadow-sm animate-pulse"></div>
                        )}
                    </div>
                </button>
            ))}
         </div>
      </div>
    </div>
  );
};

export default GameZoneView;
