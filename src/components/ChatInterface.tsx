import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, FileText, Sparkles, Settings } from 'lucide-react';
import { ChatMessage, Document } from '../types';
import { DeepSeekAPI } from '../utils/deepseekApi';
import { ApiKeySettings } from './ApiKeySettings';

interface ChatInterfaceProps {
  document: Document | null;
  messages: ChatMessage[];
  onSendMessage: (message: ChatMessage) => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  document,
  messages,
  onSendMessage
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [deepSeekApi, setDeepSeekApi] = useState<DeepSeekAPI | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleApiKeyChange = (apiKey: string) => {
    if (apiKey.trim()) {
      setDeepSeekApi(new DeepSeekAPI(apiKey));
      setShowSettings(false);
    } else {
      setDeepSeekApi(null);
    }
  };

  useEffect(() => {
    const savedApiKey = localStorage.getItem('deepseek_api_key');
    if (savedApiKey) {
      setDeepSeekApi(new DeepSeekAPI(savedApiKey));
    }
  }, []);

  useEffect(() => {
    // Send welcome message when document changes and API is available
    if (document && messages.length === 0 && deepSeekApi) {
      const sendWelcomeMessage = async () => {
        try {
          const welcomeContent = await deepSeekApi.generateWelcomeMessage(document.name, document.content);
          const welcomeMessage: ChatMessage = {
            id: Date.now().toString(),
            type: 'assistant',
            content: welcomeContent,
            timestamp: new Date(),
            documentContext: document.id
          };
          onSendMessage(welcomeMessage);
        } catch (error) {
          console.error('Error generating welcome message:', error);
        }
      };
      sendWelcomeMessage();
    }
  }, [document, messages.length, onSendMessage, deepSeekApi]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !document || !deepSeekApi) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
      documentContext: document.id
    };

    onSendMessage(userMessage);
    setInputValue('');
    setIsTyping(true);

    try {
      const aiResponse = await deepSeekApi.analyzeDocument(document.content, userMessage.content);
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: aiResponse,
        timestamp: new Date(),
        documentContext: document.id
      };

      onSendMessage(assistantMessage);
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'Sorry, I encountered an error while analyzing your question. Please try again.',
        timestamp: new Date(),
        documentContext: document.id
      };
      onSendMessage(errorMessage);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTimestamp = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (!document) {
    return (
      <div className="flex-1 flex flex-col">
        {!deepSeekApi ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="max-w-md w-full">
              <ApiKeySettings onApiKeyChange={handleApiKeyChange} />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4 mx-auto">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">No Document Selected</h3>
              <p className="text-gray-400">Upload and select a document to start chatting with AI</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!deepSeekApi) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md w-full">
          <ApiKeySettings onApiKeyChange={handleApiKeyChange} />
        </div>
      </div>
    );
  }

  if (showSettings) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <h3 className="text-white font-medium">API Settings</h3>
          <button
            onClick={() => setShowSettings(false)}
            className="text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 p-8">
          <ApiKeySettings onApiKeyChange={handleApiKeyChange} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-700 bg-gradient-to-r from-purple-600/10 to-purple-400/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center">
            <Bot className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="text-white font-medium">AI Document Assistant</h3>
            <p className="text-gray-400 text-sm">Analyzing: {document.name}</p>
          </div>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Settings className="w-4 h-4 text-gray-400 hover:text-white" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.type === 'assistant' && (
              <div className="w-8 h-8 bg-purple-600/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-4 h-4 text-purple-400" />
              </div>
            )}
            
            <div
              className={`max-w-[80%] rounded-lg p-4 ${
                message.type === 'user'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-800 text-gray-100 border border-gray-700'
              }`}
            >
              <div className="whitespace-pre-wrap leading-relaxed">
                {message.content}
              </div>
              <div className={`text-xs mt-2 ${
                message.type === 'user' ? 'text-purple-200' : 'text-gray-400'
              }`}>
                {formatTimestamp(message.timestamp)}
              </div>
            </div>

            {message.type === 'user' && (
              <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <User className="w-4 h-4 text-gray-300" />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 bg-purple-600/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
              <Bot className="w-4 h-4 text-purple-400" />
            </div>
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <span className="text-gray-400 text-sm">AI is analyzing...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask a question about the document..."
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
              disabled={isTyping}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <Sparkles className="w-4 h-4 text-purple-400" />
            </div>
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isTyping || !deepSeekApi}
            className="px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
          <FileText className="w-3 h-3" />
          <span>Powered by DeepSeek R1 - AI responses based on document content</span>
        </div>
      </div>
    </div>
  );
};