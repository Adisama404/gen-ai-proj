import React, { useState } from 'react';
import { Brain, FileQuestion, MessageSquare, List, BarChart3, Sparkles } from 'lucide-react';
import { Question } from '../types';
import { generateQuestions } from '../utils/pdfExtractor';

interface QuestionGeneratorProps {
  content: string;
  onQuestionsGenerated: (questions: Question[]) => void;
}

const questionTypes = [
  {
    type: 'important-topics' as const,
    title: 'Important Topics',
    description: 'Identify and explain key concepts from the content',
    icon: Brain,
    color: 'from-blue-500 to-cyan-500'
  },
  {
    type: 'long-answer' as const,
    title: 'Long Answer Questions',
    description: 'In-depth explanatory questions requiring detailed responses',
    icon: FileQuestion,
    color: 'from-green-500 to-emerald-500'
  },
  {
    type: 'short-answer' as const,
    title: 'Short Answer Questions',
    description: 'Concise questions for quick knowledge checks',
    icon: MessageSquare,
    color: 'from-orange-500 to-red-500'
  },
  {
    type: 'mcq' as const,
    title: 'Multiple Choice Questions',
    description: 'Test understanding with multiple choice format',
    icon: List,
    color: 'from-purple-500 to-pink-500'
  },
  {
    type: 'pyq-analysis' as const,
    title: 'PYQ Analysis',
    description: 'Previous year question patterns and trend analysis',
    icon: BarChart3,
    color: 'from-indigo-500 to-purple-500'
  }
];

export const QuestionGenerator: React.FC<QuestionGeneratorProps> = ({
  content,
  onQuestionsGenerated
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedType, setSelectedType] = useState<Question['type'] | null>(null);

  const handleGenerateQuestions = async (type: Question['type']) => {
    setIsGenerating(true);
    setSelectedType(type);

    const questions = await generateQuestions(content, type);
    onQuestionsGenerated(questions);
    
    setIsGenerating(false);
    setSelectedType(null);
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600/20 rounded-full border border-purple-600/30 mb-4">
          <Sparkles className="w-5 h-5 text-purple-400" />
          <span className="text-purple-300 font-medium">AI Question Generator</span>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">
          Generate Smart Questions
        </h2>
        <p className="text-gray-400">
          Choose a question type to generate AI-powered questions from your document
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {questionTypes.map((questionType) => {
          const Icon = questionType.icon;
          const isSelected = selectedType === questionType.type;
          const isLoading = isGenerating && isSelected;
          
          return (
            <div
              key={questionType.type}
              className={`group relative overflow-hidden bg-gray-900 border border-gray-700 rounded-xl p-6 cursor-pointer transition-all hover:border-gray-600 hover:bg-gray-800/50 ${
                isLoading ? 'ring-2 ring-purple-500 border-purple-500' : ''
              }`}
              onClick={() => !isGenerating && handleGenerateQuestions(questionType.type)}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${questionType.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
              
              <div className="relative z-10">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br ${questionType.color} bg-opacity-20 mb-4`}>
                  {isLoading ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white" />
                  ) : (
                    <Icon className="w-6 h-6 text-white" />
                  )}
                </div>
                
                <h3 className="text-lg font-semibold text-white mb-2">
                  {questionType.title}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {questionType.description}
                </p>
                
                {isLoading && (
                  <div className="mt-4 flex items-center gap-2">
                    <div className="w-full bg-gray-700 rounded-full h-1">
                      <div className="bg-gradient-to-r from-purple-600 to-purple-400 h-1 rounded-full animate-pulse" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};