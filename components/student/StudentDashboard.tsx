
import React from 'react';
import PromoBanner from '../PromoBanner';
import QuickAccessGrid from '../QuickAccessGrid';
import SubjectGrid from '../SubjectGrid';
import { Subject } from '../../types';

interface StudentDashboardProps {
    onActionClick: (actionId: string) => void;
    homeworkBadgeCount: number;
    onSelectSubject: (subject: Subject) => void;
    onOpenGameZone: () => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ 
    onActionClick, 
    homeworkBadgeCount, 
    onSelectSubject, 
    onOpenGameZone 
}) => {
    return (
        <div className="flex flex-col h-[calc(100vh-65px)] overflow-hidden">
            {/* Promo Banner - Shrinkable area at top */}
            <div className="flex-shrink min-h-0 relative overflow-hidden flex items-end justify-center">
                 <div className="w-full">
                    <PromoBanner />
                 </div>
            </div>
            
            {/* Main Interactive Content - Fixed size / priority */}
            <div className="flex-shrink-0 bg-gray-50 pb-24">
                <QuickAccessGrid 
                    onActionClick={onActionClick} 
                    homeworkBadgeCount={homeworkBadgeCount}
                />
                <SubjectGrid onSelectSubject={onSelectSubject} onOpenGameZone={onOpenGameZone} />
            </div>
        </div>
    );
};

export default StudentDashboard;
