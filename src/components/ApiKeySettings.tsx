import React, { useState, useEffect } from 'react';
import { Key, Save, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';

interface ApiKeySettingsProps {
  onApiKeyChange: (apiKey: string) => void;
}

export const ApiKeySettings: React.FC<ApiKeySettingsProps> = ({ onApiKeyChange }) => {
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isValid, setIsValid] = useState<boolean | null>(null);

  useEffect(() => {
    const savedApiKey = localStorage.getItem('deepseek_api_key');
    if (savedApiKey) {
      setApiKey(savedApiKey);
      setIsValid(true);
      onApiKeyChange(savedApiKey);
    }
  }, [onApiKeyChange]);

  const handleSaveApiKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem('deepseek_api_key', apiKey.trim());
      onApiKeyChange(apiKey.trim());
      setIsSaved(true);
      setIsValid(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  const handleApiKeyChange = (value: string) => {
    setApiKey(value);
    setIsValid(null);
    if (value.trim().startsWith('sk-')) {
      setIsValid(true);
    } else if (value.trim().length > 0) {
      setIsValid(false);
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center">
          <Key className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">DeepSeek API Configuration</h3>
          <p className="text-gray-400 text-sm">Configure your DeepSeek R1 API key for AI-powered analysis</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            API Key
          </label>
          <div className="relative">
            <input
              type={showApiKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => handleApiKeyChange(e.target.value)}
              placeholder="sk-..."
              className={`w-full bg-gray-800 border rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 pr-20 ${
                isValid === true
                  ? 'border-green-500 focus:ring-green-500'
                  : isValid === false
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-600 focus:border-purple-500 focus:ring-purple-500'
              }`}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
              {isValid === true && (
                <CheckCircle className="w-4 h-4 text-green-400" />
              )}
              {isValid === false && (
                <AlertCircle className="w-4 h-4 text-red-400" />
              )}
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="text-gray-400 hover:text-gray-300"
              >
                {showApiKey ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
          {isValid === false && (
            <p className="text-red-400 text-sm mt-1">
              API key should start with 'sk-'
            </p>
          )}
        </div>

        <button
          onClick={handleSaveApiKey}
          disabled={!apiKey.trim() || isValid === false}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            isSaved
              ? 'bg-green-600 text-white'
              : 'bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white'
          }`}
        >
          {isSaved ? (
            <>
              <CheckCircle className="w-4 h-4" />
              Saved!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save API Key
            </>
          )}
        </button>

        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <h4 className="text-white font-medium mb-2">How to get your DeepSeek API Key:</h4>
          <ol className="text-gray-300 text-sm space-y-1 list-decimal list-inside">
            <li>Visit <a href="https://platform.deepseek.com" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300">platform.deepseek.com</a></li>
            <li>Sign up or log in to your account</li>
            <li>Navigate to API Keys section</li>
            <li>Create a new API key</li>
            <li>Copy and paste it here</li>
          </ol>
        </div>
      </div>
    </div>
  );
};