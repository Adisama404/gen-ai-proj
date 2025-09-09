import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import { Question } from '../types';

interface QuestionDisplayProps {
  questions: Question[];
}

export const QuestionDisplay: React.FC<QuestionDisplayProps> = ({ questions }) => {
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set());
  const [showAnswers, setShowAnswers] = useState<Set<string>>(new Set());
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: string]: number }>({});

  const toggleQuestion = (id: string) => {
    const newExpanded = new Set(expandedQuestions);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedQuestions(newExpanded);
  };

  const toggleAnswer = (id: string) => {
    const newShowAnswers = new Set(showAnswers);
    if (newShowAnswers.has(id)) {
      newShowAnswers.delete(id);
    } else {
      newShowAnswers.add(id);
    }
    setShowAnswers(newShowAnswers);
  };

  const handleMCQAnswer = (questionId: string, optionIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const getDifficultyColor = (difficulty: Question['difficulty']) => {
    switch (difficulty) {
      case 'easy': return 'text-green-400 bg-green-400/20';
      case 'medium': return 'text-yellow-400 bg-yellow-400/20';
      case 'hard': return 'text-red-400 bg-red-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  const getTypeIcon = (type: Question['type']) => {
    switch (type) {
      case 'important-topics': return '🧠';
      case 'long-answer': return '📝';
      case 'short-answer': return '💬';
      case 'mcq': return '📋';
      case 'pyq-analysis': return '📊';
      default: return '❓';
    }
  };

  if (questions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400">No questions generated yet. Upload a document and generate questions to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-white">
          Generated Questions ({questions.length})
        </h3>
      </div>

      {questions.map((question) => {
        const isExpanded = expandedQuestions.has(question.id);
        const showAnswer = showAnswers.has(question.id);
        const selectedAnswer = selectedAnswers[question.id];
        
        return (
          <div
            key={question.id}
            className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden"
          >
            <div
              className="p-6 cursor-pointer hover:bg-gray-800/50 transition-colors"
              onClick={() => toggleQuestion(question.id)}
            >
              <div className="flex items-start gap-4">
                <button className="mt-1 p-1 hover:bg-gray-700 rounded">
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
                </button>
                
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{getTypeIcon(question.type)}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                      {question.difficulty}
                    </span>
                    <span className="text-xs text-gray-500 uppercase tracking-wider">
                      {question.type.replace('-', ' ')}
                    </span>
                  </div>
                  
                  <p className="text-white font-medium leading-relaxed">
                    {question.question}
                  </p>
                </div>
              </div>
            </div>

            {isExpanded && (
              <div className="px-6 pb-6 border-t border-gray-700">
                <div className="mt-4 space-y-4">
                  {question.type === 'mcq' && question.options && (
                    <div className="space-y-2">
                      {question.options.map((option, index) => {
                        const isSelected = selectedAnswer === index;
                        const isCorrect = question.correctAnswer === index;
                        const showCorrectness = showAnswer && (isSelected || isCorrect);
                        
                        return (
                          <button
                            key={index}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMCQAnswer(question.id, index);
                            }}
                            className={`w-full text-left p-3 rounded-lg border transition-all ${
                              isSelected
                                ? showAnswer
                                  ? isCorrect
                                    ? 'border-green-500 bg-green-500/20'
                                    : 'border-red-500 bg-red-500/20'
                                  : 'border-purple-500 bg-purple-500/20'
                                : 'border-gray-600 hover:border-gray-500 bg-gray-800/50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-gray-300">
                                {String.fromCharCode(65 + index)}. {option}
                              </span>
                              {showCorrectness && (
                                <div className="ml-2">
                                  {(isSelected && isCorrect) || (!isSelected && isCorrect) ? (
                                    <CheckCircle className="w-5 h-5 text-green-400" />
                                  ) : isSelected && !isCorrect ? (
                                    <XCircle className="w-5 h-5 text-red-400" />
                                  ) : null}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleAnswer(question.id);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                    >
                      {showAnswer ? (
                        <>
                          <EyeOff className="w-4 h-4" />
                          Hide Answer
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4" />
                          Show Answer
                        </>
                      )}
                    </button>
                  </div>

                  {showAnswer && question.answer && (
                    <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-600">
                      <h4 className="text-purple-400 font-medium mb-2">Answer:</h4>
                      <p className="text-gray-300 leading-relaxed">{question.answer}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};