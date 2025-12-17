
import React, { useState, useEffect } from 'react';
import { X, User, ChevronRight, GraduationCap, Edit2, Camera } from 'lucide-react';
import { UserProfile, SchoolData } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAdmin: () => void;
  onOpenTeacher: () => void;
  user: UserProfile;
  onSave: (updatedUser: UserProfile) => void;
  schools: SchoolData[];
}

const AVATAR_OPTIONS = [
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Cookie",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Midnight",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Coco",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Abby",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Felix",
  "https://api.dicebear.com/7.x/adventurer/svg?seed=Oliver"
];

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, onOpenAdmin, onOpenTeacher, user, onSave, schools }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UserProfile>(user);

  useEffect(() => {
    if (isOpen) {
        setFormData(user);
        setIsEditing(false);
    }
  }, [isOpen, user]);

  const handleSave = () => {
    onSave(formData);
    setIsEditing(false);
  };

  const handleChange = (field: keyof UserProfile, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      ></div>

      {/* Modal Card */}
      <div className="relative w-full max-w-sm bg-white rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
        
        {/* Header Background */}
        <div className="h-32 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 relative shrink-0">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors z-20"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Buttons (Teachers & Admin) - Only show if not editing */}
        {!isEditing && (
            <>
                <button 
                    onClick={onOpenTeacher}
                    className="absolute top-[140px] left-4 flex items-center gap-1.5 bg-white border border-gray-100 text-gray-500 hover:text-blue-600 hover:border-blue-100 text-[10px] font-bold px-3 py-2 rounded-xl shadow-sm transition-all z-10 hover:shadow-md hover:-translate-y-0.5"
                >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Teachers Portal</span>
                </button>

                <button 
                    onClick={onOpenAdmin}
                    className="absolute top-[140px] right-4 flex items-center gap-1.5 bg-white border border-gray-100 text-gray-500 hover:text-purple-600 hover:border-purple-100 text-[10px] font-bold px-3 py-2 rounded-xl shadow-sm transition-all z-10 hover:shadow-md hover:-translate-y-0.5"
                >
                    <span>Admin</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                </button>
            </>
        )}

        {/* Avatar - overlapping header and body */}
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20">
            <div className="relative group">
                <div 
                    onClick={() => setIsEditing(true)}
                    className={`w-28 h-28 rounded-full border-[6px] border-white bg-white shadow-md overflow-hidden flex items-center justify-center cursor-pointer transition-transform ${isEditing ? 'scale-105 ring-4 ring-blue-100' : 'group-hover:scale-105'}`}
                >
                    {formData.avatar ? (
                        <img src={formData.avatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                            <User className="w-12 h-12 text-gray-400" />
                        </div>
                    )}
                </div>
                {/* Camera Icon Overlay when hovering or editing */}
                <div className={`absolute bottom-1 right-1 bg-blue-600 text-white p-2 rounded-full shadow-lg pointer-events-none transition-opacity ${isEditing ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                    <Camera className="w-4 h-4" />
                </div>
            </div>
        </div>

        {/* Body Content */}
        <div className="pt-16 px-8 flex flex-col items-center mt-4 flex-1 overflow-y-auto no-scrollbar relative">
            
            {/* Name & Role Header */}
            <div className="text-center mb-6 w-full">
                {isEditing ? (
                    <input 
                        type="text" 
                        value={formData.name} 
                        onChange={(e) => handleChange('name', e.target.value)}
                        className="w-full text-center text-xl font-bold text-gray-900 border-b-2 border-blue-100 focus:border-blue-500 outline-none py-1 bg-transparent transition-colors placeholder:text-gray-300"
                        placeholder="Your Name"
                        autoFocus
                    />
                ) : (
                    <h2 
                        onClick={() => setIsEditing(true)}
                        className="text-2xl font-bold text-gray-900 mb-1 cursor-pointer hover:text-blue-600 transition-colors"
                    >
                        {formData.name}
                    </h2>
                )}
                <p className="text-gray-500 text-sm">{formData.role || 'Student Account'}</p>
            </div>

            {/* Avatar Selection (Only visible in Edit Mode) */}
            {isEditing && (
                <div className="w-full mb-6 animate-in slide-in-from-top-2 fade-in">
                    <p className="text-xs font-bold text-gray-400 uppercase text-center mb-3">Choose Avatar</p>
                    <div className="flex justify-center gap-4 flex-wrap">
                        {AVATAR_OPTIONS.map((avatarUrl, index) => (
                            <button
                                key={index}
                                onClick={() => handleChange('avatar', avatarUrl)}
                                className={`
                                    w-12 h-12 rounded-full overflow-hidden border-2 transition-all relative
                                    ${formData.avatar === avatarUrl 
                                        ? 'border-blue-500 scale-110 ring-2 ring-blue-100 shadow-md' 
                                        : 'border-gray-200 opacity-60 hover:opacity-100 hover:scale-105'
                                    }
                                `}
                            >
                                <img src={avatarUrl} alt={`Avatar option ${index + 1}`} className="w-full h-full object-cover" />
                            </button>
                        ))}
                    </div>
                </div>
            )}
            
            {/* Details List / Form */}
            <div className="w-full space-y-5 pb-24">
                {[
                    { label: 'Grade', field: 'grade' as keyof UserProfile, type: 'select', options: ["Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Form 3", "Form 4"] },
                    { label: 'Gender', field: 'gender' as keyof UserProfile, type: 'select', options: ["Not Specified", "male", "female"] },
                    { label: 'School', field: 'school' as keyof UserProfile, type: 'select', options: schools.map(s => s.name) },
                    { label: 'Email', field: 'email' as keyof UserProfile, type: 'email' },
                    { label: 'Phone', field: 'phone' as keyof UserProfile, type: 'tel', placeholder: '+254...' }
                ].map((item, idx) => (
                    <div key={idx} className="w-full">
                        {isEditing ? (
                            <div className="animate-in fade-in slide-in-from-bottom-2" style={{ animationDelay: `${idx * 50}ms` }}>
                                <label className="text-xs font-bold text-gray-400 uppercase ml-1 mb-1.5 block">{item.label}</label>
                                {item.type === 'select' ? (
                                    <select 
                                        value={formData[item.field] as string}
                                        onChange={(e) => handleChange(item.field, e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    >
                                        <option value="" disabled>Select {item.label}</option>
                                        {item.options?.map(opt => (
                                            <option key={opt} value={opt}>{opt}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <input 
                                        type={item.type}
                                        value={formData[item.field] as string || ''} 
                                        onChange={(e) => handleChange(item.field, e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        placeholder={item.placeholder || ''}
                                    />
                                )}
                            </div>
                        ) : (
                            <div 
                                onClick={() => setIsEditing(true)}
                                className="group cursor-pointer"
                            >
                                <div className="flex items-center justify-between text-sm mb-2">
                                    <span className="text-gray-500 font-medium group-hover:text-blue-500 transition-colors">{item.label}</span>
                                    <span className="text-gray-900 font-bold truncate max-w-[200px] capitalize">
                                        {formData[item.field] || 'N/A'}
                                    </span>
                                </div>
                                <div className="w-full h-px bg-gray-50 group-hover:bg-blue-100 transition-colors"></div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

        </div>

        {/* Sticky Footer Button */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-50">
            {isEditing ? (
                 <button 
                    onClick={handleSave}
                    className="w-full py-3.5 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 active:scale-[0.98] animate-in slide-in-from-bottom-5 fade-in"
                >
                    Save Changes
                </button>
            ) : (
                <button 
                    className="w-full py-3.5 bg-red-50 text-red-500 font-bold rounded-2xl hover:bg-red-100 transition-colors active:scale-[0.98]"
                >
                    Sign Out
                </button>
            )}
        </div>

      </div>
    </div>
  );
};

export default ProfileModal;
