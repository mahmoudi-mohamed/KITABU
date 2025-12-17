
import React, { useState } from 'react';
import { ChevronLeft, CheckCircle2 } from 'lucide-react';
import { StudentPerformance, Assignment, SubmittedAssignment } from '../types';
import StudentDetailsModal from './StudentDetailsModal';
import TeacherStudents from './teacher/TeacherStudents';
import TeacherAssignments from './teacher/TeacherAssignments';
import TeacherAssignmentWizard from './teacher/TeacherAssignmentWizard';
import TeacherAssignmentDetail from './teacher/TeacherAssignmentDetail';

interface TeachersPortalViewProps {
  onBack: () => void;
  onSendAssignment: (assignment: Omit<Assignment, 'id' | 'status'>) => void;
}

// --- Mock Data ---
const MOCK_STUDENTS: StudentPerformance[] = [
    { id: '1', name: 'Alice Wambui', grade: 'Grade 8', assessmentScore: 85, homeworkCompletion: 90, lastActive: '2 days ago', trend: 'Improving', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice' },
    { id: '2', name: 'Kevin Otieno', grade: 'Grade 8', assessmentScore: 78, homeworkCompletion: 85, lastActive: '1 day ago', trend: 'Stable', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Kevin' },
    { id: '3', name: 'Brian Njoroge', grade: 'Grade 7', assessmentScore: 92, homeworkCompletion: 95, lastActive: '3 hours ago', trend: 'Excellent', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Brian' },
    { id: '4', name: 'Stacy Achieng', grade: 'Grade 7', assessmentScore: 65, homeworkCompletion: 60, lastActive: '5 days ago', trend: 'Stable', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Stacy' },
    { id: '5', name: 'David Kamau', grade: 'Grade 8', assessmentScore: 88, homeworkCompletion: 92, lastActive: '1 hour ago', trend: 'Improving', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David' },
    { id: '6', name: 'Faith Mwende', grade: 'Grade 6', assessmentScore: 95, homeworkCompletion: 98, lastActive: 'Just now', trend: 'Excellent', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Faith' },
];

const MOCK_ASSIGNMENTS_HISTORY: SubmittedAssignment[] = [
    {
        id: '101',
        title: 'Algebra: Solving for X',
        subject: 'Mathematics',
        description: 'Solve linear equations.',
        gradeLevel: 'Grade 8',
        dueDate: 'Oct 15, 2025',
        status: 'pending',
        questions: [],
        submittedCount: 18,
        totalStudents: 20,
        averageScore: 82,
        dateSent: 'Oct 10, 2025'
    },
    {
        id: '102',
        title: 'Photosynthesis Process',
        subject: 'Science',
        description: 'Explain the process of photosynthesis.',
        gradeLevel: 'Grade 8',
        dueDate: 'Oct 12, 2025',
        status: 'completed',
        questions: [],
        submittedCount: 20,
        totalStudents: 20,
        averageScore: 75,
        dateSent: 'Oct 05, 2025'
    },
    {
        id: '103',
        title: 'Creative Writing: A Day in 2050',
        subject: 'English',
        description: 'Write a short story.',
        gradeLevel: 'Grade 7',
        dueDate: 'Oct 20, 2025',
        status: 'pending',
        questions: [],
        submittedCount: 5,
        totalStudents: 22,
        averageScore: 0,
        dateSent: 'Oct 16, 2025'
    }
];

const TeachersPortalView: React.FC<TeachersPortalViewProps> = ({ onBack, onSendAssignment }) => {
    // UI Navigation State
    const [activeTab, setActiveTab] = useState<'students' | 'assignments'>('students');
    const [selectedAssignment, setSelectedAssignment] = useState<SubmittedAssignment | null>(null);
    const [selectedStudentProfile, setSelectedStudentProfile] = useState<StudentPerformance | null>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [successToast, setSuccessToast] = useState(false);

    // Data State
    const [assignmentsHistory, setAssignmentsHistory] = useState<SubmittedAssignment[]>(MOCK_ASSIGNMENTS_HISTORY);

    // Actions
    const handlePublishAssignment = (newAssignment: Omit<Assignment, 'id' | 'status'>) => {
        // Send to Student App via Parent
        onSendAssignment(newAssignment);

        // Add to Teacher's local list
        const submittedEntry: SubmittedAssignment = {
            ...newAssignment,
            id: Date.now().toString(),
            status: 'pending',
            submittedCount: 0,
            totalStudents: MOCK_STUDENTS.length,
            averageScore: 0,
            dateSent: 'Just now'
        };
        
        setAssignmentsHistory(prev => [submittedEntry, ...prev]);
        setIsCreateModalOpen(false);
        setSuccessToast(true);
        setTimeout(() => setSuccessToast(false), 3000);
        setActiveTab('assignments');
    };

    return (
        <div className="fixed inset-0 z-[60] bg-[#F2F2F7] flex flex-col animate-in slide-in-from-right duration-300 font-sans">
            
            {/* Header */}
            <div className="bg-white/95 backdrop-blur-xl border-b border-gray-200 sticky top-0 z-20">
                <div className="px-4 py-3 flex items-center justify-between">
                    <button 
                        onClick={onBack} 
                        className="flex items-center gap-1 text-blue-700 hover:text-blue-800 active:opacity-60 transition-colors p-1 -ml-1 rounded-lg"
                    >
                        <ChevronLeft className="w-6 h-6" />
                        <span className="text-base font-bold">Back</span>
                    </button>
                    
                    <h1 className="text-base font-bold text-gray-900">Teacher's Portal</h1>
                    
                    <button 
                         onClick={() => setIsCreateModalOpen(true)}
                         className="text-sm font-bold text-blue-700 hover:text-blue-800 active:opacity-60 transition-colors bg-blue-50 px-3 py-1.5 rounded-full"
                    >
                        + New
                    </button>
                </div>

                {/* Segmented Control */}
                <div className="px-4 pb-3">
                    <div className="bg-gray-200 p-1 rounded-xl flex">
                        <button 
                            onClick={() => setActiveTab('students')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg shadow-sm transition-all ${activeTab === 'students' ? 'bg-white text-gray-900 shadow' : 'bg-transparent text-gray-600 hover:text-gray-900 shadow-none'}`}
                        >
                            Students
                        </button>
                        <button 
                            onClick={() => setActiveTab('assignments')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg shadow-sm transition-all ${activeTab === 'assignments' ? 'bg-white text-gray-900 shadow' : 'bg-transparent text-gray-600 hover:text-gray-900 shadow-none'}`}
                        >
                            Assignments
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
                {activeTab === 'students' && (
                    <TeacherStudents 
                        students={MOCK_STUDENTS} 
                        onSelectStudent={setSelectedStudentProfile} 
                    />
                )}

                {activeTab === 'assignments' && (
                    <TeacherAssignments 
                        assignments={assignmentsHistory} 
                        onSelectAssignment={setSelectedAssignment} 
                    />
                )}
            </div>

            {/* --- MODALS --- */}

            {/* 1. Student Detail Modal */}
            {selectedStudentProfile && (
                <StudentDetailsModal 
                    user={{
                        name: selectedStudentProfile.name,
                        role: 'Student',
                        grade: selectedStudentProfile.grade,
                        email: `${selectedStudentProfile.name.toLowerCase().replace(' ', '.')}@school.edu`,
                        gender: 'Not Specified', 
                        avatar: selectedStudentProfile.avatar,
                        school: 'Greenwood High',
                        phone: '',
                        dateJoined: '2024-01-01',
                        lastSeen: selectedStudentProfile.lastActive,
                        status: selectedStudentProfile.trend
                    }}
                    assessmentScore={selectedStudentProfile.assessmentScore}
                    onClose={() => setSelectedStudentProfile(null)}
                />
            )}

            {/* 2. Assignment Details View (Full Screen Modal style) */}
            {selectedAssignment && (
                <TeacherAssignmentDetail 
                    assignment={selectedAssignment}
                    onBack={() => setSelectedAssignment(null)}
                />
            )}

            {/* 3. Create Assignment Modal */}
            <TeacherAssignmentWizard 
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onPublish={handlePublishAssignment}
            />
            
            {/* Toast */}
            {successToast && (
                <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[100] bg-gray-900/95 backdrop-blur-md text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                    <span className="font-bold text-sm">Assignment Published</span>
                </div>
            )}

        </div>
    );
};

export default TeachersPortalView;
