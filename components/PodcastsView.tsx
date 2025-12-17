
import React, { useState } from 'react';
import { ArrowLeft, Search, Filter, Headphones, Video, Play, Clock, Eye, Calendar } from 'lucide-react';
import { Podcast } from '../types';

interface PodcastsViewProps {
  onBack: () => void;
}

const mockPodcasts: Podcast[] = [
  {
    id: '1',
    title: 'The Wonders of Photosynthesis',
    subject: 'Science',
    type: 'audio',
    duration: '15:20',
    views: '1.2k',
    date: '2023-10-05',
    author: 'Dr. A. Smith',
    thumbnail: 'https://picsum.photos/id/10/100/100'
  },
  {
    id: '2',
    title: 'Algebra: Solving for X',
    subject: 'Mathematics',
    type: 'video',
    duration: '08:45',
    views: '3.4k',
    date: '2023-10-08',
    author: 'Math Wizard',
    thumbnail: 'https://picsum.photos/id/20/300/200'
  },
  {
    id: '3',
    title: 'History of the Swahili Coast',
    subject: 'Social Studies',
    type: 'audio',
    duration: '22:10',
    views: '850',
    date: '2023-09-20',
    author: 'History Hub',
    thumbnail: 'https://picsum.photos/id/30/100/100'
  },
  {
    id: '4',
    title: 'Shakespearean Sonnets Explained',
    subject: 'English',
    type: 'video',
    duration: '12:00',
    views: '2.1k',
    date: '2023-10-01',
    author: 'Lit Lovers',
    thumbnail: 'https://picsum.photos/id/40/300/200'
  },
  {
    id: '5',
    title: 'Forces and Motion',
    subject: 'Science',
    type: 'video',
    duration: '18:30',
    views: '5.6k',
    date: '2023-10-10',
    author: 'Physics Fun',
    thumbnail: 'https://picsum.photos/id/50/300/200'
  },
  {
    id: '6',
    title: 'Kiswahili Sanifu: Ngeli',
    subject: 'Kiswahili',
    type: 'audio',
    duration: '25:00',
    views: '900',
    date: '2023-09-15',
    author: 'Mwalimu Juma',
    thumbnail: 'https://picsum.photos/id/60/100/100'
  }
];

const PodcastsView: React.FC<PodcastsViewProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'audio' | 'video'>('audio');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'subject' | 'date' | 'views'>('date');
  const [showFilters, setShowFilters] = useState(false);

  // Filter and Sort Logic
  const filteredPodcasts = mockPodcasts
    .filter(p => p.type === activeTab)
    .filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.subject.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'subject') return a.subject.localeCompare(b.subject);
      if (sortBy === 'views') return parseFloat(b.views) - parseFloat(a.views); // Rough sort for '1.2k' strings, simpler for demo
      if (sortBy === 'date') return new Date(b.date).getTime() - new Date(a.date).getTime();
      return 0;
    });

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 px-4 py-4">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-700">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">Podcasts</h1>
        </div>

        {/* Search Bar */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search topics, subjects..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-100 border border-transparent focus:border-blue-500 rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium text-gray-900 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all placeholder:text-gray-500"
          />
        </div>

        {/* Tabs & Filter Toggle */}
        <div className="flex items-center justify-between gap-2">
            <div className="flex bg-gray-100 p-1 rounded-xl flex-1 border border-gray-200">
                <button 
                    onClick={() => setActiveTab('audio')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${
                        activeTab === 'audio' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'
                    }`}
                >
                    <Headphones className="w-4 h-4" />
                    Audio
                </button>
                <button 
                    onClick={() => setActiveTab('video')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${
                        activeTab === 'video' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-600 hover:text-gray-800'
                    }`}
                >
                    <Video className="w-4 h-4" />
                    Video
                </button>
            </div>
            <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`p-2.5 rounded-xl border transition-colors ${showFilters ? 'bg-purple-50 border-purple-200 text-purple-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
                <Filter className="w-5 h-5" />
            </button>
        </div>

        {/* Filter Options Area */}
        {showFilters && (
            <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
                <button 
                    onClick={() => setSortBy('date')}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap ${sortBy === 'date' ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-700 border-gray-300'}`}
                >
                    Last Uploaded
                </button>
                <button 
                    onClick={() => setSortBy('views')}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap ${sortBy === 'views' ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-700 border-gray-300'}`}
                >
                    Most Viewed
                </button>
                <button 
                    onClick={() => setSortBy('subject')}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap ${sortBy === 'subject' ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-700 border-gray-300'}`}
                >
                    By Subject
                </button>
            </div>
        )}
      </div>

      {/* List Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">
        {filteredPodcasts.length > 0 ? (
            filteredPodcasts.map((podcast) => (
                <div key={podcast.id} className="bg-white rounded-2xl p-3 shadow-sm border border-gray-200 flex gap-3 active:scale-[0.99] transition-transform hover:border-gray-300">
                    {/* Thumbnail */}
                    <div className="relative w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-gray-200">
                        {podcast.thumbnail ? (
                            <img src={podcast.thumbnail} alt={podcast.title} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                {podcast.type === 'audio' ? <Headphones /> : <Video />}
                            </div>
                        )}
                        <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                            <div className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-md">
                                <Play className="w-3 h-3 fill-purple-700 text-purple-700 ml-0.5" />
                            </div>
                        </div>
                        <div className="absolute bottom-1 right-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded-md font-bold">
                            {podcast.duration}
                        </div>
                    </div>

                    {/* Details */}
                    <div className="flex-1 flex flex-col justify-between py-1">
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-[10px] font-bold tracking-wider text-purple-800 uppercase bg-purple-100 px-2 py-0.5 rounded-md">
                                    {podcast.subject}
                                </span>
                            </div>
                            <h3 className="font-bold text-gray-900 leading-tight line-clamp-2 text-sm mb-1">
                                {podcast.title}
                            </h3>
                            <p className="text-xs text-gray-600 font-medium line-clamp-1">By {podcast.author}</p>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-gray-500 mt-2 font-medium">
                            <div className="flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                <span>{podcast.views}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                <span>{podcast.date}</span>
                            </div>
                        </div>
                    </div>
                </div>
            ))
        ) : (
            <div className="flex flex-col items-center justify-center pt-10 text-gray-400">
                <Search className="w-12 h-12 mb-2 opacity-20" />
                <p className="font-medium text-gray-500">No podcasts found</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default PodcastsView;
