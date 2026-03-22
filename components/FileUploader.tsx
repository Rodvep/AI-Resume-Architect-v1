import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, X, Plus, ArrowRight } from 'lucide-react';

interface FileUploaderProps {
  onFileSelect: (files: File[]) => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files) {
      validateAndAddFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files) {
      validateAndAddFiles(Array.from(e.target.files));
    }
  };

  const validateAndAddFiles = (newFiles: File[]) => {
    const validPdfs = newFiles.filter(file => file.type === "application/pdf");
    
    if (validPdfs.length !== newFiles.length) {
      alert("Some files were skipped. Only PDF files are allowed.");
    }
    
    if (validPdfs.length > 0) {
      setSelectedFiles(prev => [...prev, ...validPdfs]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleProcess = () => {
    if (selectedFiles.length > 0) {
      onFileSelect(selectedFiles);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Upload your Resume(s)</h2>
        <p className="text-gray-600 mb-6 text-sm">
          You can upload multiple PDFs (e.g., your CV, certifications list, project portfolio). 
          We will merge them into one perfect profile.
        </p>
        
        <div 
          className={`relative border-2 border-dashed rounded-xl p-8 transition-all mb-6 ${
            dragActive ? "border-indigo-500 bg-indigo-50" : "border-gray-300 hover:border-indigo-400"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept=".pdf"
            multiple
            onChange={handleChange}
          />

          <div className="flex flex-col items-center">
            <UploadCloud className="w-12 h-12 text-gray-400 mb-3" />
            <p className="text-base font-medium text-gray-700 mb-1">Drag and drop PDFs here</p>
            <p className="text-xs text-gray-500 mb-4">or click to browse files</p>
            <button 
              onClick={() => inputRef.current?.click()}
              className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-100 transition flex items-center gap-2 text-sm font-medium"
            >
              <Plus className="w-4 h-4" /> Add Files
            </button>
          </div>
        </div>

        {/* File List */}
        {selectedFiles.length > 0 && (
          <div className="mb-8 space-y-3">
            <h3 className="text-sm font-semibold text-gray-500 text-left uppercase tracking-wider mb-2">Selected Files ({selectedFiles.length})</h3>
            {selectedFiles.map((file, idx) => (
              <div key={idx} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-100 animate-fade-in">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="h-10 w-10 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
                    <FileText className="h-5 w-5 text-red-500" />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                    <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <button 
                  onClick={() => removeFile(idx)}
                  className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <button 
          onClick={handleProcess}
          disabled={selectedFiles.length === 0}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all"
        >
          Generate Unified Resume
          <ArrowRight className="w-5 h-5" />
        </button>

      </div>
    </div>
  );
};

export default FileUploader;