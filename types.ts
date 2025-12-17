
import React from 'react';

export type ViewState = 'dashboard' | 'subject' | 'homework_list' | 'homework_quiz' | 'podcasts_view' | 'bookshelf_view' | 'reading_mode' | 'lets_learn_list' | 'lets_learn_content' | 'brain_tease' | 'take_quiz' | 'quiz_me_config' | 'game_zone' | 'quack_game' | 'admin_portal' | 'teachers_portal';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface Subject {
  id: string;
  name: string;
  colorFrom: string;
  colorTo: string;
  icon?: React.ReactNode;
  subtitle?: string;
}

export interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

export type QuestionType = 'MCQ' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'ESSAY';

export interface Question {
  id: number;
  type: QuestionType;
  text: string;
  options?: string[];
  correctAnswer?: string | boolean; // For auto-grading MCQ/TF
  explanation?: string; // Brief explanation of the answer
  userAnswer?: string; // Store user's answer for review
}

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  description: string;
  gradeLevel: string;
  dueDate: string;
  status: 'pending' | 'completed';
  questions: Question[];
  score?: number;
  submittedDate?: string;
}

export interface Podcast {
  id: string;
  title: string;
  subject: string;
  type: 'audio' | 'video';
  duration: string;
  views: string;
  date: string; // ISO date string for sorting
  author: string;
  thumbnail?: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  spineColor: string; // Tailwind class
  textColor: string;
  height: string; // h-32, h-36 etc
  spinePattern?: 'plain' | 'striped' | 'banded';
}

export interface UserProfile {
  name: string;
  role?: string;
  grade?: string;
  email?: string;
  gender: 'male' | 'female' | 'Not Specified';
  avatar?: string;
  school?: string;
  phone?: string;
  dateJoined?: string;
  lastSeen?: string;
  status?: string;
  points?: number;
}

// --- NEW LEARNING TYPES ---

export interface ContentPage {
  title: string;
  content: string; // HTML or Markdown string
}

export interface CurriculumItem {
  id: string;
  text: string;
}

export interface SubStrand {
  id: string;
  title: string;
  type: 'knowledge' | 'skill' | 'competence';
  description?: string;
  pages: ContentPage[];
  isLocked: boolean;
  isCompleted: boolean;
  // Admin Portal Extensions
  number?: string;
  outcomes?: CurriculumItem[];
  inquiryQuestions?: CurriculumItem[];
}

export interface LearningStrand {
  id: string;
  title: string;
  subTitle: string;
  subStrands: SubStrand[];
  // Admin Portal Extensions
  number?: string;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface QuizConfig {
  subject: string;
  strand: string;
  subStrand: string;
  questionCount: number;
  format: 'flashcards' | 'quiz' | 'audio';
}

export interface StudentPerformance {
  id: string;
  name: string;
  grade: string;
  assessmentScore: number;
  homeworkCompletion: number;
  lastActive: string;
  trend: 'Improving' | 'Stable' | 'Excellent';
  avatar?: string;
}

export interface SchoolData {
    id: string;
    name: string;
    location: string;
    totalStudents: number;
    email?: string;
    phone?: string;
    principal?: string;
    // Map grade to number of students
    gradeCounts: Record<string, number>;
}

// --- TEACHER PORTAL TYPES ---

export interface SubmittedAssignment extends Assignment {
  submittedCount: number;
  totalStudents: number;
  averageScore: number;
  dateSent: string;
}

export interface StudentSubmission {
  studentId: string;
  studentName: string;
  avatar: string;
  score: number;
  status: 'Completed' | 'Late' | 'Pending';
  answers: { questionId: number; question: string; answer: string; isCorrect: boolean }[];
}
