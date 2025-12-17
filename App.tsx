
import React from 'react';
import Header from './components/Header';
import BottomChat from './components/BottomChat';
import ChatOverlay from './components/ChatOverlay';
import SubjectView from './components/SubjectView';
import HomeworkList from './components/HomeworkList';
import HomeworkQuiz from './components/HomeworkQuiz';
import PodcastsView from './components/PodcastsView';
import BookShelfView from './components/BookShelfView';
import BookReader from './components/BookReader';
import LetsLearnList from './components/LetsLearnList';
import LetsLearnContent from './components/LetsLearnContent';
import BrainTeaseView from './components/BrainTeaseView';
import TakeQuizView from './components/TakeQuizView';
import QuizMeView from './components/QuizMeView';
import GameZoneView from './components/GameZoneView';
import ProfileModal from './components/ProfileModal';
import AdminPortalView from './components/AdminPortalView';
import TeachersPortalView from './components/TeachersPortalView';
import QuackGame from './components/QuackGame';
import StudentDashboard from './components/student/StudentDashboard';
import { useAppLogic } from './hooks/useAppLogic';

const App: React.FC = () => {
  const { state, actions } = useAppLogic();

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-20">
      {/* Global Header (shown on most student views) */}
      {['dashboard', 'subject', 'bookshelf_view', 'podcasts_view', 'game_zone'].includes(state.currentView) && (
          <Header 
            currentGrade={state.currentGrade} 
            onGradeChange={actions.setCurrentGrade} 
            onOpenProfile={() => actions.setProfileOpen(true)}
            userAvatar={state.userProfile.avatar}
          />
      )}

      {/* Main View Router */}
      {state.currentView === 'dashboard' && (
        <StudentDashboard 
            onActionClick={actions.handleQuickAction}
            homeworkBadgeCount={state.assignments.filter(a => a.status === 'pending').length}
            onSelectSubject={actions.handleSubjectSelect}
            onOpenGameZone={actions.handleOpenGameZone}
        />
      )}

      {state.currentView === 'subject' && state.selectedSubject && (
        <SubjectView 
            subject={state.selectedSubject}
            strands={state.selectedSubjectStrands}
            currentStrandIndex={state.activeStrandIndex}
            onStrandChange={actions.setActiveStrandIndex}
            onBack={actions.handleSubjectBack}
            onStartLearning={actions.handleStartLearning}
            onStartBrainTease={() => {
                actions.setQuizSource('subject');
                actions.setCurrentView('brain_tease');
            }}
            onTakeQuiz={() => {
                 actions.setCurrentView('quiz_me_config'); 
            }}
            isBrainTeaseComplete={state.brainTeaseCompleted}
        />
      )}

      {state.currentView === 'homework_list' && (
        <HomeworkList 
            assignments={state.assignments} 
            onBack={() => actions.setCurrentView('dashboard')} 
            onStartAssignment={actions.handleStartAssignment}
        />
      )}

      {state.currentView === 'homework_quiz' && state.selectedAssignment && (
        <HomeworkQuiz 
            assignment={state.selectedAssignment} 
            onClose={() => actions.setCurrentView('homework_list')} 
            onSubmit={actions.handleAssignmentSubmit}
        />
      )}

      {state.currentView === 'podcasts_view' && (
        <PodcastsView onBack={() => actions.setCurrentView('dashboard')} />
      )}

      {state.currentView === 'bookshelf_view' && (
        <BookShelfView 
            onBack={() => actions.setCurrentView('dashboard')}
            onOpenBook={actions.handleOpenBook}
            user={state.userProfile}
            readingProgress={state.readingProgress}
            previewBookId={state.previewBookId}
            onClearPreviewBookId={() => actions.setPreviewBookId(null)}
            isSpotlightMode={state.isSpotlightMode}
            onToggleSpotlight={() => actions.setIsSpotlightMode(!state.isSpotlightMode)}
            downloadedBooks={state.downloadedBooks}
            onToggleDownload={actions.handleToggleDownload}
        />
      )}

      {state.currentView === 'reading_mode' && state.selectedBook && (
        <BookReader 
            book={state.selectedBook}
            onClose={() => actions.setCurrentView('bookshelf_view')}
            initialPage={state.initialPage}
            onUpdateProgress={actions.handleUpdateBookProgress}
            isSpotlightMode={state.isSpotlightMode}
            isMuted={state.isMuted}
            onToggleMute={() => actions.setIsMuted(!state.isMuted)}
        />
      )}

      {state.currentView === 'lets_learn_list' && (
        <LetsLearnList 
            strands={state.selectedSubjectStrands}
            onBack={() => actions.setCurrentView('subject')}
            onSelectSubStrand={actions.handleSelectSubStrand}
            subjectName={state.selectedSubject?.name || 'Subject'}
            gradeLevel={state.currentGrade}
        />
      )}

      {state.currentView === 'lets_learn_content' && state.selectedSubStrand && (
        <LetsLearnContent 
            subStrand={state.selectedSubStrand}
            onClose={() => actions.setCurrentView('lets_learn_list')}
            onComplete={actions.handleCompleteSubStrand}
        />
      )}

      {state.currentView === 'brain_tease' && (
        <BrainTeaseView 
            onClose={() => {
                if (state.quizSource === 'quiz_me') actions.setCurrentView('quiz_me_config');
                else actions.setCurrentView('subject');
            }}
            onComplete={() => {
                if (state.quizSource === 'quiz_me') {
                    actions.setCurrentView('quiz_me_config');
                } else {
                    actions.setBrainTeaseCompleted(true);
                    actions.setCurrentView('subject');
                }
            }}
            cards={state.generatedFlashcards}
            subjectName={state.selectedSubject?.name}
        />
      )}

      {state.currentView === 'take_quiz' && (
          <TakeQuizView 
            onClose={() => {
                if (state.quizSource === 'quiz_me') actions.setCurrentView('quiz_me_config');
                else actions.setCurrentView('subject');
            }}
            subjectName={state.selectedSubject?.name || 'General'}
            questions={state.generatedQuizQuestions}
          />
      )}

      {state.currentView === 'quiz_me_config' && (
          <QuizMeView 
            onBack={() => actions.setCurrentView('dashboard')}
            onGenerate={actions.handleQuizMeGenerate}
          />
      )}

      {state.currentView === 'game_zone' && (
          <GameZoneView 
            onBack={() => actions.setCurrentView('dashboard')}
            onPlayGame={actions.handlePlayGame}
            totalPoints={state.userProfile.points || 0}
          />
      )}

      {state.currentView === 'quack_game' && (
          <QuackGame 
            onBack={() => actions.setCurrentView('game_zone')} 
            onAddPoints={actions.handleAddPoints}
          />
      )}

      {state.currentView === 'admin_portal' && (
          <AdminPortalView 
            onBack={() => actions.setCurrentView('dashboard')}
            curriculumData={state.curriculumData}
            onUpdateCurriculum={actions.handleUpdateCurriculum}
            selectedGrade={state.adminSelectedGrade}
            onSelectGrade={actions.setAdminSelectedGrade}
            schoolsList={state.schoolsList}
            onUpdateSchools={actions.setSchoolsList}
          />
      )}
      
      {state.currentView === 'teachers_portal' && (
          <TeachersPortalView 
            onBack={() => actions.setCurrentView('dashboard')}
            onSendAssignment={actions.handleSendAssignment}
          />
      )}

      {/* Global Overlays */}
      <ProfileModal 
        isOpen={state.profileOpen} 
        onClose={() => actions.setProfileOpen(false)}
        onOpenAdmin={actions.handleOpenAdmin}
        onOpenTeacher={actions.handleOpenTeacher}
        user={state.userProfile}
        onSave={(updatedUser) => {
            actions.setUserProfile(updatedUser);
            if (updatedUser.grade && updatedUser.grade !== state.currentGrade) {
                actions.setCurrentGrade(updatedUser.grade);
            }
        }}
        schools={state.schoolsList}
      />

      <ChatOverlay 
        isOpen={state.chatOpen} 
        onClose={() => { 
            actions.setChatOpen(false); 
            actions.setStartLiveAudio(false); 
            actions.setMessages([]);
        }}
        messages={state.messages}
        isLoading={state.isLoading}
        onSendMessage={actions.handleSendMessage}
        startLiveAudio={state.startLiveAudio}
      />

      {/* Global Bottom Bar (Only on Dashboard) */}
      {state.currentView === 'dashboard' && (
        <BottomChat 
            onSendMessage={actions.handleSendMessage} 
            isLoading={state.isLoading} 
            onOpen={() => actions.setChatOpen(true)}
            onOpenLive={actions.handleOpenLive}
        />
      )}

      {/* Coming Soon Toast */}
      {state.showComingSoon && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
            <div className="bg-black/80 text-white px-6 py-3 rounded-full shadow-xl animate-bounce">
                🚀 Coming Soon!
            </div>
        </div>
      )}
    </div>
  );
};

export default App;
