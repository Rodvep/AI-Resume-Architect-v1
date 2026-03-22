import React, { useState } from 'react';
import { ArrowRight, Sparkles, Briefcase } from 'lucide-react';

interface HeroProps {
  onStart: (role: string, apiKey: string) => void;
}

const Hero: React.FC<HeroProps> = ({ onStart }) => {
  const [role, setRole] = useState('');
  const [apiKey, setApiKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role.trim() && apiKey.trim()) {
      onStart(role, apiKey);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
      <div className="mb-8 inline-flex items-center px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm font-medium">
        <Sparkles className="w-4 h-4 mr-2" />
        AI-Powered Resume Architect
      </div>
      
      <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6 tracking-tight">
        Build a CV that <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">wins interviews.</span>
      </h1>
      
      <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
        Stop guessing what recruiters want. Our AI analyzes your target role, asks the right questions, and builds a perfectly structured, ATS-friendly resume for you.
      </p>

      <form onSubmit={handleSubmit} className="w-full max-w-lg space-y-4">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Briefcase className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-4 bg-white border border-gray-200 rounded-2xl shadow-lg focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 text-lg transition-all outline-none"
            placeholder="e.g. Senior Product Manager"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          />
        </div>

        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Sparkles className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
          </div>
          <input
            type="password"
            className="block w-full pl-11 pr-4 py-4 bg-white border border-gray-200 rounded-2xl shadow-lg focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 text-lg transition-all outline-none"
            placeholder="Enter your Gemini API Key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          disabled={!role.trim() || !apiKey.trim()}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-2xl py-4 flex items-center justify-center transition-all shadow-lg hover:shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
        >
          Start Architecting
          <ArrowRight className="ml-2 w-5 h-5" />
        </button>
      </form>

      <div className="mt-12 flex items-center space-x-8 text-sm text-gray-500">
        <div className="flex items-center">
          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
          ATS Optimized
        </div>
        <div className="flex items-center">
          <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
          Smart Formatting
        </div>
        <div className="flex items-center">
          <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
          PDF Export
        </div>
      </div>
    </div>
  );
};

export default Hero;