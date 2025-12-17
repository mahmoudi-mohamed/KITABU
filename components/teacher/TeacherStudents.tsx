
import React, { useState } from 'react';
import { ChevronRight, ChevronDown, SortAsc, TrendingUp } from 'lucide-react';
import { StudentPerformance } from '../../types';

interface TeacherStudentsProps {
    students: StudentPerformance[];
    onSelectStudent: (student: StudentPerformance) => void;
}

const TeacherStudents: React.FC<TeacherStudentsProps> = ({ students, onSelectStudent }) => {
    const [gradeFilter, setGradeFilter] = useState("All");
    const [sortBy, setSortBy] = useState<'name' | 'score'>('name');

    const filteredStudents = students
        .filter(s => gradeFilter === "All" || s.grade === gradeFilter)
        .sort((a, b) => {
            if (sortBy === 'name') return a.name.localeCompare(b.name);
            if (sortBy === 'score') return b.assessmentScore - a.assessmentScore;
            return 0;
        });

    const averageScore = Math.round(students.reduce((acc, curr) => acc + curr.assessmentScore, 0) / students.length) || 0;

    return (
        <div className="space-y-4 animate-in fade-in">
            {/* Filter Bar */}
            <div className="flex flex-col gap-3 mb-2">
                <div className="flex gap-2 items-center">
                    {/* Grade Filter */}
                    <div className="relative shrink-0">
                        <select 
                            value={gradeFilter} 
                            onChange={(e) => setGradeFilter(e.target.value)}
                            className="appearance-none bg-white border border-gray-300 text-gray-900 text-xs font-bold py-2 pl-3 pr-8 rounded-full shadow-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-shadow"
                        >
                            <option value="All">All Grades</option>
                            <option value="Grade 6">Grade 6</option>
                            <option value="Grade 7">Grade 7</option>
                            <option value="Grade 8">Grade 8</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
                    </div>

                    {/* Sort Control */}
                    <button 
                        onClick={() => setSortBy(sortBy === 'name' ? 'score' : 'name')}
                        className="flex items-center gap-1 bg-white border border-gray-300 text-gray-700 text-xs font-bold py-2 px-3 rounded-full shadow-sm whitespace-nowrap active:bg-gray-100 hover:bg-gray-50"
                    >
                        {sortBy === 'name' ? <SortAsc className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                        <span>{sortBy === 'name' ? 'Name' : 'Score'}</span>
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 gap-3 mb-2">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 flex flex-col justify-between h-24">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Class Average</span>
                    <div>
                        <span className="text-3xl font-extrabold text-gray-900">{averageScore}%</span>
                        <span className="text-xs text-green-600 font-bold ml-1">↑ 2%</span>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 flex flex-col justify-between h-24">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Active Students</span>
                    <div>
                        <span className="text-3xl font-extrabold text-gray-900">{filteredStudents.length}</span>
                        <span className="text-xs text-gray-500 font-bold ml-1">Total</span>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wide">Student List</h3>
                    <span className="text-[10px] text-gray-500 font-semibold">Sorted by {sortBy}</span>
                </div>
                <div className="divide-y divide-gray-100">
                    {filteredStudents.length > 0 ? filteredStudents.map(student => (
                        <button 
                            key={student.id}
                            onClick={() => onSelectStudent(student)}
                            className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors active:bg-gray-100 group"
                        >
                            <div className="flex items-center gap-3">
                                <img src={student.avatar} className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200" alt={student.name} />
                                <div className="text-left">
                                    <div className="font-bold text-gray-900 text-sm">{student.name}</div>
                                    <div className="text-xs text-gray-600 font-medium">{student.grade}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <div className={`text-sm font-extrabold ${student.assessmentScore >= 80 ? 'text-green-700' : student.assessmentScore >= 60 ? 'text-orange-600' : 'text-red-600'}`}>
                                        {student.assessmentScore}%
                                    </div>
                                    <div className="text-[10px] text-gray-500 font-bold uppercase">Avg</div>
                                </div>
                                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600" />
                            </div>
                        </button>
                    )) : (
                        <div className="p-8 text-center text-gray-400 text-sm">No students found.</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TeacherStudents;
