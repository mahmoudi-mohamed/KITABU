
# KITABU AI - Application Feature Snapshot

**Version:** 1.0.0
**Date:** Current
**Tech Stack:** React, TypeScript, Tailwind CSS, Google Gemini API (`@google/genai`)

This document serves as a comprehensive reference of all features currently implemented in the KITABU AI application. It is intended for developers to understand the architecture, feature set, and component connections for maintenance and scaling.

---

## 1. Student Dashboard

The primary interface for the end-user (Student). Orchestrated by `StudentDashboard.tsx` and state managed via `useAppLogic.ts`.

### Core Features

*   **Global Header (`Header.tsx`)**
    *   **Grade Selector**: Dropdown to switch the global `currentGrade` state. Affects curriculum data and assignment generation context.
    *   **Profile Access**: Opens `ProfileModal`.
    *   **Notifications**: Visual bell icon (UI simulation).

*   **Promo Banner (`PromoBanner.tsx`)**
    *   Visual engagement component.
    *   **WhatsApp Integration**: Direct link to a specific WhatsApp number for human tutoring support.

*   **Quick Access Grid (`QuickAccessGrid.tsx`)**
    *   Navigation shortcuts to: Dashboard, Book Shelf, Podcasts, QuizMe, and Homework.
    *   **Badge System**: Displays count of pending assignments on the Homework icon.

*   **Subject Grid (`SubjectGrid.tsx`)**
    *   Dynamic grid of subjects (Science, English, Math, Kiswahili, Social Studies).
    *   **Navigation**: Clicking a subject opens `SubjectView`.
    *   **Game Zone Entry**: Dedicated card to enter the `GameZoneView`.

*   **AI Tutor & Chat**
    *   **Chat Overlay (`ChatOverlay.tsx`)**: Full-screen chat interface.
        *   **Text Chat**: Uses `gemini-2.5-flash` via `askHomeworkHelper` service. Includes system instructions for "Socratic" tutoring (guiding via questions).
        *   **Live Audio (`LiveAudioOrb.tsx`)**: Real-time voice interaction using Gemini Multimodal Live API. Visualizes audio volume via a glowing orb.
    *   **Bottom Chat Bar (`BottomChat.tsx`)**: Persistent input field on the dashboard to quickly trigger the Chat Overlay.

### Learning Modules

*   **Subject View (`SubjectView.tsx`)**
    *   **Strand Navigation**: Carousel to navigate through specific curriculum strands (topics) loaded from `curriculumData`.
    *   **Module Entry Points**:
        *   **Brain Tease**: Opens `BrainTeaseView`.
        *   **Let's Learn**: Opens `LetsLearnList`.
        *   **Take Quiz**: Opens `quiz_me_config` or specific subject quiz.

*   **Let's Learn (`LetsLearnList.tsx`, `LetsLearnContent.tsx`)**
    *   **Curriculum Tree**: Displays Strands -> Sub-strands -> Content.
    *   **Locking Mechanism**: Sequential progression logic (topics unlock as previous ones are completed).
    *   **Content Viewer**: Renders HTML content for lessons.

*   **Homework System (`HomeworkList.tsx`, `HomeworkQuiz.tsx`)**
    *   **Assignment List**: Filterable list (All/Pending/Completed) of homework.
    *   **Interactive Quiz Interface**:
        *   Supports MCQ, True/False, Short Answer, Essay.
        *   **Anti-Rush Logic**: Warns user if they try to skip a question too fast (<5s).
        *   **Voice Input**: Uses `MediaRecorder` API and `gemini-2.5-flash` to transcribe audio answers.
        *   **AI Explanation**: "Ask AI" button triggers `askHomeworkHelper` in explanation mode to explain specific questions.
        *   **Scoring**: Confetti animation (`Confetti` component) and score breakdown upon completion.

*   **Bookshelf (`BookShelfView.tsx`, `BookReader.tsx`)**
    *   **Library Grid**: Displays book covers with dynamic CSS spines.
    *   **Spotlight Mode**: Toggleable dark mode/flashlight effect for immersive reading.
    *   **Offline Mode**: Simulates downloading books (visual badge).
    *   **Reader**: Text rendering with adjustable font size and themes (Light, Sepia, Dark).
    *   **TTS (Text-to-Speech)**: Uses browser `SpeechSynthesis` API to read pages aloud.

*   **Podcasts (`PodcastsView.tsx`)**
    *   Multimedia list (Audio/Video types).
    *   **Filtering**: Search bar, Tabs (Audio/Video), Sort (Date, Views).

*   **QuizMe (`QuizMeView.tsx`)**
    *   **Custom Generator**: Wizard to configure Subject, Strand, Topic, and Question Count.
    *   **AI Generation**: Calls `generateQuizData` (Gemini) to create unique quizzes or flashcards on the fly.
    *   **Formats**: Flashcards (`BrainTeaseView`), Standard Quiz (`TakeQuizView`), Live Audio (`LiveAudioOrb`).

