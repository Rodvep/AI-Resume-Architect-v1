import React from 'react';
import { Key, ExternalLink } from 'lucide-react';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
  const handleSelectKey = async () => {
    try {
      if (window.aistudio && window.aistudio.openSelectKey) {
        await window.aistudio.openSelectKey();
        onKeySelected();
      } else {
        console.error("AI Studio API key selection is not available in this environment.");
        // Fallback or alert if needed, but guidelines say to assume it's pre-configured
      }
    } catch (error) {
      console.error("Error selecting API key:", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-indigo-50 rounded-full">
            <Key className="w-10 h-10 text-indigo-600" />
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
          Configuración de API Key
        </h2>
        
        <p className="text-gray-600 text-center mb-8">
          Para utilizar el Arquitecto de CV con IA, necesitas seleccionar una API Key de un proyecto de Google Cloud con facturación habilitada.
        </p>

        <div className="space-y-4">
          <button
            onClick={handleSelectKey}
            className="w-full bg-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
          >
            <Key className="w-5 h-5" />
            Seleccionar API Key
          </button>

          <a
            href="https://ai.google.dev/gemini-api/docs/billing"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors py-2"
          >
            <ExternalLink className="w-4 h-4" />
            Documentación sobre facturación
          </a>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100">
          <p className="text-xs text-gray-400 text-center">
            Tu API Key se maneja de forma segura a través de la plataforma de AI Studio.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ApiKeySelector;
