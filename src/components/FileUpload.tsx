import React, { useState, useRef } from 'react';
import { Upload, File, X, CheckCircle } from 'lucide-react';
import { extractTextFromPDF } from '../utils/pdfExtractor';
import { Document } from '../types';

interface FileUploadProps {
  onFileUpload: (document: Document) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
  };

  const handleFiles = async (files: File[]) => {
    const pdfFiles = files.filter(file => file.type === 'application/pdf');
    
    if (pdfFiles.length === 0) {
      alert('Please select PDF files only.');
      return;
    }

    for (const file of pdfFiles) {
      await processFile(file);
    }
  };

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const content = await extractTextFromPDF(file);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      const document: Document = {
        id: Date.now().toString(),
        name: file.name,
        content,
        uploadedAt: new Date(),
        size: file.size
      };

      onFileUpload(document);
      
      setTimeout(() => {
        setIsProcessing(false);
        setUploadProgress(0);
      }, 1000);

    } catch (error) {
      console.error('Error processing file:', error);
      setIsProcessing(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="space-y-6">
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 transition-all ${
          isDragging
            ? 'border-purple-400 bg-purple-400/10'
            : 'border-gray-600 hover:border-purple-500 hover:bg-purple-500/5'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          multiple
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-600/20 rounded-full mb-4">
            <Upload className="w-8 h-8 text-purple-400" />
          </div>
          
          <h3 className="text-xl font-semibold text-white mb-2">
            Upload PDF Documents
          </h3>
          <p className="text-gray-400 mb-4">
            Drag and drop your PDF files here, or click to browse
          </p>
          
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
          >
            <File className="w-5 h-5" />
            Select Files
          </button>
        </div>
      </div>

      {isProcessing && (
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500"></div>
            <span className="text-white font-medium">Processing document...</span>
          </div>
          
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-purple-600 to-purple-400 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          
          <p className="text-gray-400 text-sm mt-2">
            {uploadProgress < 90 ? 'Uploading and extracting text...' : 'Finalizing...'}
          </p>
        </div>
      )}
    </div>
  );
};