
import React, { useState, useEffect, useRef } from 'react';
import { Plus, Loader2, Check, Upload, Paperclip, Trash2, X } from 'lucide-react';
import { LearningStrand } from '../../types';
import { extractCurriculumFromPDF } from '../../services/geminiService';
import AdminCurriculumEditor from './AdminCurriculumEditor';

// Default colors for new subjects
const SUBJECT_COLORS = [
    'bg-blue-100 text-blue-600',
    'bg-pink-100 text-pink-600',
    'bg-orange-100 text-orange-600',
    'bg-emerald-100 text-emerald-600',
    'bg-red-100 text-red-600',
    'bg-purple-100 text-purple-600',
    'bg-cyan-100 text-cyan-600',
    'bg-yellow-100 text-yellow-600',
    'bg-indigo-100 text-indigo-600',
    'bg-lime-100 text-lime-600',
];

const defaultSubjects = [
    { id: 'math', name: 'Mathematics', color: 'bg-blue-100 text-blue-600' },
    { id: 'english', name: 'English', color: 'bg-pink-100 text-pink-600' },
    { id: 'kiswahili', name: 'Kiswahili', color: 'bg-orange-100 text-orange-600' },
    { id: 'science', name: 'Science', color: 'bg-emerald-100 text-emerald-600' },
    { id: 'social', name: 'Social Studies', color: 'bg-red-100 text-red-600' }
];

interface AdminCurriculumProps {
    curriculumData: Record<string, LearningStrand[]>;
    selectedGrade: string;
    onSelectGrade: (grade: string) => void;
    onUpdateCurriculum: (grade: string, subjectId: string, data: LearningStrand[]) => void;
}

