import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { FileUpload } from './components/FileUpload';
import { DocumentViewer } from './components/DocumentViewer';
import { QuestionGenerator } from './components/QuestionGenerator';
import { QuestionDisplay } from './components/QuestionDisplay';
import { ChatInterface } from './components/ChatInterface';
import { useWorkspaces } from './hooks/useWorkspaces';
import { Document, Question, ChatMessage } from './types';

function App() {
  const {
    workspaces,
    currentWorkspace,
    workspaceData,
    createWorkspace,
    deleteWorkspace,
    setCurrentWorkspace,
    updateWorkspaceData
  } = useWorkspaces();

  const [activeTab, setActiveTab] = useState<'upload' | 'documents' | 'questions' | 'chat'>('upload');

  const handleFileUpload = (document: Document) => {
    if (currentWorkspace) {
      const newDocuments = [...workspaceData.documents, document];
      updateWorkspaceData(currentWorkspace, { 
        documents: newDocuments,
        currentDocument: document
      });
      
      // Update workspace document count
      const updatedWorkspaces = workspaces.map(w => 
        w.id === currentWorkspace 
          ? { ...w, documentsCount: newDocuments.length }
          : w
      );
      
      setActiveTab('documents');
    }
  };

  const handleQuestionsGenerated = (questions: Question[]) => {
    if (currentWorkspace) {
      const newQuestions = [...workspaceData.questions, ...questions];
      updateWorkspaceData(currentWorkspace, { questions: newQuestions });
      setActiveTab('questions');
    }
  };

  const handleSendMessage = (message: ChatMessage) => {
    if (currentWorkspace) {
      const newMessages = [...workspaceData.chatMessages, message];
      updateWorkspaceData(currentWorkspace, { chatMessages: newMessages });
    }
  };

  const tabs = [
    { id: 'upload' as const, label: 'Upload Documents', count: null },
    { id: 'documents' as const, label: 'Documents', count: workspaceData.documents.length },
    { id: 'questions' as const, label: 'Questions', count: workspaceData.questions.length },
    { id: 'chat' as const, label: 'AI Chat', count: workspaceData.chatMessages.filter(m => m.type === 'user').length }
  ];

  return (
    <div className="flex h-screen bg-gray-950">
      <Sidebar
        workspaces={workspaces}
        currentWorkspace={currentWorkspace}
        onWorkspaceSelect={setCurrentWorkspace}
        onCreateWorkspace={createWorkspace}
        onDeleteWorkspace={deleteWorkspace}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-black border-b border-gray-800 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">
                {workspaces.find(w => w.id === currentWorkspace)?.name || 'Workspace'}
              </h1>
              <p className="text-gray-400 text-sm">
                AI-powered learning and question generation
              </p>
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="bg-gray-900 border-b border-gray-700 px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-400'
                    : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-300'
                }`}
              >
                {tab.label}
                {tab.count !== null && (
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                    activeTab === tab.id
                      ? 'bg-purple-500/20 text-purple-300'
                      : 'bg-gray-700 text-gray-400'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-8 py-8">
            {activeTab === 'upload' && (
              <div className="space-y-8">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-white mb-4">
                    Upload Learning Materials
                  </h2>
                  <p className="text-gray-400 text-lg">
                    Upload PDF documents to start generating AI-powered questions and analysis
                  </p>
                </div>
                <FileUpload onFileUpload={handleFileUpload} />
              </div>
            )}

            {activeTab === 'documents' && (
              <div className="space-y-8">
                {workspaceData.currentDocument ? (
                  <div className="space-y-6">
                    <DocumentViewer document={workspaceData.currentDocument} />
                    
                    {workspaceData.currentDocument.content && (
                      <QuestionGenerator
                        content={workspaceData.currentDocument.content}
                        onQuestionsGenerated={handleQuestionsGenerated}
                      />
                    )}
                  </div>
                ) : workspaceData.documents.length > 0 ? (
                  <div className="grid gap-6">
                    {workspaceData.documents.map((doc) => (
                      <DocumentViewer key={doc.id} document={doc} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-400 text-lg">
                      No documents uploaded yet. 
                      <button
                        onClick={() => setActiveTab('upload')}
                        className="text-purple-400 hover:text-purple-300 ml-1"
                      >
                        Upload your first document
                      </button>
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'questions' && (
              <div className="space-y-8">
                <QuestionDisplay questions={workspaceData.questions} />
              </div>
            )}

            {activeTab === 'chat' && (
              <div className="h-[calc(100vh-12rem)]">
                <ChatInterface
                  document={workspaceData.currentDocument || null}
                  messages={workspaceData.chatMessages}
                  onSendMessage={handleSendMessage}
                />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;