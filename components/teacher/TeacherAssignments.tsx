
import React, { useState } from 'react';
import { ChevronDown, Filter, Clock, GraduationCap } from 'lucide-react';
import { SubmittedAssignment } from '../../types';

interface TeacherAssignmentsProps {
    assignments: SubmittedAssignment[];
    onSelectAssignment: (assignment: SubmittedAssignment) => void;
}

const TeacherAssignments: React.FC<TeacherAssignmentsProps> = ({ assignments, onSelectAssignment }) => {
    const [subjectFilter, setSubjectFilter] = useState("All");
    const [assignmentSortBy, setAssignmentSortBy] = useState<'date' | 'subject'>('date');

    const filteredAssignments = assignments
        .filter(a => subjectFilter === "All" || a.subject === subjectFilter)
        .sort((a, b) => {
            if (assignmentSortBy === 'date') return new Date(b.dateSent).getTime() - new Date(a.dateSent).getTime();
            if (assignmentSortBy === 'subject') return a.subject.localeCompare(b.subject);
            return 0;
        });

    return (
        <div className="space-y-4 animate-in fade-in">
            {/* Filter Bar */}
            <div className="flex flex-col gap-3 mb-2">
                <div className="flex gap-2 items-center">
                    {/* Subject Filter */}
                    <div className="relative shrink-0">
                        <select 
                            value={subjectFilter} 
                            onChange={(e) => setSubjectFilter(e.target.value)}
                            className="appearance-none bg-white border border-gray-300 text-gray-900 text-xs font-bold py-2 pl-3 pr-8 rounded-full shadow-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-shadow"
                        >
                            <option value="All">All Subjects</option>
                            <option value="Mathematics">Mathematics</option>
                            <option value="English">English</option>
                            <option value="Science">Science</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
                    </div>

                    {/* Sort Control */}
                    <button 
                        onClick={() => setAssignmentSortBy(assignmentSortBy === 'date' ? 'subject' : 'date')}
                        className="flex items-center gap-1 bg-white border border-gray-300 text-gray-700 text-xs font-bold py-2 px-3 rounded-full shadow-sm whitespace-nowrap active:bg-gray-100 hover:bg-gray-50"
                    >
                        {assignmentSortBy === 'date' ? <Clock className="w-3 h-3" /> : <Filter className="w-3 h-3" />}
                        <span>{assignmentSortBy === 'date' ? 'Recent' : 'Subject'}</span>
                    </button>
                </div>
            </div>

            {/* Assignments List */}
            <div className="space-y-3">
                {filteredAssignments.length > 0 ? filteredAssignments.map((assignment) => {
                        const completionRate = Math.round((assignment.submittedCount / assignment.totalStudents) * 100);
                        return (
                        <button
                            key={assignment.id}
                            onClick={() => onSelectAssignment(assignment)}
                            className="w-full bg-white rounded-2xl p-4 shadow-sm border border-gray-200 text-left hover:border-blue-300 transition-all active:scale-[0.99] group"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider
                                    ${assignment.subject === 'Mathematics' ? 'bg-blue-100 text-blue-800' : 
                                        assignment.subject === 'Science' ? 'bg-green-100 text-green-800' : 
                                        'bg-orange-100 text-orange-800'}
                                `}>
                                    {assignment.subject}
                                </span>
                                <span className="text-xs text-gray-500 font-semibold">{assignment.dateSent}</span>
                            </div>
                            
                            <h3 className="text-base font-bold text-gray-900 mb-1 leading-tight group-hover:text-blue-700 transition-colors">
                                {assignment.title}
                            </h3>
                            
                            <div className="flex items-center gap-4 text-xs text-gray-600 font-medium mt-3">
                                <div className="flex items-center gap-1.5">
                                    <GraduationCap className="w-3.5 h-3.5 text-gray-500" />
                                    <span>{assignment.gradeLevel}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-gray-500" />
                                    <span>Due: {assignment.dueDate}</span>
                                </div>
                            </div>

                            <div className="mt-4">
                                <div className="flex justify-between text-xs font-bold mb-1.5">
                                    <span className="text-gray-500 uppercase tracking-wide">Submissions</span>
                                    <span className="text-gray-800">{assignment.submittedCount}/{assignment.totalStudents}</span>
                                </div>
                                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full rounded-full ${completionRate === 100 ? 'bg-green-600' : 'bg-blue-600'}`} 
                                        style={{ width: `${completionRate}%` }}
                                    ></div>
                                </div>
                            </div>
                        </button>
                        );
                }) : (
                    <div className="p-8 text-center text-gray-400 text-sm">No assignments found.</div>
                )}
            </div>
        </div>
    );
};

export default TeacherAssignments;
