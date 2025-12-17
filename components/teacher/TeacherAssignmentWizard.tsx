
import React, { useState } from 'react';
import { ChevronDown, Plus, Loader2, Sparkles } from 'lucide-react';
import { Assignment, Question } from '../../types';
import { generateAssignmentJson } from '../../services/geminiService';

interface TeacherAssignmentWizardProps {
    isOpen: boolean;
    onClose: () => void;
    onPublish: (assignment: Omit<Assignment, 'id' | 'status'>) => void;
}

const SUBJECT_STRANDS: Record<string, string[]> = {
    "Math": ["Numbers & Operations", "Algebra", "Geometry", "Data Handling"],
    "English": ["Grammar", "Reading Comprehension", "Creative Writing", "Oral Skills"],
    "Science": ["Living Things", "Matter & Energy", "Earth & Space", "Forces"],
    "History": ["Ancient Civilizations", "World Wars", "Local History", "Government"],
    "Geography": ["Physical Geography", "Human Geography", "Maps & Skills", "Environment"]
};

const STRAND_SUBSTRANDS: Record<string, string[]> = {
    "Numbers & Operations": ["Integers", "Fractions", "Decimals", "Percentages"],
    "Algebra": ["Linear Equations", "Quadratic Expressions", "Inequalities", "Variables"],
    "Geometry": ["Angles", "Triangles", "Circles", "Area & Volume"],
    "Data Handling": ["Mean, Mode, Median", "Pie Charts", "Bar Graphs"],
    "Grammar": ["Nouns", "Verbs", "Adjectives", "Tenses"],
    "Reading Comprehension": ["Short Stories", "Poems", "News Articles"],
    "Living Things": ["Plants", "Animals", "Human Body", "Ecosystems"],
    "Matter & Energy": ["States of Matter", "Heat", "Light", "Sound"],
};