const AdminCurriculum: React.FC<AdminCurriculumProps> = ({ 
    curriculumData, 
    selectedGrade, 
    onSelectGrade, 
    onUpdateCurriculum 
}) => {
    const [gradeSubjects, setGradeSubjects] = useState<Record<string, { id: string, name: string, color: string }[]>>(() => {
        try {
            const saved = localStorage.getItem('kitabu_grade_subjects');
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (e) {
            console.error("Failed to load subjects from local storage", e);
        }
  
        const initial: Record<string, any[]> = {};
        ["Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9"].forEach(g => {
            initial[g] = [...defaultSubjects];
        });
        return initial;
    });

    const [editingSubject, setEditingSubject] = useState<{id: string, name: string} | null>(null);
    const [addingSubject, setAddingSubject] = useState(false);
    const [newSubjectName, setNewSubjectName] = useState("");
    
    // Upload State
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [processingSubjectId, setProcessingSubjectId] = useState<string | null>(null);
    const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);

    // Persist gradeSubjects to local storage
    useEffect(() => {
        try {
            localStorage.setItem('kitabu_grade_subjects', JSON.stringify(gradeSubjects));
        } catch (e) {
            console.error("Failed to save subjects to local storage", e);
        }
    }, [gradeSubjects]);

    // --- Subject Actions ---
    const handleAddSubject = () => {
        if (!newSubjectName.trim()) return;
        
        const newSubjectId = newSubjectName.toLowerCase().replace(/\s+/g, '-');
        const randomColor = SUBJECT_COLORS[Math.floor(Math.random() * SUBJECT_COLORS.length)];
        
        const newSubject = {
            id: newSubjectId,
            name: newSubjectName.trim(),
            color: randomColor
        };
  
        setGradeSubjects(prev => ({
            ...prev,
            [selectedGrade]: [...(prev[selectedGrade] || []), newSubject]
        }));
  
        setNewSubjectName("");
        setAddingSubject(false);
    };

    const handleDeleteSubject = (subjectId: string) => {
        setGradeSubjects(prev => ({
            ...prev,
            [selectedGrade]: prev[selectedGrade].filter(s => s.id !== subjectId)
        }));
    };

    // --- Upload Handlers ---
    const handleUploadTrigger = (e: React.MouseEvent, subjectId: string) => {
        e.stopPropagation();
        setUploadTargetId(subjectId);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
            fileInputRef.current.click();
        }
    };
  
    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.length || !uploadTargetId) return;
        
        const file = e.target.files[0];
        const subjectId = uploadTargetId;
        setProcessingSubjectId(subjectId);
        
        try {
            const extractedData = await extractCurriculumFromPDF(file);
            if (extractedData) {
                 // Transform the simple JSON from AI (which uses string arrays) into the complex App State (objects)
                 const processedData = extractedData.map((strand: any, idx: number) => ({
                     ...strand,
                     id: strand.id || `ai-strand-${Date.now()}-${idx}`,
                     subStrands: (strand.subStrands || []).map((sub: any, sIdx: number) => ({
                         ...sub,
                         id: sub.id || `ai-sub-${Date.now()}-${idx}-${sIdx}`,
                         isLocked: false,
                         isCompleted: false,
                         type: 'knowledge',
                         pages: [],
                         // Map string[] outcomes to {id, text}[]
                         outcomes: Array.isArray(sub.outcomes) 
                             ? sub.outcomes.map((text: string, i: number) => ({ 
                                 id: `lo-${Date.now()}-${idx}-${sIdx}-${i}`, 
                                 text: text 
                             })) 
                             : [],
                         // Map string[] inquiry questions to {id, text}[]
                         inquiryQuestions: Array.isArray(sub.inquiryQuestions)
                             ? sub.inquiryQuestions.map((text: string, i: number) => ({ 
                                 id: `iq-${Date.now()}-${idx}-${sIdx}-${i}`, 
                                 text: text 
                             }))
                             : []
                     }))
                 }));
                 onUpdateCurriculum(selectedGrade, subjectId, processedData);
            }
        } catch (error) {
            console.error("PDF Extraction failed", error);
        } finally {
            setProcessingSubjectId(null);
            setUploadTargetId(null);
        }
    };

    const currentSubjects = gradeSubjects[selectedGrade] || [];

    // If editing a specific subject, render the editor instead
    if (editingSubject) {
        return (
            <AdminCurriculumEditor 
                subjectName={editingSubject.name}
                subjectId={editingSubject.id}
                selectedGrade={selectedGrade}
                initialData={curriculumData[`${selectedGrade}-${editingSubject.id}`] || []}
                onClose={() => setEditingSubject(null)}
                onSave={(data) => onUpdateCurriculum(selectedGrade, editingSubject.id, data)}
            />
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".pdf" 
                onChange={handleFileSelect} 
            />

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-500 rounded-2xl p-4 text-white shadow-lg shadow-blue-200 relative overflow-hidden">
                    <p className="text-blue-100 text-[10px] font-bold uppercase tracking-wider mb-1">Most Active Subject</p>
                    <h3 className="text-xl font-bold mb-2">Mathematics</h3>
                    <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-medium">450 Daily Users</span>
                    <div className="absolute bottom-0 right-0 opacity-20 transform translate-x-1/4 translate-y-1/4">
                        <svg width="80" height="80" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l10 18H2L12 2z"/></svg>
                    </div>
                </div>
                <div className="bg-red-500 rounded-2xl p-4 text-white shadow-lg shadow-red-200 relative overflow-hidden">
                    <p className="text-red-100 text-[10px] font-bold uppercase tracking-wider mb-1">Least Active Subject</p>
                    <h3 className="text-xl font-bold mb-2">Social Studies</h3>
                    <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-medium">Needs Content Update</span>
                    <div className="absolute bottom-0 right-0 opacity-20 transform translate-x-1/4 translate-y-1/4">
                        <svg width="80" height="80" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/></svg>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-extrabold text-slate-900 mb-1">Curriculum</h2>
                    <p className="text-gray-500 text-xs font-medium">
                        Select grade and subject to edit.
                    </p>
                </div>
                <button 
                    onClick={() => setAddingSubject(true)}
                    className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all"
                >
                    <Plus className="w-5 h-5" />
                </button>
            </div>

            {/* Grade Pills */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                {["Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9"].map((g, i) => (
                    <button 
                    key={g} 
                    onClick={() => onSelectGrade(g)}
                    className={`
                        px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors
                        ${g === selectedGrade ? 'bg-slate-900 text-white shadow-md' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}
                    `}
                    >
                        {g}
                    </button>
                ))}
            </div>

            {/* Subject List - Clickable */}
            <div className="space-y-3">
                {currentSubjects.map((subject) => {
                    const hasCurriculum = (curriculumData[`${selectedGrade}-${subject.id}`]?.length || 0) > 0;
                    const isProcessing = processingSubjectId === subject.id;
                    
                    return (
                    <button
                        key={subject.id}
                        onClick={() => setEditingSubject({ id: subject.id, name: subject.name })}
                        className="w-full bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:border-blue-200 transition-all active:scale-[0.99] group text-left"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${subject.color}`}>
                            {subject.name === 'Mathematics' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>}
                            {subject.name === 'English' && <span className="text-xl font-bold font-serif">T</span>}
                            {subject.name === 'Kiswahili' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>}
                            {subject.name === 'Science' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>}
                            {subject.name === 'Social Studies' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/></svg>}
                            {/* Fallback icon for dynamically added subjects */}
                            {!['Mathematics', 'English', 'Kiswahili', 'Science', 'Social Studies'].includes(subject.name) && (
                                <span className="text-lg font-bold">{subject.name.charAt(0)}</span>
                            )}
                            </div>
                            <div>
                            <h3 className="font-bold text-slate-900">{subject.name}</h3>
                            {hasCurriculum ? (
                                <p className="text-green-600 text-xs font-bold">Curriculum Active</p>
                            ) : (
                                <p className="text-gray-400 text-xs font-medium">No curriculum</p>
                            )}
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {/* Upload / Attach Icon */}
                            <div 
                            onClick={(e) => handleUploadTrigger(e, subject.id)}
                            className={`p-2 rounded-full transition-colors ${hasCurriculum ? 'text-blue-600 bg-blue-50' : 'text-gray-400 bg-gray-50 hover:bg-gray-100'}`}
                            >
                                {isProcessing ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : hasCurriculum ? (
                                    <Paperclip className="w-5 h-5" />
                                ) : (
                                    <Upload className="w-5 h-5" />
                                )}
                            </div>

                            <div 
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSubject(subject.id);
                            }}
                            className="p-2 bg-gray-50 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                                <Trash2 className="w-5 h-5" />
                            </div>
                        </div>
                    </button>
                )})}
            </div>

            {/* Add Subject Modal */}
            {addingSubject && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Add New Subject</h3>
                        <input 
                            type="text"
                            value={newSubjectName}
                            onChange={(e) => setNewSubjectName(e.target.value)}
                            placeholder="Enter Subject Name (e.g. History)"
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium focus:ring-2 focus:ring-slate-900 outline-none transition-all mb-4"
                            autoFocus
                        />
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setAddingSubject(false)}
                                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleAddSubject}
                                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors shadow-lg"
                            >
                                Add Subject
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminCurriculum;
