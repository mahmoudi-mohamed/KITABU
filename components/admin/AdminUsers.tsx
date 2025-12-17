
import React, { useState } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import StudentDetailsModal from '../StudentDetailsModal';

const MOCK_USERS = [
  { name: 'Alice Wambui', grade: 'Grade 10', school: 'Greenwood High', email: 'alice@example.com', status: 'Online', color: 'green', seed: 'Alice' },
  { name: 'Kevin Otieno', grade: 'Form 2', school: 'Highland Prep', email: 'kevin@example.com', status: 'Offline', color: 'gray', seed: 'Kevin' },
  { name: 'Brian Njoroge', grade: 'Grade 9', school: 'Savannah Academy', email: 'brian@example.com', status: 'Active', color: 'gray', seed: 'Brian' },
  { name: 'Stacy Achieng', grade: 'Grade 10', school: 'Greenwood High', email: 'stacy@example.com', status: 'Offline', color: 'gray', seed: 'Stacy' },
  { name: 'David Kamau', grade: 'Grade 8', school: 'Coast Junior', email: 'david@example.com', status: 'Online', color: 'green', seed: 'David' },
];

const AdminUsers: React.FC = () => {
  const [userGradeFilter, setUserGradeFilter] = useState('All Grades');
  const [userSchoolFilter, setUserSchoolFilter] = useState('All Schools');
  const [isUserGradeFilterOpen, setIsUserGradeFilterOpen] = useState(false);
  const [isUserSchoolFilterOpen, setIsUserSchoolFilterOpen] = useState(false);
  const [selectedUserForDetail, setSelectedUserForDetail] = useState<any | null>(null);

  // Filter Users Logic
  const filteredUsers = MOCK_USERS.filter(user => {
      const matchGrade = userGradeFilter === 'All Grades' || user.grade === userGradeFilter;
      const matchSchool = userSchoolFilter === 'All Schools' || user.school === userSchoolFilter;
      return matchGrade && matchSchool;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-extrabold text-slate-900">Users</h2>
            <div className="flex gap-2 relative z-30">
                {/* Grade Filter */}
                <div className="relative">
                    <button
                        onClick={() => { setIsUserGradeFilterOpen(!isUserGradeFilterOpen); setIsUserSchoolFilterOpen(false); }}
                        className="flex items-center gap-2 bg-white border border-gray-200 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors shadow-sm whitespace-nowrap"
                    >
                        {userGradeFilter}
                        <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${isUserGradeFilterOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isUserGradeFilterOpen && (
                        <div className="absolute top-full right-0 mt-2 w-40 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-40">
                            <div className="max-h-64 overflow-y-auto no-scrollbar">
                                {['All Grades', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Form 2', 'Form 3', 'Form 4'].map((g) => (
                                    <button
                                        key={g}
                                        onClick={() => {
                                            setUserGradeFilter(g);
                                            setIsUserGradeFilterOpen(false);
                                        }}
                                        className={`w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-gray-50 transition-colors ${userGradeFilter === g ? 'text-blue-600 bg-blue-50' : 'text-gray-600'}`}
                                    >
                                        {g}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* School Filter */}
                <div className="relative">
                    <button
                        onClick={() => { setIsUserSchoolFilterOpen(!isUserSchoolFilterOpen); setIsUserGradeFilterOpen(false); }}
                        className="flex items-center gap-2 bg-white border border-gray-200 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors shadow-sm whitespace-nowrap"
                    >
                        {userSchoolFilter.length > 12 ? userSchoolFilter.substring(0, 10) + '...' : userSchoolFilter}
                        <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${isUserSchoolFilterOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isUserSchoolFilterOpen && (
                        <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-40">
                            <div className="max-h-64 overflow-y-auto no-scrollbar">
                                <button
                                    onClick={() => {
                                        setUserSchoolFilter('All Schools');
                                        setIsUserSchoolFilterOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-gray-50 transition-colors ${userSchoolFilter === 'All Schools' ? 'text-blue-600 bg-blue-50' : 'text-gray-600'}`}
                                >
                                    All Schools
                                </button>
                                {Array.from(new Set(MOCK_USERS.map(u => u.school))).map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => {
                                            setUserSchoolFilter(s);
                                            setIsUserSchoolFilterOpen(false);
                                        }}
                                        className={`w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-gray-50 transition-colors ${userSchoolFilter === s ? 'text-blue-600 bg-blue-50' : 'text-gray-600'}`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
           <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-2">Most Active User</p>
              <div className="flex items-center gap-2 mb-1">
                 <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alice" className="w-8 h-8 rounded-full bg-gray-100" alt="Alice" />
                 <span className="font-bold text-sm">Alice Wambui</span>
              </div>
              <p className="text-xs text-gray-500 pl-10">24 hrs this week</p>
           </div>
           <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-2">Most Active Grade</p>
              <h3 className="text-xl font-bold mb-1">Grade 10</h3>
              <p className="text-green-500 text-xs font-bold">45% of total traffic</p>
           </div>
        </div>

        <div className="relative">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
           <input 
              type="text" 
              placeholder="Search users by name or email..." 
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-slate-900"
           />
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 divide-y divide-gray-50">
           {filteredUsers.length > 0 ? filteredUsers.map((user) => (
              <button 
                key={user.name} 
                onClick={() => setSelectedUserForDetail(user)}
                className="w-full p-4 flex items-center justify-between group hover:bg-gray-50 transition-colors text-left"
              >
                 <div className="flex items-center gap-3">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.seed}`} className="w-10 h-10 rounded-full bg-gray-100" alt={user.name} />
                    <div>
                       <h4 className="font-bold text-slate-900 text-sm">{user.name}</h4>
                       <p className="text-xs text-gray-500">{user.school} • {user.grade}</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${user.color === 'green' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                       {user.status}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-300 -rotate-90 group-hover:text-gray-600 transition-colors" />
                 </div>
              </button>
           )) : (
               <div className="p-8 text-center text-gray-400 text-sm">
                   No users found matching these filters.
               </div>
           )}
        </div>

        {/* Student Details Modal */}
        {selectedUserForDetail && (
            <StudentDetailsModal 
                user={{
                    name: selectedUserForDetail.name,
                    role: 'Student',
                    grade: selectedUserForDetail.grade,
                    email: selectedUserForDetail.email,
                    gender: 'Not Specified', 
                    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedUserForDetail.seed}`,
                    school: selectedUserForDetail.school,
                    phone: '',
                    dateJoined: 'Jan 2024',
                    lastSeen: selectedUserForDetail.status === 'Online' ? 'Just now' : '2 days ago',
                    status: selectedUserForDetail.status
                }}
                assessmentScore={Math.floor(Math.random() * (95 - 60 + 1) + 60)} 
                onClose={() => setSelectedUserForDetail(null)}
            />
       )}
    </div>
  );
};

export default AdminUsers;
