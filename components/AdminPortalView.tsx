
import React, { useState } from 'react';
import { 
  BarChart3, BookOpen, Users, School
} from 'lucide-react';
import { LearningStrand, SchoolData } from '../types';
import AdminDashboard from './admin/AdminDashboard';
import AdminUsers from './admin/AdminUsers';
import AdminSchools from './admin/AdminSchools';
import AdminCurriculum from './admin/AdminCurriculum';

interface AdminPortalViewProps {
  onBack: () => void;
  curriculumData: Record<string, LearningStrand[]>;
  onUpdateCurriculum: (grade: string, subjectId: string, data: LearningStrand[]) => void;
  selectedGrade: string;
  onSelectGrade: (grade: string) => void;
  schoolsList: SchoolData[];
  onUpdateSchools: (schools: SchoolData[]) => void;
}

const AdminPortalView: React.FC<AdminPortalViewProps> = ({ 
  onBack, 
  curriculumData,
  selectedGrade,
  onSelectGrade,
  schoolsList,
  onUpdateSchools,
  onUpdateCurriculum
}) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'curriculum' | 'users' | 'schools'>('stats');

  return (
    <div className="fixed inset-0 z-[60] bg-[#f9fafb] flex flex-col font-sans text-slate-900 animate-in slide-in-from-right duration-300">
       
       {/* Header */}
       <div className="bg-white px-6 py-4 flex justify-between items-center sticky top-0 z-20 border-b border-gray-50">
          <div className="flex items-center gap-2">
             <div className="text-orange-500">
               <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                 <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
               </svg>
             </div> 
             <h1 className="font-bold text-lg text-slate-900">Admin Portal</h1>
          </div>
          <button onClick={onBack} className="text-gray-400 font-medium text-sm hover:text-gray-600">Exit</button>
       </div>

       {/* Content Area */}
       <div className="flex-1 overflow-y-auto p-5 pb-24 no-scrollbar">
          {activeTab === 'stats' && <AdminDashboard />}
          
          {activeTab === 'users' && <AdminUsers />}
          
          {activeTab === 'schools' && (
              <AdminSchools 
                  schoolsList={schoolsList} 
                  onUpdateSchools={onUpdateSchools} 
              />
          )}
          
          {activeTab === 'curriculum' && (
              <AdminCurriculum 
                  curriculumData={curriculumData}
                  selectedGrade={selectedGrade}
                  onSelectGrade={onSelectGrade}
                  onUpdateCurriculum={onUpdateCurriculum}
              />
          )}
       </div>

       {/* Bottom Navigation */}
       <div className="bg-white border-t border-gray-100 px-6 py-2 flex justify-between items-center sticky bottom-0 z-20 pb-6 shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
          <button 
            onClick={() => setActiveTab('stats')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'stats' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
             <BarChart3 className={`w-6 h-6 ${activeTab === 'stats' && 'fill-current'}`} strokeWidth={2} />
             <span className="text-[10px] font-bold">Stats</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('curriculum')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'curriculum' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
             <BookOpen className={`w-6 h-6 ${activeTab === 'curriculum' && 'fill-current'}`} strokeWidth={2} />
             <span className="text-[10px] font-bold">Curriculum</span>
          </button>

          <button 
            onClick={() => setActiveTab('users')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'users' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
             <Users className={`w-6 h-6 ${activeTab === 'users' && 'fill-current'}`} strokeWidth={2} />
             <span className="text-[10px] font-bold">Users</span>
          </button>

          <button 
            onClick={() => setActiveTab('schools')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'schools' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
             <School className={`w-6 h-6 ${activeTab === 'schools' && 'fill-current'}`} strokeWidth={2} />
             <span className="text-[10px] font-bold">Schools</span>
          </button>
       </div>
    </div>
  );
};

export default AdminPortalView;
