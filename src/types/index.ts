export interface Workspace {
  id: string;
  name: string;
  createdAt: Date;
  documentsCount: number;
  color: string;
}

export interface Document {
  id: string;
  name: string;
  content: string;
  uploadedAt: Date;
  size: number;
}

export interface Question {
  id: string;
  type: 'important-topics' | 'long-answer' | 'short-answer' | 'mcq' | 'pyq-analysis';
  question: string;
  answer?: string;
  options?: string[];
  correctAnswer?: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface WorkspaceData {
  documents: Document[];
  questions: Question[];
  currentDocument?: Document;
  chatMessages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  documentContext?: string;
}