*   **Game Zone (`GameZoneView.tsx`)**
    *   **Quack! Game (`QuackGame.tsx`)**:
        *   **Voice Control**: Uses `AudioContext` and `AnalyserNode` to detect microphone volume. Louder volume = Higher jump.
        *   **Canvas API**: Renders game loop, physics, and obstacles on a `<canvas>`.
        *   **Quiz Integration**: Upon collision, pauses game and presents a trivia question to revive the player.
        *   **Points**: Updates global user profile points.

---

## 2. Teachers Portal

Accessed via the `ProfileModal`. Designed for managing students and content. Orchestrated by `TeachersPortalView.tsx`.

### Core Features

*   **Dashboard Navigation**: Tab switcher between "Students" and "Assignments".

*   **Student Management (`TeacherStudents.tsx`)**
    *   **Roster**: List of students with performance metrics (Average Score).
    *   **Filtering/Sorting**: Filter by Grade, Sort by Name/Score.
    *   **Detailed View**: Opens `StudentDetailsModal` (reused component) for deep dives into specific student performance.

*   **Assignment Management (`TeacherAssignments.tsx`)**
    *   **History**: List of active and past assignments.
    *   **Stats**: Visual progress bars showing submission rates.
    *   **Drill-Down (`TeacherAssignmentDetail.tsx`)**:
        *   Shows aggregate stats (Highest, Lowest, Average scores).
        *   List of individual student submissions.
    *   **Submission Review (`TeacherSubmissionReview.tsx`)**:
        *   Detailed view of a specific student's answers.
        *   Marking indication (Correct/Incorrect).

*   **Assignment Wizard (`TeacherAssignmentWizard.tsx`)**
    *   **AI Content Generation**:
        *   Inputs: Grade, Subject, Strand, Sub-strand, Free-text topic.
        *   Process: Calls `generateAssignmentJson` (Gemini) to build a structured JSON assignment with mixed question types.
    *   **Editor**: Allows teacher to manually edit the AI-generated questions before publishing.
    *   **Publishing**: "Sends" assignment to the student app (updates global `assignments` state in `useAppLogic`).

---

## 3. Admin Portal

Accessed via the `ProfileModal`. Designed for high-level oversight and configuration. Orchestrated by `AdminPortalView.tsx`.

### Core Features

*   **Dashboard Stats (`AdminDashboard.tsx`)**
    *   **KPI Cards**: Total Users, Paid Users, Revenue.
    *   **Charts**: CSS-based SVG graph for User Growth.
    *   **Filtering**: Global grade and time-range dropdowns.

*   **User Management (`AdminUsers.tsx`)**
    *   **Global User List**: Searchable and filterable list of all students across schools.
    *   **Activity Tracking**: Highlights "Most Active User" and "Most Active Grade".

*   **School Management (`AdminSchools.tsx`)**
    *   **School Directory**: List of partner schools with student counts.
    *   **Registration**: Modal to register new schools with specific grade offerings.
    *   **Details & Edit (`AdminSchoolDetailsModal.tsx`)**:
        *   Edit school contact info/principal.
        *   View grade-wise student distribution.
        *   Delete school functionality.

*   **Curriculum Management (`AdminCurriculum.tsx`)**
    *   **Grade/Subject Selector**: Choose context to edit.
    *   **PDF Import**:
        *   Upload a CBC Curriculum Design PDF.
        *   **AI Extraction**: Uses `extractCurriculumFromPDF` (Gemini) to parse the PDF and generate `LearningStrand` objects automatically.
    *   **Curriculum Editor (`AdminCurriculumEditor.tsx`)**:
        *   CRUD operations for Strands and Sub-strands.
        *   Edit Learning Outcomes and Inquiry Questions.
        *   Persists data to `localStorage`.

---

## Global Shared Components

*   **`ProfileModal.tsx`**:
    *   User details (Avatar, Name, Grade).
    *   Role switching simulation (Student <-> Teacher <-> Admin).
    *   Persists user profile updates.

*   **`StudentDetailsModal.tsx`**:
    *   Reused in Teacher and Admin portals.
    *   Displays performance gauge (SVG), recent activity, and contact details.

*   **`geminiService.ts`**:
    *   **`askHomeworkHelper`**: Text generation.
    *   **`transcribeAudio`**: Audio-to-text.
    *   **`generateQuizData`**: JSON generation for quizzes/flashcards.
    *   **`generateAssignmentJson`**: JSON generation for homework.
    *   **`extractCurriculumFromPDF`**: Document processing.

*   **`types.ts`**:
    *   Contains all shared TypeScript interfaces (`ViewState`, `Assignment`, `SchoolData`, `LearningStrand`, etc.).
