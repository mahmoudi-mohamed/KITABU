import React, { useEffect, useState } from 'react';
import { X, Smile, Frown, Meh, TrendingUp, Calculator, Beaker, Globe, BookOpen, User, Star, Award } from 'lucide-react';
import { UserProfile } from '../types';

interface StudentDetailsModalProps {
  user: UserProfile;
  onClose: () => void;
  assessmentScore?: number; // Optional score to override default
}

const StudentDetailsModal: React.FC<StudentDetailsModalProps> = ({ user, onClose, assessmentScore }) => {
  const [animate, setAnimate] = useState(false);
  const [activeTab, setActiveTab] = useState<'performance' | 'profile'>('performance');
  const [showAllActivities, setShowAllActivities] = useState(false);

  useEffect(() => {
    setAnimate(true);
  }, []);

  // Use passed score or default to 75
  const score = assessmentScore ?? 75;

  // Kenyan CBC Performance Analysis
  const getPerformanceAnalysis = (s: number) => {
      if (s >= 80) return { label: "Exceeding Expectations", color: "text-green-600", icon: <Award className="w-5 h-5 text-green-500" /> };
      if (s >= 60) return { label: "Meeting Expectations", color: "text-blue-600", icon: <Star className="w-5 h-5 text-blue-500" /> };
      if (s >= 40) return { label: "Approaching Expectations", color: "text-orange-500", icon: <Meh className="w-5 h-5 text-orange-500" /> };
      return { label: "Below Expectations", color: "text-red-500", icon: <Frown className="w-5 h-5 text-red-500" /> };
  };

  const analysis = getPerformanceAnalysis(score);
  
  const recentActivities = [
    { id: 1, subject: 'Math', title: 'Algebra Quiz', time: 'Today, 9:30 AM', score: 92, mood: 'happy', icon: <Calculator className="w-4 h-4" /> },
    { id: 2, subject: 'Science', title: 'Biology Reading', time: 'Today, 8:15 AM', score: 75, mood: 'neutral', icon: <Beaker className="w-4 h-4" /> },
    { id: 3, subject: 'History', title: 'World War II Essay', time: 'Yesterday, 8:30 AM', score: 45, mood: 'sad', icon: <Globe className="w-4 h-4" /> },
    { id: 4, subject: 'English', title: 'Poetry Analysis', time: 'Yesterday, 8:30 AM', score: 88, mood: 'happy', icon: <BookOpen className="w-4 h-4" /> },
    { id: 5, subject: 'Math', title: 'Geometry Test', time: '2 days ago', score: 85, mood: 'happy', icon: <Calculator className="w-4 h-4" /> },
    { id: 6, subject: 'Science', title: 'Lab Report', time: '3 days ago', score: 90, mood: 'happy', icon: <Beaker className="w-4 h-4" /> },
  ];

  const weeklyStats = [
    { day: 'Sun', val: 80, color: 'bg-green-500' },
    { day: 'Mon', val: 40, color: 'bg-amber-400' },
    { day: 'Tue', val: 90, color: 'bg-green-500' },
    { day: 'Wed', val: 65, color: 'bg-green-500' },
    { day: 'Thu', val: 70, color: 'bg-green-500' },
    { day: 'Fri', val: 30, color: 'bg-red-500' },
    { day: 'Sat', val: 85, color: 'bg-green-500' },
  ];

  const getMoodIcon = (mood: string) => {
    switch (mood) {
        case 'happy': return <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600"><Smile className="w-5 h-5" /></div>;
        case 'sad': return <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600"><Frown className="w-5 h-5" /></div>;
        default: return <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600"><Meh className="w-5 h-5" /></div>;
    }
  };

  // Profile Data
  const userDetails = {
    school: user.school || "ABC High School",
    grade: user.grade || "Grade 8",
    dateJoined: user.dateJoined || "2024-01-15",
    lastSeen: user.lastSeen || "Today",
    totalTime: "15 hours",
    assignmentsAttempted: 25,
    phone: user.phone || "Not Set",
    email: user.email || "student@example.com",
    role: user.role || "Student"
  };

  const displayedActivities = showAllActivities ? recentActivities : recentActivities.slice(0, 3);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-sm bg-[#f8f9fa] rounded-[2.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-500 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-5 bg-white shrink-0 flex items-center justify-between border-b border-gray-100">
            <div>
                 <h2 className="text-lg font-bold text-gray-900">
                    {activeTab === 'performance' ? 'Performance' : 'Student Profile'}
                 </h2>
                 <p className="text-xs text-gray-500">
                    {activeTab === 'performance' ? 'Academic Analysis' : 'Personal Details'}
                 </p>
            </div>
            <button onClick={onClose} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors">
                <X className="w-5 h-5 text-gray-400" />
            </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 pt-6 pb-6 space-y-4 no-scrollbar">
            
            {activeTab === 'performance' ? (
                <>
                    {/* Performance Meter Section */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col items-center justify-center relative">
                        <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-wider">Overall Performance</h3>
                        
                        <div className="relative w-48 h-28 flex items-end justify-center overflow-hidden mb-2">
                            <svg viewBox="0 0 200 110" className="w-full h-full">
                                <defs>
                                    <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="#ef4444" />
                                        <stop offset="40%" stopColor="#f59e0b" />
                                        <stop offset="100%" stopColor="#22c55e" />
                                    </linearGradient>
                                </defs>
                                {/* Track */}
                                <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#f3f4f6" strokeWidth="20" strokeLinecap="round" />
                                {/* Progress */}
                                <path 
                                    d="M 20 100 A 80 80 0 0 1 180 100" 
                                    fill="none" 
                                    stroke="url(#gaugeGradient)" 
                                    strokeWidth="20" 
                                    strokeLinecap="round" 
                                    strokeDasharray="251.2" 
                                    strokeDashoffset={animate ? 251.2 * (1 - score / 100) : 251.2} 
                                    className="transition-all duration-1000 ease-out"
                                />
                            </svg>
                            <div className="absolute bottom-0 text-center">
                                <div className="text-4xl font-extrabold text-gray-900 leading-none">{score}%</div>
                            </div>
                        </div>
                        
                        <div className={`flex items-center gap-2 ${analysis.color} font-bold text-sm mt-2`}>
                            {analysis.icon}
                            <span>{analysis.label}</span>
                        </div>
                    </div>

                    {/* Recent Activities */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-gray-900 text-sm">Recent Activity</h3>
                            <button 
                                onClick={() => setShowAllActivities(!showAllActivities)}
                                className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                            >
                                {showAllActivities ? 'View Less' : 'View All'}
                            </button>
                        </div>

                        <div className="space-y-4">
                            {displayedActivities.map((item) => (
                                <div key={item.id} className="flex items-center justify-between group py-1">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-500 border border-gray-100">
                                            {item.icon}
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-900 text-sm">{item.title}</div>
                                            <div className="text-[10px] text-gray-400 font-medium">{item.time}</div>
                                        </div>
                                    </div>
                                    <div className={`font-bold text-sm ${item.score >= 80 ? 'text-green-600' : 'text-gray-600'}`}>
                                        {item.score}%
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Weekly Performance Trend */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-gray-900 text-sm">Performance Trend</h3>
                            <span className="text-[10px] font-bold text-gray-400 uppercase">Last 7 Days</span>
                        </div>

                        <div className="flex items-end justify-between h-24 gap-2">
                            {weeklyStats.map((stat, idx) => (
                                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                                    <div className="w-full bg-gray-50 rounded-lg relative h-full flex items-end overflow-hidden">
                                        <div 
                                            className={`w-full rounded-lg ${stat.color} transition-all duration-1000 ease-out opacity-80 group-hover:opacity-100`}
                                            style={{ height: animate ? `${stat.val}%` : '0%' }}
                                        ></div>
                                    </div>
                                    <span className="text-[10px] font-bold text-gray-400">{stat.day}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            ) : (
                <div className="space-y-6 pt-2 animate-in slide-in-from-right duration-300">
                    
                    {/* ID Card Layout */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col items-center text-center relative overflow-hidden">
                         <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-10"></div>
                         <div className="relative z-10 flex flex-col items-center">
                            <div className="w-24 h-24 rounded-full bg-gray-100 mb-3 border-[6px] border-white shadow-lg overflow-hidden">
                                <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                            </div>
                            <h3 className="text-xl font-extrabold text-gray-900">{user.name}</h3>
                            <div className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold mt-2 border border-blue-100">
                                {userDetails.school}
                            </div>
                         </div>
                    </div>

                    {/* Details Grid */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                         <h4 className="font-bold text-gray-900 text-sm border-b border-gray-50 pb-3 mb-4 flex items-center gap-2">
                            <User className="w-4 h-4 text-blue-500" />
                            Academic Info
                         </h4>
                         
                         <div className="space-y-4">
                            <div className="flex justify-between items-center border-b border-gray-50 pb-2">
                                <span className="text-xs font-bold text-gray-400 uppercase">Grade</span>
                                <span className="text-sm font-bold text-gray-800">{userDetails.grade}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-gray-50 pb-2">
                                <span className="text-xs font-bold text-gray-400 uppercase">Date Joined</span>
                                <span className="text-sm font-bold text-gray-800">{userDetails.dateJoined}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-gray-50 pb-2">
                                <span className="text-xs font-bold text-gray-400 uppercase">Last Active</span>
                                <span className="text-sm font-bold text-gray-800">{userDetails.lastSeen}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-gray-400 uppercase">Assignments</span>
                                <span className="text-sm font-bold text-gray-800">{userDetails.assignmentsAttempted} Completed</span>
                            </div>
                         </div>
                    </div>

                    {/* Contact Info */}
                    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 p-6">
                         <h4 className="font-bold text-gray-900 text-sm border-b border-gray-50 pb-3 mb-4">Contact Details</h4>
                         <div className="space-y-3">
                             <div>
                                 <span className="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Email</span>
                                 <span className="text-sm font-medium text-gray-800">{userDetails.email}</span>
                             </div>
                             <div>
                                 <span className="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Phone</span>
                                 <span className="text-sm font-medium text-gray-800">{userDetails.phone}</span>
                             </div>
                         </div>
                    </div>
                </div>
            )}
        </div>

        {/* Navbar */}
        <div className="bg-white border-t border-gray-100 p-4 shrink-0 grid grid-cols-2 gap-4">
             <button 
                onClick={() => setActiveTab('performance')}
                className={`flex flex-col items-center gap-1.5 py-1 transition-colors ${activeTab === 'performance' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
             >
                <TrendingUp className="w-6 h-6" strokeWidth={activeTab === 'performance' ? 2.5 : 2} />
                <span className="text-[10px] font-bold">Dashboard</span>
             </button>
             
             <button 
                onClick={() => setActiveTab('profile')}
                className={`flex flex-col items-center gap-1.5 py-1 transition-colors ${activeTab === 'profile' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
             >
                 <User className="w-6 h-6" strokeWidth={activeTab === 'profile' ? 2.5 : 2} />
                 <span className="text-[10px] font-bold">Profile</span>
             </button>
        </div>

      </div>
    </div>
  );
};

export default StudentDetailsModal;