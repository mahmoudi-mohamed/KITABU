
import React, { useState, useEffect } from 'react';
import { X, Save, Check, Loader2, Trash2, Plus, Info, AlertTriangle } from 'lucide-react';
import { LearningStrand, SubStrand } from '../../types';

interface AdminCurriculumEditorProps {
    subjectName: string;
    subjectId: string;
    initialData: LearningStrand[];
    onSave: (data: LearningStrand[]) => void;
    onClose: () => void;
    selectedGrade: string;
}

const AdminCurriculumEditor: React.FC<AdminCurriculumEditorProps> = ({ 
    subjectName, 
    initialData, 
    onSave, 
    onClose,
    selectedGrade 
}) => {
    const [localStrands, setLocalStrands] = useState<LearningStrand[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<{ type: 'strand' | 'subStrand', sIdx?: number, subIdx?: number } | null>(null);

    useEffect(() => {
        // Deep copy to avoid reference issues
        setLocalStrands(JSON.parse(JSON.stringify(initialData || [])));
    }, [initialData]);

    const handleSaveClick = () => {
        setIsSaving(true);
        setTimeout(() => {
            onSave(localStrands);
            setIsSaving(false);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 2000);
        }, 800);
    };

    const handleAddStrand = () => {
        const newStrand: LearningStrand = {
            id: `strand-${Date.now()}`,
            number: `${localStrands.length + 1}.0`,
            title: 'NEW STRAND',
            subTitle: 'Strand Description',
            subStrands: []
        };
        setLocalStrands(prev => [...prev, newStrand]);
    };

    const handleDeleteStrand = (index: number) => {
        setLocalStrands(prev => {
            const newStrands = [...prev];
            newStrands.splice(index, 1);
            newStrands.forEach((s, i) => s.number = `${i + 1}.0`);
            return newStrands;
        });
        setDeleteConfirm(null);
    };

    const handleUpdateStrandTitle = (index: number, title: string) => {
        setLocalStrands(prev => {
            const newStrands = [...prev];
            newStrands[index] = { ...newStrands[index], title };
            return newStrands;
        });
    };

    const handleAddSubStrand = (strandIndex: number) => {
        setLocalStrands(prev => {
            const newStrands = [...prev];
            const strand = { ...newStrands[strandIndex] };
            
            const newSub: SubStrand = {
                id: `sub-${Date.now()}`,
                number: `${strandIndex + 1}.${strand.subStrands.length + 1}`,
                title: 'New Topic',
                type: 'knowledge',
                isLocked: false,
                isCompleted: false,
                pages: [],
                outcomes: [{ id: `lo-${Date.now()}`, text: 'Identify key concepts...' }]
            };
            
            strand.subStrands = [...strand.subStrands, newSub];
            newStrands[strandIndex] = strand;
            return newStrands;
        });
    };

    const handleUpdateSubStrand = (strandIndex: number, subIndex: number, field: keyof SubStrand, value: any) => {
        setLocalStrands(prev => {
            const newStrands = [...prev];
            const strand = { ...newStrands[strandIndex] };
            const sub = { ...strand.subStrands[subIndex] };
            
            if (field === 'outcomes' && typeof value === 'string') {
                const outcomes = value.split('\n').map((text: string, i: number) => ({
                    id: sub.outcomes?.[i]?.id || `lo-${Date.now()}-${i}`,
                    text: text.replace(/^[•\-\*]\s*/, '') // Clean leading bullets if typed
                }));
                sub.outcomes = outcomes;
            } else {
                (sub as any)[field] = value;
            }

            strand.subStrands[subIndex] = sub;
            newStrands[strandIndex] = strand;
            return newStrands;
        });
    };

    const handleDeleteSubStrand = (strandIndex: number, subIndex: number) => {
        setLocalStrands(prev => {
            const newStrands = [...prev];
            const strand = { ...newStrands[strandIndex] };
            strand.subStrands.splice(subIndex, 1);
            strand.subStrands.forEach((s, i) => s.number = `${strandIndex + 1}.${i + 1}`);
            newStrands[strandIndex] = strand;
            return newStrands;
        });
        setDeleteConfirm(null);
    };

    return (
        <div className="animate-in slide-in-from-right duration-300 pb-20">
            {/* Editor Header */}
            <div className="flex items-center justify-between mb-6 sticky top-0 bg-[#f9fafb] py-4 z-20">
                <div className="flex items-center gap-3">
                    <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-gray-200 transition-colors">
                        <X className="w-6 h-6 text-gray-500" />
                    </button>
                    <div>
                        <h2 className="text-xl font-extrabold text-slate-900 leading-tight">Curriculum Editor</h2>
                        <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            {subjectName}
                        </div>
                    </div>
                </div>
                <button 
                    onClick={handleSaveClick}
                    disabled={isSaving}
                    className={`
                        px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg transition-all flex items-center gap-2 active:scale-95
                        ${saveSuccess ? 'bg-green-600 text-white' : 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-200'}
                    `}
                >
                    {isSaving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : saveSuccess ? (
                        <Check className="w-4 h-4" />
                    ) : (
                        <Save className="w-4 h-4" />
                    )}
                    {isSaving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save Changes'}
                </button>
            </div>

            {/* Editor Content - Strand List */}
            <div className="space-y-6">
                {localStrands.length > 0 ? localStrands.map((strand, sIdx) => (
                    <div key={strand.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        {/* Strand Header */}
                        <div className="p-5 border-b border-gray-100 flex justify-between items-start group">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-1">
                                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-mono font-bold border border-gray-200">
                                        {strand.number || (sIdx + 1) + ".0"}
                                    </span>
                                    <input 
                                    value={strand.title}
                                    onChange={(e) => handleUpdateStrandTitle(sIdx, e.target.value)}
                                    className="text-lg font-extrabold text-slate-900 uppercase tracking-wide bg-transparent border-none focus:ring-0 p-0 w-full hover:bg-gray-50 focus:bg-white rounded transition-colors"
                                    />
                                </div>
                                <p className="text-sm text-gray-500 font-medium ml-1">
                                    {strand.subTitle}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setDeleteConfirm({ type: 'strand', sIdx })}
                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Sub-Strands */}
                        <div className="p-5 bg-gray-50 space-y-4">
                            {strand.subStrands.map((sub, subIdx) => (
                                <div key={sub.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm relative group/sub">
                                    <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover/sub:opacity-100 transition-opacity">
                                        <button 
                                            className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-full transition-colors"
                                        >
                                            <Info className="w-4 h-4" />
                                        </button>
                                        <button 
                                            onClick={() => setDeleteConfirm({ type: 'subStrand', sIdx, subIdx })}
                                            className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-3 mb-4">
                                        <span className="bg-white border border-gray-200 text-gray-500 px-2 py-0.5 rounded text-xs font-mono font-bold shadow-sm">
                                            {sub.number || `${sIdx + 1}.${subIdx + 1}`}
                                        </span>
                                        <input 
                                            value={sub.title}
                                            onChange={(e) => handleUpdateSubStrand(sIdx, subIdx, 'title', e.target.value)}
                                            className="font-bold text-slate-800 text-base bg-transparent border-none focus:ring-0 p-0 w-full hover:bg-gray-50 focus:bg-white rounded transition-colors"
                                        />
                                    </div>

                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">
                                                Learning Outcomes (One per line)
                                            </label>
                                            <textarea 
                                                className="w-full bg-white text-slate-900 border border-gray-200 rounded-xl p-4 text-sm font-medium leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
                                                rows={4}
                                                value={sub.outcomes?.map(o => o.text).join('\n') || ''}
                                                onChange={(e) => handleUpdateSubStrand(sIdx, subIdx, 'outcomes', e.target.value)}
                                                placeholder="- Define key concepts..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <button 
                                onClick={() => handleAddSubStrand(sIdx)}
                                className="w-full py-3 border border-dashed border-blue-300 text-blue-600 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors"
                            >
                                <Plus className="w-4 h-4" /> Add Topic
                            </button>
                        </div>
                    </div>
                )) : (
                    <div className="text-center py-10">
                        <p className="text-gray-500">No curriculum data for {selectedGrade} {subjectName}.</p>
                    </div>
                )}

                <button 
                    onClick={handleAddStrand}
                    className="w-full py-5 border-2 border-dashed border-gray-300 text-gray-400 rounded-2xl text-base font-bold flex items-center justify-center gap-2 hover:border-gray-400 hover:text-gray-600 transition-colors"
                >
                    <Plus className="w-6 h-6" /> Add New Strand
                </button>
            </div>

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600 mx-auto">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-center text-gray-900 mb-2">
                            Delete {deleteConfirm.type === 'strand' ? 'Strand' : 'Topic'}?
                        </h3>
                        <p className="text-sm text-center text-gray-500 mb-6 leading-relaxed">
                            Are you sure? This action cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setDeleteConfirm(null)}
                                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={() => deleteConfirm.type === 'strand' && deleteConfirm.sIdx !== undefined 
                                    ? handleDeleteStrand(deleteConfirm.sIdx) 
                                    : deleteConfirm.subIdx !== undefined && deleteConfirm.sIdx !== undefined && handleDeleteSubStrand(deleteConfirm.sIdx, deleteConfirm.subIdx)
                                }
                                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-red-200"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminCurriculumEditor;
