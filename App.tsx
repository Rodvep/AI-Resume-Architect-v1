import React, { useState } from 'react';
import { AppState, CVData, Question, UserAnswer } from './types';
import Hero from './components/Hero';
import MethodSelector from './components/MethodSelector';
import FileUploader from './components/FileUploader';
import Questionnaire from './components/Questionnaire';
import CVDisplay from './components/CVDisplay';
import Spinner from './components/Spinner';
import { generateInterviewQuestions, generateStructuredCV, generateCVFromPDF, refineCV } from './services/geminiService';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [targetRole, setTargetRole] = useState<string>('');
  const [apiKey, setApiKey] = useState<string>('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [cvData, setCvData] = useState<CVData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Step 1: User enters role in Hero
  const handleStart = (role: string, key: string) => {
    setTargetRole(role);
    setApiKey(key);
    setAppState(AppState.SELECT_METHOD);
  };

  // Step 2: User selects method
  const handleMethodSelect = async (method: 'scratch' | 'upload') => {
    if (method === 'scratch') {
      setAppState(AppState.GENERATING_QUESTIONS);
      try {
        const generatedQuestions = await generateInterviewQuestions(targetRole, apiKey);
        setQuestions(generatedQuestions);
        setAppState(AppState.ANSWERING);
      } catch (error) {
        console.error(error);
        setErrorMsg("Failed to generate questions. Please check your API key.");
        setAppState(AppState.ERROR);
      }
    } else {
      setAppState(AppState.UPLOADING);
    }
  };

  // Step 3a: Upload Flow
  const handleFileUpload = async (files: File[]) => {
    setAppState(AppState.GENERATING_CV);
    try {
      // Helper to read file as base64
      const readFileAsBase64 = (file: File): Promise<{ mimeType: string; data: string }> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const base64Data = (reader.result as string).split(',')[1];
            resolve({ mimeType: file.type, data: base64Data });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      };

      // Read all files
      const pdfFiles = await Promise.all(files.map(readFileAsBase64));

      // Send all to API
      const generatedCV = await generateCVFromPDF(targetRole, pdfFiles, apiKey);
      setCvData(generatedCV);
      setAppState(AppState.VIEWING);
    } catch (error) {
      console.error(error);
      setErrorMsg("Failed to process uploaded resume(s). Please check your API key.");
      setAppState(AppState.ERROR);
    }
  };

  // Step 3b: Questionnaire Flow
  const handleQuestionnaireSubmit = async (answers: UserAnswer[], contactInfo: any) => {
    setAppState(AppState.GENERATING_CV);
    try {
      const fullAnswers = answers.map(a => {
        const q = questions.find(q => q.id === a.questionId);
        return {
          question: q ? q.text : 'Unknown',
          answer: a.answer
        };
      });

      const generatedCV = await generateStructuredCV(targetRole, fullAnswers, contactInfo, apiKey);
      setCvData(generatedCV);
      setAppState(AppState.VIEWING);
    } catch (error) {
      console.error(error);
      setErrorMsg("Failed to generate CV. Please check your API key.");
      setAppState(AppState.ERROR);
    }
  };

  // Refinement Flow
  const handleRefine = async (instruction: string) => {
    if (!cvData) return;
    
    const previousState = appState; // VIEWING
    setAppState(AppState.REFINING); // Set visual state to refining
    
    try {
      const updatedCV = await refineCV(cvData, instruction, apiKey);
      setCvData(updatedCV);
      setAppState(AppState.VIEWING);
    } catch (error) {
      console.error(error);
      // Don't show full error screen, just alert and return to view
      alert("Could not update CV. Please try again or check your API key.");
      setAppState(previousState);
    }
  };

  const reset = () => {
    setAppState(AppState.IDLE);
    setTargetRole('');
    setApiKey('');
    setQuestions([]);
    setCvData(null);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {appState === AppState.IDLE && (
        <Hero onStart={handleStart} />
      )}

      {appState === AppState.SELECT_METHOD && (
        <MethodSelector onSelect={handleMethodSelect} targetRole={targetRole} />
      )}

      {appState === AppState.UPLOADING && (
        <FileUploader onFileSelect={handleFileUpload} />
      )}

      {appState === AppState.GENERATING_QUESTIONS && (
        <Spinner message={`Analyzing requirements for ${targetRole}...`} />
      )}

      {appState === AppState.ANSWERING && (
        <Questionnaire 
          questions={questions} 
          targetRole={targetRole} 
          onSubmit={handleQuestionnaireSubmit} 
        />
      )}

      {appState === AppState.GENERATING_CV && (
        <Spinner message="Architecting your professional resume... Merging data and optimizing for ATS..." />
      )}

      {(appState === AppState.VIEWING || appState === AppState.REFINING) && cvData && (
        <CVDisplay 
          data={cvData} 
          isRefining={appState === AppState.REFINING}
          onRefine={handleRefine}
          apiKey={apiKey}
        />
      )}

      {appState === AppState.ERROR && (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
          <div className="bg-red-50 text-red-700 p-6 rounded-lg max-w-md border border-red-200">
            <h3 className="text-lg font-bold mb-2">Something went wrong</h3>
            <p className="mb-4">{errorMsg}</p>
            <button 
              onClick={reset}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;