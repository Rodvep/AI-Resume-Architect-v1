import React from 'react';
import { FileText, Upload, Sparkles } from 'lucide-react';

interface MethodSelectorProps {
  onSelect: (method: 'scratch' | 'upload') => void;
  targetRole: string;
}

const MethodSelector: React.FC<MethodSelectorProps> = ({ onSelect, targetRole }) => {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">How should we build your resume?</h2>
        <p className="text-lg text-gray-600">
          We're targeting the role of <span className="font-semibold text-indigo-600">{targetRole}</span>.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Option 1: From Scratch */}
        <button
          onClick={() => onSelect('scratch')}
          className="group relative bg-white p-8 rounded-2xl shadow-lg border-2 border-transparent hover:border-indigo-500 hover:shadow-xl transition-all text-left"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-t-2xl"></div>
          <div className="h-12 w-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Sparkles className="h-6 w-6 text-indigo-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Create from Scratch</h3>
          <p className="text-gray-600">
            Answer a few tailored questions about your experience. The AI will build a perfect structure from the ground up.
          </p>
        </button>

        {/* Option 2: Upload */}
        <button
          onClick={() => onSelect('upload')}
          className="group relative bg-white p-8 rounded-2xl shadow-lg border-2 border-transparent hover:border-indigo-500 hover:shadow-xl transition-all text-left"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-t-2xl"></div>
          <div className="h-12 w-12 bg-purple-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Upload className="h-6 w-6 text-purple-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Improve Current CV</h3>
          <p className="text-gray-600">
            Upload your existing PDF. The AI will extract your data, fix errors, and reformat it for ATS success.
          </p>
        </button>
      </div>
    </div>
  );
};

export default MethodSelector;