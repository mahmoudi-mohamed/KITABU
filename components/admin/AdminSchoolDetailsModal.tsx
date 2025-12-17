
import React, { useState, useEffect } from 'react';
import { X, Building2, MapPin, Users, Phone, Mail, Plus, Trash2 } from 'lucide-react';
import { SchoolData } from '../../types';

interface AdminSchoolDetailsModalProps {
    school: SchoolData;
    onClose: () => void;
    onSave: (school: SchoolData) => void;
    onDelete: (schoolId: string) => void;
}

const AdminSchoolDetailsModal: React.FC<AdminSchoolDetailsModalProps> = ({ school, onClose, onSave, onDelete }) => {
    const [modalTab, setModalTab] = useState<'details' | 'students'>('details');
    const [editingSchoolData, setEditingSchoolData] = useState<SchoolData>(school);

    useEffect(() => {
        setEditingSchoolData(school);
    }, [school]);

    const handleSave = () => {
        onSave(editingSchoolData);
        onClose();
    };

    return (
        <div className="absolute inset-0 z-[80] bg-white flex flex-col animate-in slide-in-from-right duration-300">
            {/* Modal Header */}
            <div className="bg-blue-600 text-white px-6 pt-6 pb-20 relative shrink-0">
                <button 
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors backdrop-blur-sm"
                >
                    <X className="w-5 h-5 text-white" />
                </button>
                
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                    <Building2 className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold mb-1">{editingSchoolData.name}</h2>
                <p className="text-blue-100 text-sm flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {editingSchoolData.location}
                </p>
            </div>

            {/* Tabs & Content Container */}
            <div className="flex-1 bg-[#f9fafb] relative -mt-6 rounded-t-3xl overflow-hidden flex flex-col">
                <div className="px-6 pt-6 pb-2 bg-white border-b border-gray-100">
                    <div className="flex p-1 bg-gray-100 rounded-xl">
                        <button
                            onClick={() => setModalTab('details')}
                            className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${modalTab === 'details' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            School Details
                        </button>
                        <button
                            onClick={() => setModalTab('students')}
                            className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${modalTab === 'students' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Student Count
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 no-scrollbar">
                    {modalTab === 'details' ? (
                        <div className="space-y-5 animate-in fade-in">
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wide ml-1 mb-1.5 block">School Name</label>
                                <div className="relative">
                                    <input
                                        value={editingSchoolData.name}
                                        onChange={(e) => setEditingSchoolData({...editingSchoolData, name: e.target.value})}
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 pl-11 text-gray-900 font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                                    />
                                    <Building2 className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wide ml-1 mb-1.5 block">Location</label>
                                <div className="relative">
                                    <input
                                        value={editingSchoolData.location}
                                        onChange={(e) => setEditingSchoolData({...editingSchoolData, location: e.target.value})}
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 pl-11 text-gray-900 font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                                    />
                                    <MapPin className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wide ml-1 mb-1.5 block">Principal</label>
                                <div className="relative">
                                    <input
                                        value={editingSchoolData.principal || ''}
                                        onChange={(e) => setEditingSchoolData({...editingSchoolData, principal: e.target.value})}
                                        placeholder="Full Name"
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 pl-11 text-gray-900 font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                                    />
                                    <Users className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wide ml-1 mb-1.5 block">Phone</label>
                                <div className="relative">
                                    <input
                                        value={editingSchoolData.phone || ''}
                                        onChange={(e) => setEditingSchoolData({...editingSchoolData, phone: e.target.value})}
                                        placeholder="+254..."
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 pl-11 text-gray-900 font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                                    />
                                    <Phone className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wide ml-1 mb-1.5 block">Email</label>
                                <div className="relative">
                                    <input
                                        value={editingSchoolData.email || ''}
                                        onChange={(e) => setEditingSchoolData({...editingSchoolData, email: e.target.value})}
                                        placeholder="school@email.com"
                                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 pl-11 text-gray-900 font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                                    />
                                    <Mail className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in fade-in space-y-6">
                            <div className="bg-blue-50 rounded-2xl p-6 flex justify-between items-center border border-blue-100 shadow-sm">
                                <span className="text-xs font-bold text-blue-700 uppercase tracking-widest">Total Students</span>
                                <span className="text-3xl font-black text-blue-900">{editingSchoolData.totalStudents}</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {Object.entries(editingSchoolData.gradeCounts).map(([grade, count]) => (
                                    <div key={grade} className="bg-slate-900 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden group hover:scale-[1.02] transition-transform">
                                        <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 rounded-full -mr-8 -mt-8"></div>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{grade}</p>
                                        <h3 className="text-2xl font-black">{count}</h3>
                                    </div>
                                ))}
                                <button className="border-2 border-dashed border-gray-300 rounded-2xl p-5 flex flex-col items-center justify-center text-gray-400 hover:border-gray-400 hover:text-gray-500 transition-colors gap-2 min-h-[100px]">
                                    <Plus className="w-6 h-6" />
                                    <span className="text-xs font-bold uppercase">Add Grade</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-6 bg-white border-t border-gray-100 flex gap-4 shrink-0">
                    <button 
                        onClick={() => onDelete(editingSchoolData.id)}
                        className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 hover:bg-red-100 hover:text-red-600 transition-colors shadow-sm"
                    >
                        <Trash2 className="w-6 h-6" />
                    </button>
                    <button 
                        onClick={handleSave}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-2xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminSchoolDetailsModal;
