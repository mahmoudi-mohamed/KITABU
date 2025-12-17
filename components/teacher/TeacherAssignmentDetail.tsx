
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SubmittedAssignment, StudentSubmission } from '../../types';
import TeacherSubmissionReview from './TeacherSubmissionReview';

interface TeacherAssignmentDetailProps {
    assignment: SubmittedAssignment;
    onBack: () => void;
}

// Mock Submissions for Drill Down
const MOCK_SUBMISSIONS: StudentSubmission[] = [
    {
        studentId: '1',
        studentName: 'Alice Wambui',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
        score: 90,
        status: 'Completed',
        answers: [
            { questionId: 1, question: 'Solve 2x + 5 = 15', answer: 'x = 5', isCorrect: true },
            { questionId: 2, question: 'What is a variable?', answer: 'A symbol standing for an unknown value', isCorrect: true },
        ]
    },
    {
        studentId: '2',
        studentName: 'Kevin Otieno',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Kevin',
        score: 70,
        status: 'Late',
        answers: [
            { questionId: 1, question: 'Solve 2x + 5 = 15', answer: 'x = 10', isCorrect: false },
            { questionId: 2, question: 'What is a variable?', answer: 'A letter like x or y', isCorrect: true },
        ]
    }
];

const TeacherAssignmentDetail: React.FC<TeacherAssignmentDetailProps> = ({ assignment, onBack }) => {
    const [selectedSubmission, setSelectedSubmission] = useState<StudentSubmission | null>(null);

    return (
        <div className="absolute inset-0 z-[70] bg-[#F2F2F7] animate-in slide-in-from-right duration-300 flex flex-col">
            <div className="bg-white/95 backdrop-blur-xl border-b border-gray-200 px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
                <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-600"><ChevronLeft className="w-6 h-6" /></button>
                <h2 className="font-bold text-gray-900 truncate flex-1">{assignment.title}</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 no-scrollbar space-y-4">
                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-3">
                        <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 text-center">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Average</span>
                            <div className="text-2xl font-extrabold text-blue-700">{assignment.averageScore}%</div>
                        </div>
                        <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 text-center">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Highest</span>
                            <div className="text-2xl font-extrabold text-green-600">98%</div>
                        </div>
                        <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 text-center">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Lowest</span>
                            <div className="text-2xl font-extrabold text-orange-600">45%</div>
                        </div>
                </div>

                {/* Submission List */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                            <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wide">Submissions</h3>
                            <span className="text-xs font-bold text-blue-700">{assignment.submittedCount} / {assignment.totalStudents}</span>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {MOCK_SUBMISSIONS.map(submission => (
                                <button 
                                key={submission.studentId}
                                onClick={() => setSelectedSubmission(submission)}
                                className="w-full p-4 flex items-center justify-between hover:bg-gray-50 active:bg-gray-100 transition-colors group"
                                >
                                <div className="flex items-center gap-3">
                                    <img src={submission.avatar} className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200" alt={submission.studentName} />
                                    <div className="text-left">
                                        <div className="font-bold text-gray-900 text-sm">{submission.studentName}</div>
                                        <div className={`text-[10px] font-bold uppercase ${submission.status === 'Late' ? 'text-orange-600' : 'text-gray-500'}`}>
                                            {submission.status}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`text-sm font-extrabold ${submission.score >= 80 ? 'text-green-700' : 'text-gray-900'}`}>
                                        {submission.score}%
                                    </span>
                                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                                </div>
                                </button>
                            ))}
                            <div className="p-4 flex items-center justify-between opacity-60">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-500 font-bold">JD</div>
                                    <div className="text-left">
                                        <div className="font-bold text-gray-900 text-sm">John Doe</div>
                                        <div className="text-[10px] font-bold uppercase text-gray-500">Pending</div>
                                    </div>
                                </div>
                                <span className="text-xs text-gray-500 font-bold uppercase tracking-wide">No submission</span>
                            </div>
                        </div>
                </div>
            </div>

            {/* Drill Down to Review */}
            {selectedSubmission && (
                <TeacherSubmissionReview 
                    submission={selectedSubmission}
                    onClose={() => setSelectedSubmission(null)}
                />
            )}
        </div>
    );
};

export default TeacherAssignmentDetail;
