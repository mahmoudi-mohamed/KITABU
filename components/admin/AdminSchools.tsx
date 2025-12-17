
import React, { useState } from 'react';
import { School, Plus, Building2, MapPin, ChevronDown, Check, X, AlertTriangle, Trash2 } from 'lucide-react';
import { SchoolData } from '../../types';
import AdminSchoolDetailsModal from './AdminSchoolDetailsModal';

interface AdminSchoolsProps {
    schoolsList: SchoolData[];
    onUpdateSchools: (schools: SchoolData[]) => void;
}

const availableGrades = ['Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Form 1', 'Form 2', 'Form 3', 'Form 4'];

const AdminSchools: React.FC<AdminSchoolsProps> = ({ schoolsList, onUpdateSchools }) => {
    const [schoolSort, setSchoolSort] = useState('All Grades (Sort)');
    const [isSchoolSortOpen, setIsSchoolSortOpen] = useState(false);
    const [selectedSchool, setSelectedSchool] = useState<SchoolData | null>(null);
    const [isAddingSchool, setIsAddingSchool] = useState(false);
    const [newSchoolData, setNewSchoolData] = useState<{name: string, location: string, principal: string, phone: string, email: string}>({ name: '', location: '', principal: '', phone: '', email: '' });
    const [selectedNewGrades, setSelectedNewGrades] = useState<Set<string>>(new Set(['Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8']));
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

    // --- Actions ---
    const handleRegisterSchool = () => {
        if (!newSchoolData.name.trim() || !newSchoolData.location.trim()) {
            alert("Please fill in at least the School Name and Location.");
            return;
        }

        const gradeCounts: Record<string, number> = {};
        selectedNewGrades.forEach(grade => {
            gradeCounts[grade] = 0;
        });

        const newSchool: SchoolData = {
            id: Date.now().toString(),
            name: newSchoolData.name,
            location: newSchoolData.location,
            principal: newSchoolData.principal,
            phone: newSchoolData.phone,
            email: newSchoolData.email,
            totalStudents: 0,
            gradeCounts: gradeCounts
        };

        onUpdateSchools([...schoolsList, newSchool]);
        setIsAddingSchool(false);
        setNewSchoolData({ name: '', location: '', principal: '', phone: '', email: '' });
        setSelectedNewGrades(new Set(['Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8']));
    };

    const handleSaveSchool = (updatedSchool: SchoolData) => {
        const updatedList = schoolsList.map(s => s.id === updatedSchool.id ? updatedSchool : s);
        onUpdateSchools(updatedList);
        setSelectedSchool(null);
    };

    const handleDeleteSchool = () => {
        if (deleteConfirmId) {
            onUpdateSchools(schoolsList.filter(s => s.id !== deleteConfirmId));
            setDeleteConfirmId(null);
            setSelectedSchool(null);
        }
    };

    const toggleNewSchoolGrade = (grade: string) => {
        setSelectedNewGrades(prev => {
            const newSet = new Set(prev);
            if (newSet.has(grade)) newSet.delete(grade);
            else newSet.add(grade);
            return newSet;
        });
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-extrabold text-slate-900">Schools</h2>
                    <p className="text-gray-500 text-sm">Manage partner schools.</p>
                </div>
                {/* School Sort Dropdown */}
                <div className="relative z-30">
                    <button
                        onClick={() => setIsSchoolSortOpen(!isSchoolSortOpen)}
                        className="bg-white border border-gray-200 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 flex items-center gap-1 shadow-sm hover:bg-gray-50 active:bg-gray-100 transition-colors"
                    >
                        {schoolSort} <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${isSchoolSortOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isSchoolSortOpen && (
                        <div className="absolute top-full right-0 mt-2 w-40 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                            {['All Grades (Sort)', 'Most Students', 'Least Students', 'A-Z'].map((opt) => (
                                <button
                                    key={opt}
                                    onClick={() => {
                                        setSchoolSort(opt);
                                        setIsSchoolSortOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-gray-50 transition-colors ${schoolSort === opt ? 'text-blue-600 bg-blue-50' : 'text-gray-600'}`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-500 rounded-2xl p-4 text-white shadow-lg shadow-blue-200 relative overflow-hidden">
                    <p className="text-blue-100 text-[10px] font-bold uppercase tracking-wider mb-1">Total Schools</p>
                    <h3 className="text-4xl font-black mb-3">{schoolsList.length}</h3>
                    <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-medium">Partnered</span>
                    <School className="absolute top-4 right-4 w-12 h-12 text-blue-300 opacity-30" />
                </div>
                <div className="bg-emerald-500 rounded-2xl p-4 text-white shadow-lg shadow-emerald-200 relative overflow-hidden">
                    <p className="text-emerald-100 text-[10px] font-bold uppercase tracking-wider mb-1">Most Active School</p>
                    <h3 className="text-lg font-bold mb-2 leading-tight">Savannah Academy</h3>
                    <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-medium">High Engagement</span>
                    <div className="absolute bottom-4 right-4 w-12 h-6 border-t-2 border-r-2 border-emerald-300 opacity-50 rounded-tr-xl"></div>
                </div>
            </div>

            <button 
                onClick={() => setIsAddingSchool(true)}
                className="w-full py-4 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 font-bold flex items-center justify-center gap-2 hover:border-gray-400 hover:text-gray-600 transition-colors"
            >
                <Plus className="w-5 h-5" />
                Register New School
            </button>

            <div className="space-y-3">
                {schoolsList.map((school) => (
                    <button 
                    key={school.id} 
                    onClick={() => setSelectedSchool(school)}
                    className="w-full bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:border-blue-200 transition-all active:scale-[0.99] group text-left"
                    >
                        <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                            <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{school.name}</h3>
                            <div className="flex items-center gap-1 text-gray-500 text-xs">
                                <MapPin className="w-3 h-3" /> {school.location}
                            </div>
                        </div>
                        </div>
                        <div className="text-right">
                        <h4 className="font-bold text-slate-900 text-lg">{school.totalStudents}</h4>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Students</p>
                        </div>
                    </button>
                ))}
            </div>

            {/* Modals */}
            {selectedSchool && (
                <AdminSchoolDetailsModal 
                    school={selectedSchool}
                    onClose={() => setSelectedSchool(null)}
                    onSave={handleSaveSchool}
                    onDelete={(id) => setDeleteConfirmId(id)}
                />
            )}

            {/* Register New School Modal */}
            {isAddingSchool && (
                <div className="absolute inset-0 z-[80] bg-white flex flex-col animate-in slide-in-from-bottom duration-300">
                        <div className="bg-slate-900 text-white px-6 py-6 pb-8 relative shrink-0">
                            <button 
                                onClick={() => setIsAddingSchool(false)}
                                className="absolute top-6 right-6 p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors backdrop-blur-sm"
                            >
                                <X className="w-5 h-5 text-white" />
                            </button>
                            
                            <h2 className="text-2xl font-bold mb-1">Register New School</h2>
                            <p className="text-slate-300 text-sm">Enter school details and grades offered.</p>
                        </div>

                        <div className="flex-1 overflow-y-auto bg-gray-50 -mt-6 rounded-t-3xl p-6 space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wide ml-1 mb-1.5 block">School Name</label>
                                    <input
                                        value={newSchoolData.name}
                                        onChange={(e) => setNewSchoolData({...newSchoolData, name: e.target.value})}
                                        placeholder="e.g. Nairobi Academy"
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wide ml-1 mb-1.5 block">Location</label>
                                    <div className="relative">
                                        <input
                                            value={newSchoolData.location}
                                            onChange={(e) => setNewSchoolData({...newSchoolData, location: e.target.value})}
                                            placeholder="City, County"
                                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 pl-11 text-gray-900 font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                                        />
                                        <MapPin className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wide ml-1 mb-1.5 block">Principal</label>
                                    <input
                                        value={newSchoolData.principal}
                                        onChange={(e) => setNewSchoolData({...newSchoolData, principal: e.target.value})}
                                        placeholder="Full Name"
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wide ml-1 mb-1.5 block">Phone</label>
                                        <input
                                            value={newSchoolData.phone}
                                            onChange={(e) => setNewSchoolData({...newSchoolData, phone: e.target.value})}
                                            placeholder="+254..."
                                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wide ml-1 mb-1.5 block">Email</label>
                                        <input
                                            value={newSchoolData.email}
                                            onChange={(e) => setNewSchoolData({...newSchoolData, email: e.target.value})}
                                            placeholder="school@email.com"
                                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wide ml-1 mb-3 block">Offered Grades</label>
                                <div className="grid grid-cols-2 gap-3">
                                    {availableGrades.map(grade => {
                                        const isSelected = selectedNewGrades.has(grade);
                                        return (
                                            <button
                                                key={grade}
                                                onClick={() => toggleNewSchoolGrade(grade)}
                                                className={`
                                                    p-3 rounded-xl border text-sm font-bold flex items-center justify-between transition-all
                                                    ${isSelected 
                                                        ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-sm' 
                                                        : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                                                    }
                                                `}
                                            >
                                                {grade}
                                                {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 bg-white border-t border-gray-100 flex gap-4 shrink-0">
                            <button 
                                onClick={() => setIsAddingSchool(false)}
                                className="flex-1 py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-2xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleRegisterSchool}
                                className="flex-[2] bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl shadow-lg transition-all active:scale-[0.98]"
                            >
                                Register School
                            </button>
                        </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirmId && (
                <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600 mx-auto">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-center text-gray-900 mb-2">Delete School?</h3>
                        <p className="text-sm text-center text-gray-500 mb-6 leading-relaxed">
                            Are you sure you want to delete this school? This action cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setDeleteConfirmId(null)}
                                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleDeleteSchool}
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

export default AdminSchools;
