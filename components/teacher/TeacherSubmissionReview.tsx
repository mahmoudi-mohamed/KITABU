
import React from 'react';
import { ChevronLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { StudentSubmission } from '../../types';

interface TeacherSubmissionReviewProps {
    submission: StudentSubmission;
    onClose: () => void;
}

const TeacherSubmissionReview: React.FC<TeacherSubmissionReviewProps> = ({ submission, onClose }) => {
    return (
        <div className="absolute inset-0 z-[80] bg-[#F2F2F7] animate-in slide-in-from-right duration-300 flex flex-col">
            <div className="bg-white/95 backdrop-blur-xl border-b border-gray-200 px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
                <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-600"><ChevronLeft className="w-6 h-6" /></button>
                <div className="flex items-center gap-2 flex-1">
                    <img src={submission.avatar} className="w-8 h-8 rounded-full border border-gray-200" alt="avatar" />
                    <div>
                        <h2 className="font-bold text-gray-900 text-sm leading-none">{submission.studentName}</h2>
                        <span className="text-[10px] font-bold text-gray-500 uppercase">Review</span>
                    </div>
                </div>
                <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold border border-blue-200">
                    {submission.score}%
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {submission.answers.map((ans, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200">
                        <div className="flex items-start gap-3 mb-3">
                            <span className="bg-gray-100 text-gray-600 border border-gray-200 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Q{idx + 1}</span>
                            <p className="text-sm font-bold text-gray-900 leading-snug">{ans.question}</p>
                        </div>
                        
                        <div className={`p-3 rounded-xl border ${ans.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} mb-2`}>
                            <span className={`text-[10px] font-bold uppercase block mb-1 ${ans.isCorrect ? 'text-green-700' : 'text-red-700'}`}>Student Answer</span>
                            <p className={`text-sm font-medium ${ans.isCorrect ? 'text-green-900' : 'text-red-900'}`}>{ans.answer}</p>
                        </div>
                        
                        {!ans.isCorrect && (
                            <div className="px-3 py-2 bg-gray-50 rounded-xl border border-gray-200">
                                <span className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Correct Answer</span>
                                <p className="text-sm text-gray-800 font-medium">x = 10 (Explanation placeholder)</p>
                            </div>
                        )}

                        <div className="mt-3 flex justify-end">
                            {ans.isCorrect ? (
                                <div className="flex items-center gap-1 text-green-700 text-xs font-bold uppercase tracking-wide">
                                    <CheckCircle2 className="w-4 h-4" /> Correct
                                </div>
                            ) : (
                                <div className="flex items-center gap-1 text-red-600 text-xs font-bold uppercase tracking-wide">
                                    <AlertCircle className="w-4 h-4" /> Incorrect
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TeacherSubmissionReview;