const TeacherAssignmentWizard: React.FC<TeacherAssignmentWizardProps> = ({ isOpen, onClose, onPublish }) => {
    const [createStep, setCreateStep] = useState<1 | 2>(1);
    const [newAssignGrade, setNewAssignGrade] = useState("Grade 8");
    const [newAssignSubject, setNewAssignSubject] = useState("Math");
    const [newAssignStrand, setNewAssignStrand] = useState("");
    const [newAssignSubStrand, setNewAssignSubStrand] = useState("");
    const [newAssignTopic, setNewAssignTopic] = useState("");
    const [generatedAssignment, setGeneratedAssignment] = useState<{title: string, description: string, questions: Question[]} | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSending, setIsSending] = useState(false);

    const handleGenerate = async () => {
        setIsGenerating(true);
        const result = await generateAssignmentJson(newAssignGrade, newAssignSubject, newAssignStrand, newAssignSubStrand, newAssignTopic);
        if (result && result.questions) {
            setGeneratedAssignment(result);
            setCreateStep(2);
        } else {
            alert("Could not generate assignment. Please try again.");
        }
        setIsGenerating(false);
    };

    const handlePublishClick = () => {
        if (!generatedAssignment) return;
        setIsSending(true);
        // Add a small delay for UX
        setTimeout(() => {
            const dueDateObj = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
            const assignmentPayload: Omit<Assignment, 'id' | 'status'> = {
                title: generatedAssignment.title,
                description: generatedAssignment.description,
                subject: newAssignSubject,
                gradeLevel: newAssignGrade,
                dueDate: dueDateObj.toISOString(),
                questions: generatedAssignment.questions
            };
            
            onPublish(assignmentPayload);
            setIsSending(false);
            
            // Reset local state
            setCreateStep(1);
            setGeneratedAssignment(null);
            setNewAssignTopic("");
            setNewAssignStrand("");
            setNewAssignSubStrand("");
        }, 1500);
    };

    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 z-[70] bg-[#F2F2F7] animate-in slide-in-from-bottom duration-300 flex flex-col">
            <div className="bg-white px-4 py-3 flex items-center justify-between border-b border-gray-200 sticky top-0 z-10">
                <button onClick={onClose} className="text-gray-600 hover:text-gray-900 font-medium text-sm">Cancel</button>
                <h2 className="font-bold text-gray-900">New Assignment</h2>
                {createStep === 2 && (
                    <button onClick={() => setCreateStep(1)} className="text-blue-600 font-bold text-sm">Regenerate</button>
                )}
                {createStep === 1 && <div className="w-10"></div>}
            </div>

            <div className="flex-1 overflow-y-auto p-4">
                {createStep === 1 ? (
                    <div className="space-y-6 max-w-md mx-auto">
                        <div className="flex flex-col items-center justify-center py-4 text-center">
                            <div className="text-4xl mb-2">🪄</div>
                            <h3 className="text-lg font-bold text-gray-900">Assignment Wizard</h3>
                            <p className="text-xs text-gray-500 font-medium">Configure your topic and let AI do the rest.</p>
                        </div>

                        <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
                            <div className="p-4 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                     <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Grade</label>
                                        <div className="relative">
                                            <select value={newAssignGrade} onChange={e => setNewAssignGrade(e.target.value)} className="w-full bg-gray-50 border border-gray-300 rounded-xl py-3 pl-3 pr-8 text-sm font-bold text-gray-900 appearance-none focus:ring-2 focus:ring-blue-600 focus:border-transparent focus:outline-none">
                                                {["Grade 6", "Grade 7", "Grade 8"].map(g => <option key={g} value={g}>{g}</option>)}
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                                        </div>
                                     </div>
                                     <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Subject</label>
                                        <div className="relative">
                                            <select value={newAssignSubject} onChange={e => {setNewAssignSubject(e.target.value); setNewAssignStrand(""); setNewAssignSubStrand("");}} className="w-full bg-gray-50 border border-gray-300 rounded-xl py-3 pl-3 pr-8 text-sm font-bold text-gray-900 appearance-none focus:ring-2 focus:ring-blue-600 focus:border-transparent focus:outline-none">
                                                {Object.keys(SUBJECT_STRANDS).map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                                        </div>
                                     </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Strand (Optional)</label>
                                    <div className="relative">
                                        <select value={newAssignStrand} onChange={e => { setNewAssignStrand(e.target.value); setNewAssignSubStrand(""); }} className="w-full bg-gray-50 border border-gray-300 rounded-xl py-3 pl-3 pr-8 text-sm font-bold text-gray-900 appearance-none focus:ring-2 focus:ring-blue-600 focus:border-transparent focus:outline-none">
                                            <option value="">All Strands</option>
                                            {(SUBJECT_STRANDS[newAssignSubject] || []).map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                                    </div>
                                </div>

                                {newAssignStrand && STRAND_SUBSTRANDS[newAssignStrand] && (
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Sub-strand (Optional)</label>
                                        <div className="relative">
                                            <select value={newAssignSubStrand} onChange={e => setNewAssignSubStrand(e.target.value)} className="w-full bg-gray-50 border border-gray-300 rounded-xl py-3 pl-3 pr-8 text-sm font-bold text-gray-900 appearance-none focus:ring-2 focus:ring-blue-600 focus:border-transparent focus:outline-none">
                                                <option value="">All Sub-strands</option>
                                                {STRAND_SUBSTRANDS[newAssignStrand].map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Topic Details</label>
                                    <textarea 
                                        value={newAssignTopic}
                                        onChange={e => setNewAssignTopic(e.target.value)}
                                        placeholder="e.g. Focus on understanding metaphors and similes in poetry..."
                                        className="w-full bg-gray-50 border border-gray-300 rounded-xl p-4 text-sm font-medium text-gray-900 focus:ring-2 focus:ring-blue-600 focus:border-transparent focus:outline-none h-32 resize-none placeholder:text-gray-400"
                                    />
                                </div>
                            </div>
                        </div>

                        <button 
                            onClick={handleGenerate}
                            disabled={isGenerating || !newAssignTopic}
                            className={`
                                w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2
                                ${!newAssignTopic || isGenerating
                                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200'
                                }
                            `}
                        >
                            {isGenerating ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Generating...</span>
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-5 h-5" />
                                    <span>Generate Assignment</span>
                                </>
                            )}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4 pb-20 max-w-md mx-auto">
                        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
                            <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Title & Description</label>
                            <input 
                                type="text" 
                                value={generatedAssignment?.title}
                                onChange={(e) => setGeneratedAssignment(prev => prev ? {...prev, title: e.target.value} : null)}
                                className="w-full text-lg font-bold text-black bg-white border-none p-0 focus:ring-0 mb-2 placeholder:text-gray-400 rounded-md"
                                placeholder="Assignment Title"
                            />
                            <textarea 
                                value={generatedAssignment?.description}
                                onChange={(e) => setGeneratedAssignment(prev => prev ? {...prev, description: e.target.value} : null)}
                                className="w-full text-sm font-medium text-black bg-white border-none p-0 focus:ring-0 resize-none placeholder:text-gray-400 rounded-md"
                                rows={2}
                                placeholder="Assignment Description"
                            />
                        </div>

                        <div className="space-y-4">
                            {generatedAssignment?.questions.map((q, idx) => (
                                <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 relative group">
                                    <span className="absolute top-4 right-4 text-[10px] font-bold bg-gray-100 text-gray-600 px-2 py-1 rounded uppercase border border-gray-200">{q.type}</span>
                                    
                                    <div className="pr-12 mb-3">
                                        <span className="text-xs font-bold text-gray-500 uppercase block mb-1">Question {idx + 1}</span>
                                        <textarea 
                                            value={q.text}
                                            onChange={(e) => {
                                                const newQs = [...generatedAssignment!.questions];
                                                newQs[idx].text = e.target.value;
                                                setGeneratedAssignment({...generatedAssignment!, questions: newQs});
                                            }}
                                            className="w-full text-sm font-bold text-gray-900 border-none p-0 focus:ring-0 resize-none bg-transparent leading-relaxed"
                                            rows={2}
                                        />
                                    </div>

                                    {/* MCQ Options Editor */}
                                    {q.type === 'MCQ' && (
                                        <div className="mb-3 space-y-2 pl-2">
                                            <span className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Options</span>
                                            {(q.options || []).map((opt, optIdx) => (
                                                <div key={optIdx} className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></div>
                                                    <input 
                                                        value={opt}
                                                        onChange={(e) => {
                                                                const newQs = [...generatedAssignment!.questions];
                                                                const newOpts = [...(newQs[idx].options || [])];
                                                                newOpts[optIdx] = e.target.value;
                                                                newQs[idx].options = newOpts;
                                                                setGeneratedAssignment({...generatedAssignment!, questions: newQs});
                                                        }}
                                                        className="flex-1 bg-gray-50 border border-gray-300 rounded px-2 py-1.5 text-xs font-medium text-gray-900 focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                                                    />
                                                </div>
                                            ))}
                                                <button
                                                onClick={() => {
                                                        const newQs = [...generatedAssignment!.questions];
                                                        const newOpts = [...(newQs[idx].options || [])];
                                                        newOpts.push(`Option ${newOpts.length + 1}`);
                                                        newQs[idx].options = newOpts;
                                                        setGeneratedAssignment({...generatedAssignment!, questions: newQs});
                                                }}
                                                className="text-[10px] font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1 mt-1 pl-3"
                                            >
                                                <Plus className="w-3 h-3" /> Add Option
                                            </button>
                                        </div>
                                    )}

                                    <div className="bg-green-50 p-2.5 rounded-xl border border-green-200">
                                        <span className="text-[10px] font-bold text-green-800 uppercase block mb-1">Answer Key</span>
                                        <input 
                                            type="text" 
                                            value={String(q.correctAnswer)}
                                            onChange={(e) => {
                                                const newQs = [...generatedAssignment!.questions];
                                                newQs[idx].correctAnswer = e.target.value;
                                                setGeneratedAssignment({...generatedAssignment!, questions: newQs});
                                            }}
                                            className="w-full bg-transparent text-sm font-bold text-green-900 border-none p-0 focus:ring-0"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-20">
                                <button 
                                onClick={handlePublishClick}
                                disabled={isSending}
                                className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
                                >
                                {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Publish to Students"}
                                </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TeacherAssignmentWizard;
