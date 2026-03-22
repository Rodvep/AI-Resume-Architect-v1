import React, { useState } from 'react';
import { Question, UserAnswer } from '../types';
import { ChevronRight, Save, User, Mail, Phone, MapPin, Globe, Linkedin } from 'lucide-react';

interface QuestionnaireProps {
  questions: Question[];
  onSubmit: (answers: UserAnswer[], contactInfo: any) => void;
  targetRole: string;
}

const Questionnaire: React.FC<QuestionnaireProps> = ({ questions, onSubmit, targetRole }) => {
  const [currentStep, setCurrentStep] = useState(0); // 0 = contact, 1+ = questions
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  
  // Contact State
  const [contact, setContact] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    portfolio: ''
  });

  const handleContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContact({ ...contact, [e.target.name]: e.target.value });
  };

  const handleAnswerChange = (questionId: string, text: string) => {
    setAnswers(prev => {
      const existing = prev.find(a => a.questionId === questionId);
      if (existing) {
        return prev.map(a => a.questionId === questionId ? { ...a, answer: text } : a);
      }
      return [...prev, { questionId, answer: text }];
    });
  };

  const currentQuestion = questions[currentStep - 1];
  const currentAnswer = currentStep > 0 ? answers.find(a => a.questionId === currentQuestion.id)?.answer || '' : '';

  const handleNext = () => {
    if (currentStep <= questions.length) {
      setCurrentStep(currentStep + 1);
    } else {
      // Finished
      onSubmit(answers, contact);
    }
  };

  const progress = ((currentStep) / (questions.length + 1)) * 100;

  return (
    <div className="max-w-3xl mx-auto py-8 md:py-12 px-4">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
          <span>Profile Setup</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-indigo-600 h-2 rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="p-6 md:p-12">
          
          {currentStep === 0 && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Let's start with the basics</h2>
              {/* Changed to lg:grid-cols-2 to ensure stacking on tablets and smaller screens */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="col-span-1 lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      name="fullName"
                      value={contact.fullName}
                      onChange={handleContactChange}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      placeholder="Jane Doe"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      name="email"
                      type="email"
                      value={contact.email}
                      onChange={handleContactChange}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      placeholder="jane@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      name="phone"
                      type="tel"
                      value={contact.phone}
                      onChange={handleContactChange}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                </div>
                <div className="col-span-1 lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      name="location"
                      value={contact.location}
                      onChange={handleContactChange}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      placeholder="New York, NY"
                    />
                  </div>
                </div>
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn <span className="text-gray-400 font-normal">(Optional)</span></label>
                  <div className="relative">
                    <Linkedin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      name="linkedin"
                      value={contact.linkedin}
                      onChange={handleContactChange}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      placeholder="linkedin.com/in/jane"
                    />
                  </div>
                </div>
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Portfolio/Web <span className="text-gray-400 font-normal">(Optional)</span></label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      name="portfolio"
                      value={contact.portfolio}
                      onChange={handleContactChange}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      placeholder="janedoe.com"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep > 0 && currentStep <= questions.length && (
            <div className="animate-fade-in space-y-6">
              <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold uppercase tracking-wider">
                {currentQuestion.category}
              </span>
              <h2 className="text-2xl font-bold text-gray-900 leading-snug">
                {currentQuestion.text}
              </h2>
              <textarea
                value={currentAnswer}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                placeholder={currentQuestion.placeholder}
                className="w-full h-48 p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-gray-700 text-lg leading-relaxed transition-all"
              />
              <p className="text-sm text-gray-500 italic">
                Tip: Be specific. Use numbers and concrete examples where possible. The AI will polish the phrasing.
              </p>
            </div>
          )}

        </div>
        
        <div className="bg-gray-50 px-6 py-6 md:px-8 border-t border-gray-100 flex justify-between items-center">
          {currentStep > 0 ? (
             <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="text-gray-600 hover:text-gray-900 font-medium px-4 py-2"
            >
              Back
            </button>
          ) : (
            <div></div>
          )}
         
          <button
            onClick={handleNext}
            disabled={
              (currentStep === 0 && (!contact.fullName || !contact.email)) ||
              (currentStep > 0 && !currentAnswer.trim())
            }
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-medium flex items-center shadow-md hover:shadow-lg transition-all"
          >
            {currentStep === questions.length ? (
              <>
                Generate Resume <Save className="ml-2 w-4 h-4" />
              </>
            ) : (
              <>
                Next Question <ChevronRight className="ml-2 w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Questionnaire;