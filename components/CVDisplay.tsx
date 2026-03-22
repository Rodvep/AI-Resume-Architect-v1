import React, { useState, useRef, useEffect } from 'react';
import { CVData, CVLayout } from '../types';
import { Mail, Phone, MapPin, Globe, Linkedin, Printer, Sparkles, Send, Download, Languages, X, Check, Award, LayoutTemplate } from 'lucide-react';
import { translateCV } from '../services/geminiService';

interface CVDisplayProps {
  data: CVData;
  isRefining: boolean;
  onRefine: (instruction: string) => void;
  apiKey: string;
}

const SUPPORTED_LANGUAGES = [
  { code: 'Original', label: 'Original' },
  { code: 'Spanish', label: 'Spanish' },
  { code: 'French', label: 'French' },
  { code: 'German', label: 'German' },
  { code: 'Portuguese', label: 'Portuguese' },
  { code: 'Italian', label: 'Italian' }
];

const LAYOUTS: { id: CVLayout; label: string; desc: string }[] = [
  { id: 'modern', label: 'Modern', desc: 'Tech & Creative' },
  { id: 'classic', label: 'Classic', desc: 'Law & Finance' },
  { id: 'bold', label: 'Bold', desc: 'Management & Sales' },
];

const CVDisplay: React.FC<CVDisplayProps> = ({ data, isRefining, onRefine, apiKey }) => {
  const [refineInput, setRefineInput] = useState('');
  
  // Multi-language state
  const [cvVersions, setCvVersions] = useState<Record<string, CVData>>({ 'Original': data });
  const [activeVersion, setActiveVersion] = useState<string>('Original');
  
  // Layout state
  const [currentLayout, setCurrentLayout] = useState<CVLayout>(data.suggestedLayout || 'modern');
  
  // Modal state
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['Original']);
  const [isProcessingDownload, setIsProcessingDownload] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  
  // Scaling state for mobile preview
  const [previewScale, setPreviewScale] = useState(1);
  const containerWrapperRef = useRef<HTMLDivElement>(null);

  const activeData = cvVersions[activeVersion] || data;
  const cvRef = useRef<HTMLDivElement>(null);

  // Sync data prop with local state when refinement happens
  useEffect(() => {
    setCvVersions(prev => ({
      ...prev,
      'Original': data
    }));
    // Also update layout if the AI changed it during refinement/generation
    if (data.suggestedLayout) {
      setCurrentLayout(data.suggestedLayout);
    }
  }, [data]);

  // Auto-calculate scale to fit screen
  useEffect(() => {
    const handleResize = () => {
      const screenWidth = window.innerWidth;
      const targetWidth = 794; // approx 210mm in pixels at 96dpi
      const padding = 32; // Safety margin
      
      // Only scale down if screen is smaller than A4
      if (screenWidth < targetWidth + padding) {
        const newScale = (screenWidth - padding) / targetWidth;
        setPreviewScale(newScale);
      } else {
        setPreviewScale(1);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial calculation
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePrintLegacy = () => {
    window.print();
  };

  const handleRefineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (refineInput.trim()) {
      onRefine(refineInput);
      setRefineInput('');
    }
  };

  const toggleLanguageSelection = (lang: string) => {
    if (selectedLanguages.includes(lang)) {
      if (selectedLanguages.length > 1) {
        setSelectedLanguages(selectedLanguages.filter(l => l !== lang));
      }
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

  const handleDownloadProcess = async () => {
    setIsProcessingDownload(true);
    const html2pdf = (window as any).html2pdf;
    
    if (!html2pdf) {
      alert("PDF generator not loaded. Please refresh.");
      setIsProcessingDownload(false);
      return;
    }

    try {
      for (const lang of selectedLanguages) {
        setStatusMessage(`Preparing ${lang} version...`);
        
        // 1. Ensure translation exists
        if (!cvVersions[lang]) {
          setStatusMessage(`Translating to ${lang}...`);
          const translated = await translateCV(cvVersions['Original'], lang, apiKey);
          setCvVersions(prev => ({ ...prev, [lang]: translated }));
        }

        // 2. Set as active to render it in DOM
        setActiveVersion(lang);
        
        // 3. Wait for React to render
        await new Promise(resolve => setTimeout(resolve, 800));

        // 4. Generate PDF
        setStatusMessage(`Downloading ${lang} PDF...`);
        const element = document.getElementById('cv-container');
        const filename = `${activeData.contact.fullName.replace(/\s+/g, '_')}_CV_${lang}.pdf`;
        
        const opt = {
          margin: [10, 0, 10, 0], // Top, Left, Bottom, Right margins
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { 
            scale: 2, 
            useCORS: true, 
            letterRendering: true,
            width: 794, 
            windowWidth: 794,
            scrollY: 0,
            scrollX: 0,
            x: 0,
            y: 0
          },
          jsPDF: { unit: 'mm', format: 'letter', orientation: 'portrait' },
          pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
        };

        await html2pdf().set(opt).from(element).save();
      }

      setStatusMessage('Done!');
      setTimeout(() => {
        setIsDownloadModalOpen(false);
        setStatusMessage('');
      }, 1000);

    } catch (error) {
      console.error(error);
      alert("Error during download process.");
    } finally {
      setIsProcessingDownload(false);
    }
  };

  // --- SUB COMPONENTS FOR DIFFERENT LAYOUTS ---

  const ContactItem = ({ icon: Icon, text, dark = false }: { icon: any, text: string, dark?: boolean }) => (
    <div className={`flex items-center gap-2 ${dark ? 'text-gray-600' : ''}`}>
      <Icon size={14} className={`shrink-0 ${dark ? 'text-gray-500' : ''}`} />
      <span className="break-all">{text.replace(/^https?:\/\//, '')}</span>
    </div>
  );

  const ModernLayout = () => (
    <div className={`w-[210mm] min-h-[297mm] bg-white shadow-2xl print:shadow-none text-slate-800 flex flex-row items-stretch overflow-hidden ${isRefining || isProcessingDownload ? 'opacity-100' : 'opacity-100'}`}>
      {/* Left Sidebar */}
      <div className="w-[32%] shrink-0 bg-slate-850 text-white p-8 print:bg-slate-800 print:text-white print:print-color-adjust-exact">
        <div className="mb-10">
          <h1 className="text-2xl font-serif font-bold mb-2 leading-tight break-words">{activeData.contact.fullName}</h1>
          {activeData.experience[0] && (
            <p className="text-indigo-300 font-medium mb-6 uppercase tracking-wider text-sm break-words">{activeData.experience[0].role}</p>
          )}
          <div className="space-y-3 text-sm font-light text-slate-300">
            {activeData.contact.email && <ContactItem icon={Mail} text={activeData.contact.email} />}
            {activeData.contact.phone && <ContactItem icon={Phone} text={activeData.contact.phone} />}
            {activeData.contact.location && <ContactItem icon={MapPin} text={activeData.contact.location} />}
            {activeData.contact.linkedin && <ContactItem icon={Linkedin} text={activeData.contact.linkedin} />}
            {activeData.contact.portfolio && <ContactItem icon={Globe} text={activeData.contact.portfolio} />}
          </div>
        </div>
        {/* Education & Skills & Certs */}
        {activeData.education && activeData.education.length > 0 && (
          <div className="mb-10">
            <h3 className="text-sm font-bold uppercase tracking-widest border-b border-slate-600 pb-2 mb-4 text-white">Education</h3>
            <div className="space-y-5">
              {activeData.education.map((edu, i) => (
                <div key={i} className="break-inside-avoid">
                  <p className="font-bold text-white text-base">{edu.degree}</p>
                  <p className="text-indigo-200 text-sm">{edu.institution}</p>
                  <p className="text-xs text-slate-400 mt-1">{edu.year}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeData.skills && activeData.skills.length > 0 && (
          <div className="mb-10">
            <h3 className="text-sm font-bold uppercase tracking-widest border-b border-slate-600 pb-2 mb-4 text-white">Skills</h3>
            <div className="space-y-4">
              {activeData.skills.map((skillGroup, i) => (
                <div key={i} className="break-inside-avoid">
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-2">{skillGroup.category}</p>
                  <ul className="flex flex-wrap gap-2">
                    {skillGroup.items.map((skill, j) => (
                      <li key={j} className="text-sm bg-slate-700 px-2 py-1 rounded text-slate-200 print:bg-slate-700 print:text-white">
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeData.certifications && activeData.certifications.length > 0 && (
          <div className="mb-10">
            <h3 className="text-sm font-bold uppercase tracking-widest border-b border-slate-600 pb-2 mb-4 text-white">Certifications</h3>
            <ul className="space-y-3">
              {activeData.certifications.map((cert, i) => (
                <li key={i} className="flex items-start gap-2 break-inside-avoid">
                  <Award size={14} className="shrink-0 text-indigo-300 mt-1" />
                  <span className="text-sm text-slate-200">{cert}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {activeData.languages && activeData.languages.length > 0 && (
            <div>
            <h3 className="text-sm font-bold uppercase tracking-widest border-b border-slate-600 pb-2 mb-4 text-white">Languages</h3>
            <ul className="space-y-1">
              {activeData.languages.map((lang, i) => (
                <li key={i} className="text-sm text-slate-300">{lang}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Right Content */}
      <div className="w-[68%] grow p-8 bg-white text-slate-800 print:w-[68%]">
        <div className="mb-8">
          <h2 className="text-lg font-bold uppercase tracking-widest text-indigo-700 border-b-2 border-indigo-100 pb-2 mb-4">Professional Profile</h2>
          <p className="text-sm leading-relaxed text-slate-600 text-justify">{activeData.summary}</p>
        </div>
        <div>
          <h2 className="text-lg font-bold uppercase tracking-widest text-indigo-700 border-b-2 border-indigo-100 pb-2 mb-6">Work Experience</h2>
          <div className="space-y-8">
            {activeData.experience.map((job, i) => (
              <div key={i} className="relative pl-4 border-l-2 border-indigo-50 break-inside-avoid">
                <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-white border-4 border-indigo-200 print:border-indigo-200"></div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-1">
                  <h3 className="font-bold text-lg text-slate-900">{job.role}</h3>
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded whitespace-nowrap sm:ml-2 mt-1 sm:mt-0 w-fit print:bg-transparent print:text-black">
                    {job.startDate} – {job.endDate}
                  </span>
                </div>
                <p className="text-slate-700 font-medium text-sm mb-3">{job.company}</p>
                <ul className="space-y-2">
                  {job.description.map((point, j) => (
                    <li key={j} className="text-sm text-slate-600 leading-relaxed flex items-start">
                      <span className="mr-2 mt-1.5 w-1 h-1 bg-slate-400 rounded-full shrink-0 print:bg-black"></span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const ClassicLayout = () => (
    <div className={`w-[210mm] min-h-[297mm] bg-white shadow-2xl print:shadow-none text-gray-900 p-12 ${isRefining || isProcessingDownload ? 'opacity-100' : 'opacity-100'}`}>
      {/* Header */}
      <div className="text-center border-b-2 border-gray-800 pb-6 mb-8">
        <h1 className="text-4xl font-serif font-bold mb-3 tracking-wide uppercase">{activeData.contact.fullName}</h1>
        <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-600 font-serif">
          {activeData.contact.email && <span>{activeData.contact.email}</span>}
          {activeData.contact.phone && <span>• {activeData.contact.phone}</span>}
          {activeData.contact.location && <span>• {activeData.contact.location}</span>}
          {activeData.contact.linkedin && <span>• {activeData.contact.linkedin.replace(/^https?:\/\//, '')}</span>}
          {activeData.contact.portfolio && <span>• {activeData.contact.portfolio.replace(/^https?:\/\//, '')}</span>}
        </div>
      </div>

      {/* Summary */}
      <div className="mb-6">
        <h2 className="text-lg font-serif font-bold border-b border-gray-300 mb-3 pb-1 uppercase tracking-wider">Professional Summary</h2>
        <p className="text-sm leading-relaxed text-justify font-serif">{activeData.summary}</p>
      </div>

      {/* Experience */}
      <div className="mb-6">
        <h2 className="text-lg font-serif font-bold border-b border-gray-300 mb-4 pb-1 uppercase tracking-wider">Experience</h2>
        <div className="space-y-6">
          {activeData.experience.map((job, i) => (
            <div key={i} className="break-inside-avoid">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="font-bold text-base font-serif">{job.company}</h3>
                <span className="text-sm italic font-serif">{job.startDate} – {job.endDate}</span>
              </div>
              <p className="text-sm font-semibold mb-2 font-serif">{job.role}</p>
              <ul className="list-disc pl-5 space-y-1">
                {job.description.map((point, j) => (
                  <li key={j} className="text-sm font-serif leading-snug pl-1">{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-8">
        {/* Education */}
        <div className="flex-1">
           <h2 className="text-lg font-serif font-bold border-b border-gray-300 mb-4 pb-1 uppercase tracking-wider">Education</h2>
           <div className="space-y-4">
             {activeData.education.map((edu, i) => (
               <div key={i} className="break-inside-avoid">
                 <p className="font-bold text-sm font-serif">{edu.institution}</p>
                 <div className="flex justify-between">
                   <p className="text-sm font-serif italic">{edu.degree}</p>
                   <p className="text-sm font-serif">{edu.year}</p>
                 </div>
               </div>
             ))}
           </div>
        </div>
        
        {/* Skills */}
        <div className="flex-1">
          <h2 className="text-lg font-serif font-bold border-b border-gray-300 mb-4 pb-1 uppercase tracking-wider">Skills & Certifications</h2>
          <div className="space-y-2">
            {activeData.skills.map((skillGroup, i) => (
              <div key={i} className="text-sm font-serif break-inside-avoid">
                <span className="font-bold">{skillGroup.category}:</span> {skillGroup.items.join(', ')}
              </div>
            ))}
             {activeData.certifications && (
               <div className="text-sm font-serif mt-2 break-inside-avoid">
                 <span className="font-bold">Certifications:</span> {activeData.certifications.join(', ')}
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );

  const BoldLayout = () => (
    <div className={`w-[210mm] min-h-[297mm] bg-white shadow-2xl print:shadow-none text-gray-800 ${isRefining || isProcessingDownload ? 'opacity-100' : 'opacity-100'}`}>
      {/* Header Block */}
      <div className="bg-gray-900 text-white p-10 print:bg-gray-900 print:text-white print:print-color-adjust-exact">
        <h1 className="text-5xl font-bold mb-4 tracking-tight uppercase">{activeData.contact.fullName}</h1>
        <p className="text-xl text-gray-300 mb-6 font-light tracking-wide">{activeData.experience[0]?.role}</p>
        
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-400">
           {activeData.contact.email && <ContactItem icon={Mail} text={activeData.contact.email} dark={false} />}
           {activeData.contact.phone && <ContactItem icon={Phone} text={activeData.contact.phone} dark={false} />}
           {activeData.contact.location && <ContactItem icon={MapPin} text={activeData.contact.location} dark={false} />}
           {activeData.contact.linkedin && <ContactItem icon={Linkedin} text={activeData.contact.linkedin} dark={false} />}
        </div>
      </div>

      <div className="p-10 grid grid-cols-12 gap-8">
        {/* Main Column */}
        <div className="col-span-8">
          <section className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 uppercase tracking-widest mb-4 border-l-4 border-gray-900 pl-3">Summary</h2>
            <p className="text-sm leading-relaxed text-gray-700">{activeData.summary}</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 uppercase tracking-widest mb-6 border-l-4 border-gray-900 pl-3">Experience</h2>
            <div className="space-y-8">
              {activeData.experience.map((job, i) => (
                <div key={i} className="break-inside-avoid">
                  <div className="flex justify-between items-end mb-2">
                    <h3 className="text-lg font-bold text-gray-900">{job.role}</h3>
                    <span className="text-xs font-bold bg-gray-100 px-2 py-1 rounded">{job.startDate} – {job.endDate}</span>
                  </div>
                  <p className="text-gray-600 font-semibold mb-3">{job.company}</p>
                  <ul className="space-y-1">
                    {job.description.map((point, j) => (
                      <li key={j} className="text-sm text-gray-600 flex items-start">
                        <span className="mr-2 mt-1.5 w-1.5 h-1.5 bg-gray-900 rounded-sm shrink-0"></span>
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Side Column */}
        <div className="col-span-4 space-y-8">
           <section>
             <h2 className="text-lg font-bold text-gray-900 uppercase tracking-widest mb-4 border-l-4 border-gray-900 pl-3">Education</h2>
             <div className="space-y-4">
                {activeData.education.map((edu, i) => (
                  <div key={i} className="break-inside-avoid">
                    <p className="font-bold text-sm">{edu.degree}</p>
                    <p className="text-xs text-gray-500">{edu.institution}</p>
                    <p className="text-xs text-gray-400">{edu.year}</p>
                  </div>
                ))}
             </div>
           </section>

           <section>
             <h2 className="text-lg font-bold text-gray-900 uppercase tracking-widest mb-4 border-l-4 border-gray-900 pl-3">Skills</h2>
             <div className="flex flex-wrap gap-2 break-inside-avoid">
               {activeData.skills.flatMap(s => s.items).map((skill, i) => (
                 <span key={i} className="text-xs font-semibold bg-gray-100 text-gray-800 px-2 py-1 rounded border border-gray-200">
                   {skill}
                 </span>
               ))}
             </div>
           </section>

           {activeData.certifications && (
             <section className="break-inside-avoid">
               <h2 className="text-lg font-bold text-gray-900 uppercase tracking-widest mb-4 border-l-4 border-gray-900 pl-3">Certifications</h2>
               <ul className="space-y-2">
                 {activeData.certifications.map((cert, i) => (
                   <li key={i} className="text-xs text-gray-600 border-b border-gray-100 pb-1">{cert}</li>
                 ))}
               </ul>
             </section>
           )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 py-6 print:bg-white print:p-0 print:m-0 overflow-x-hidden">
      
      {/* Action Bar */}
      <div className="max-w-[800px] mx-auto mb-6 no-print px-4 space-y-4">
        
        {/* Top Row: Languages + Main Actions */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Language Tabs */}
          <div className="flex space-x-1 overflow-x-auto max-w-full pb-2 md:pb-0 w-full md:w-auto scrollbar-hide">
            {Object.keys(cvVersions).map(lang => (
              <button
                key={lang}
                onClick={() => setActiveVersion(lang)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  activeVersion === lang 
                    ? 'bg-indigo-100 text-indigo-700' 
                    : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <div className="flex space-x-2 w-full md:w-auto">
            <button 
              onClick={() => setIsDownloadModalOpen(true)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg shadow-md transition-colors font-medium text-sm md:text-base"
            >
              <Download size={18} />
              <span className="hidden sm:inline">Download / Translate</span>
              <span className="sm:hidden">Download</span>
            </button>
            <button 
              onClick={handlePrintLegacy}
              className="flex-none flex items-center justify-center gap-2 bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2.5 rounded-lg shadow-sm transition-colors font-medium"
            >
              <Printer size={18} />
            </button>
          </div>
        </div>

        {/* Layout Selector Row */}
        <div className="flex items-center gap-2 bg-white p-2 rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
           <div className="flex items-center gap-2 px-2 border-r border-gray-200 mr-2 text-gray-500 shrink-0">
             <LayoutTemplate size={18} />
             <span className="text-xs font-semibold uppercase tracking-wider">Layout</span>
           </div>
           <div className="flex gap-2">
             {LAYOUTS.map(layout => (
               <button
                 key={layout.id}
                 onClick={() => setCurrentLayout(layout.id)}
                 className={`flex flex-col items-start px-3 py-1.5 rounded-lg transition-all border ${
                   currentLayout === layout.id
                    ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                    : 'bg-transparent text-gray-600 border-transparent hover:bg-gray-100'
                 }`}
               >
                 <span className="text-sm font-bold leading-none">{layout.label}</span>
                 <span className={`text-[10px] leading-none mt-1 ${currentLayout === layout.id ? 'text-gray-300' : 'text-gray-400'}`}>
                   {layout.desc}
                 </span>
                 {/* AI Badge */}
                 {data.suggestedLayout === layout.id && (
                    <span className={`text-[9px] mt-1 px-1.5 py-0.5 rounded-full ${
                      currentLayout === layout.id ? 'bg-indigo-500 text-white' : 'bg-indigo-100 text-indigo-700'
                    }`}>
                      AI Recommended
                    </span>
                 )}
               </button>
             ))}
           </div>
        </div>

      </div>

      {/* 
        PREVIEW WRAPPER 
        Handles the scaling for mobile devices. 
        It centers the CV and scales it down if the screen is too narrow.
      */}
      <div className="flex justify-center w-full px-4 md:px-0 mb-32 print:mb-0 print:block">
        <div 
          ref={containerWrapperRef}
          style={{ 
            transform: `scale(${previewScale})`, 
            transformOrigin: 'top center',
            height: cvRef.current ? (cvRef.current.offsetHeight * previewScale) : 'auto'
          }}
          className="transition-transform duration-200 ease-out print:transform-none"
        >
          {/* 
            CV CONTAINER 
            Fixed width (210mm) and Fixed Layout (Flex Row) ALWAYS. 
            No responsive classes here to ensure PDF consistency.
          */}
          <div id="cv-container" ref={cvRef}>
             {currentLayout === 'modern' && <ModernLayout />}
             {currentLayout === 'classic' && <ClassicLayout />}
             {currentLayout === 'bold' && <BoldLayout />}
          </div>
        </div>
      </div>
      
      {/* AI Refinement Section - Fixed at Bottom */}
      <div className="fixed bottom-0 left-0 w-full bg-white/95 backdrop-blur-sm border-t border-gray-200 shadow-[0_-5px_20px_rgba(0,0,0,0.1)] p-4 no-print z-40">
        <div className="max-w-3xl mx-auto">
          {isRefining ? (
             <div className="flex items-center justify-center space-x-3 py-3 text-indigo-600">
               <Sparkles className="animate-spin w-5 h-5" />
               <span className="font-medium animate-pulse">AI is making your changes...</span>
             </div>
          ) : (
            <form onSubmit={handleRefineSubmit} className="flex gap-4 items-center">
              <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Sparkles className="h-5 w-5 text-indigo-500" />
                </div>
                <input
                  type="text"
                  value={refineInput}
                  onChange={(e) => setRefineInput(e.target.value)}
                  placeholder="Ask the AI to change something..."
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={!refineInput.trim()}
                className="bg-indigo-600 text-white p-3 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Download / Translate Modal */}
      {isDownloadModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Languages className="w-5 h-5 text-indigo-600" />
                  Download & Translate
                </h3>
                <button onClick={() => !isProcessingDownload && setIsDownloadModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <p className="text-sm text-gray-600 mb-4">
                Select the languages you want to generate. We will create a separate PDF for each selected language.
              </p>

              <div className="space-y-3 mb-6">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <div 
                    key={lang.code}
                    onClick={() => !isProcessingDownload && toggleLanguageSelection(lang.code)}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedLanguages.includes(lang.code) 
                        ? 'border-indigo-500 bg-indigo-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    } ${isProcessingDownload ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <span className="font-medium text-gray-800">{lang.label}</span>
                    {selectedLanguages.includes(lang.code) && (
                      <Check className="w-5 h-5 text-indigo-600" />
                    )}
                  </div>
                ))}
              </div>

              {isProcessingDownload ? (
                <div className="text-center py-2">
                  <div className="inline-block animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-indigo-600 mb-2"></div>
                  <p className="text-sm text-indigo-600 font-medium">{statusMessage}</p>
                </div>
              ) : (
                <button
                  onClick={handleDownloadProcess}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-5 h-5" />
                  Generate & Download PDFs
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CVDisplay;