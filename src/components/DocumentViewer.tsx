import React from 'react';
import { File, Calendar, HardDrive } from 'lucide-react';
import { Document } from '../types';

interface DocumentViewerProps {
  document: Document;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({ document }) => {
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
      {/* Document Header */}
      <div className="p-6 border-b border-gray-700 bg-gradient-to-r from-purple-600/10 to-purple-400/10">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-purple-600/20 rounded-lg flex items-center justify-center">
              <File className="w-6 h-6 text-purple-400" />
            </div>
          </div>
          
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-white mb-2">
              {document.name}
            </h2>
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>Uploaded {formatDate(document.uploadedAt)}</span>
              </div>
              <div className="flex items-center gap-1">
                <HardDrive className="w-4 h-4" />
                <span>{formatFileSize(document.size)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Document Content */}
      <div className="p-6">
        <h3 className="text-lg font-medium text-white mb-4">Document Content</h3>
        <div className="bg-gray-800 rounded-lg p-4 max-h-96 overflow-y-auto">
          <pre className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap font-mono">
            {document.content}
          </pre>
        </div>
      </div>
    </div>
  );
};